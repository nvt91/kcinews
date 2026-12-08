import fs from "node:fs";
import {execFileSync} from "node:child_process";
import {kstDay,eligible,matchingIssues} from "./kci-auto-handoff.mjs";
import {validateKciJobDetailed} from "./validate-kci-job.mjs";
import {fileURLToPath} from "node:url";
import path from "node:path";

export const slots = [
  {hour:8,edition:"kr-am"}, {hour:9,edition:"us-am"}, {hour:12,edition:"kr-mid",conditional:true},
  {hour:17,edition:"kr-close"}, {hour:21,edition:"macro21"}
];
export function dueSlots(hour,minute,weekday) {
  return slots.filter(s => !(s.edition==="us-am"&&weekday==="Sun") && hour*60+minute>=s.hour*60+30);
}
export function classifyDelivery(comments,runId) {
  const marker = kind => comments.some(c=>String(c.body||"").includes("<!-- "+kind+":"+runId+" -->"));
  return {render:marker("KCI_RENDER_READY"),telegram:marker("KCI_TELEGRAM_API_ACCEPTED"),chat:marker("KCI_CHAT_MP4_DELIVERED"),owner:comments.some(c=>c.user?.login==="nvt91" && String(c.body||"").trim()==="KCI_OWNER_RECEIVED:"+runId)};
}
const gh=(...args)=>execFileSync("gh",args,{encoding:"utf8",stdio:["ignore","pipe","inherit"]}).trim();
const git=(...args)=>execFileSync("git",args,{encoding:"utf8"}).trim();
function main(){
 const repo=process.env.GITHUB_REPOSITORY;
 const now=new Date(),day=kstDay(now);
 const parts=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Seoul",hour:"2-digit",minute:"2-digit",weekday:"short",hourCycle:"h23"}).formatToParts(now);
 const get=t=>parts.find(p=>p.type===t)?.value;
 const hour=Number(get("hour")),minute=Number(get("minute"));
 if(hour<8||hour>23)return;
 const issues=JSON.parse(gh("api","--paginate","--slurp","repos/"+repo+"/issues?state=all&per_page=100")).flat();
 const runs=JSON.parse(gh("api","repos/"+repo+"/actions/runs?per_page=100")).workflow_runs;
 const active=runs.some(r=>["KCI News Video","KCI Job Preflight — no Vbee"].includes(r.name)&&r.status!=="completed");
 const lines=["KCI technical reconciliation "+day+" KST"];let recovered=false;
 for(const s of dueSlots(hour,minute,get("weekday"))){
  const file="jobs/kci-"+day+"-"+s.edition+".json";
  if(!fs.existsSync(file)){lines.push(s.edition+": "+(s.conditional?"NO_JOB_CONDITIONAL (eligibility unknown)":"JOB_MISSING — editorial producer did not commit"));continue;}
  const job=JSON.parse(fs.readFileSync(file,"utf8"));
  const identity=eligible(file,job,day);
  if(!identity){lines.push(file+": INELIGIBLE");continue;}
  const matches=matchingIssues(issues,file,identity.articleId);
  if(matches.length){lines.push(file+": CLAIM_EXISTS — no repeat dispatch");continue;}
  if(active||recovered){lines.push(file+": WAIT_ACTIVE_OR_RECOVERY");continue;}
  // No historic replay, no research or fabricated job. Validate existing exact blob independently.
  validateKciJobDetailed(job);
  execFileSync("node",["scripts/run-job.mjs","--mode=validate","--job="+file],{stdio:"inherit"});
  const blob=git("hash-object",file);
  gh("workflow","run","kci-video.yml","--ref","main","-f","mode=video","-f","job="+file,"-f","tts_provider=vieneu","-f","auto_expected_blob="+blob);
  recovered=true;lines.push(file+": RECOVERY_DISPATCHED "+blob+" (not rendered yet)");
 }
 // Audit existing claims and render receipts. Never resend on uncertain network results.
 // Scope to latest 30 claims, retain warnings for artifact expiry and missing delivery.
 for(const i of issues.filter(i=>!i.pull_request&&/^\[KCI (AUTO CLAIM|VIDEO)\]/.test(i.title||"")).slice(0,30)){
  const age=(now-Date.parse(i.created_at))/86400000;
  if(age>90)continue;
  const comments=JSON.parse(gh("api","--paginate","--slurp","repos/"+repo+"/issues/"+i.number+"/comments?per_page=100")).flat();
  const ids=comments.flatMap(c=>[...String(c.body||"").matchAll(/<!-- KCI_RENDER_READY:(\d+) -->/g)].map(m=>m[1]));
  let claimRun="";try{claimRun=String(JSON.parse(i.body||"{}").runId||"");}catch{}
  if(!ids.length){if(claimRun)lines.push("#"+i.number+": CLAIM_NO_RENDER_RECEIPT "+claimRun+" — do not rerender automatically");continue;}
  for(const id of new Set(ids)){
   const state=classifyDelivery(comments,id);
   let artifacts;
   try{artifacts=JSON.parse(gh("api","repos/"+repo+"/actions/runs/"+id+"/artifacts?per_page=100")).artifacts;}
   catch{lines.push("#"+i.number+" "+id+": ARTIFACT_LOOKUP_FAILED — no recovery render");continue;}
   const live=artifacts.filter(a=>!a.expired);
   const expiry=live.map(a=>Date.parse(a.expires_at)).filter(Number.isFinite).sort((a,b)=>a-b)[0];
   const remaining=expiry?Math.floor((expiry-now)/86400000):null;
   lines.push("#"+i.number+" "+id+": "+(live.length?"ARTIFACT_PRESENT":"ARTIFACT_MISSING")+" | Telegram="+(state.telegram?"API_ACCEPTED":"UNVERIFIED")+" | Chat="+(state.chat?"DELIVERY_RECORDED":"PENDING")+" | Owner="+(state.owner?"ACK":"UNCONFIRMED")+(remaining!==null?" | expires in "+remaining+"d":""));
   if(!state.owner&&remaining!==null&&remaining<=15)lines.push("WARNING: unacknowledged review nearing expiry; archive privately before expiry.");
  }
 }
 const summary=lines.join("\n")+"\n";
 console.log(summary);if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,"\x60\x60\x60text\n"+summary+"\x60\x60\x60\n");
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main();
