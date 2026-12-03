import fs from "node:fs";
import {execFileSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import path from "node:path";

export const kstDay = (now = new Date()) => new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Seoul",year:"numeric",month:"2-digit",day:"2-digit"}).format(now);
const editions = {"kr-am":["KR_NEWS","KR_AM","KR-AM"],"kr-mid":["KR_NEWS","KR_MID","KR-MID"],"kr-close":["KR_NEWS","KR_CLOSE","KR-CLOSE"],"us-am":["GLOBAL_US","US_AM","US-AM"],"macro21":["MACRO","MACRO21","MACRO21"]};
export function productionIdentity(file, job) {
  const m = /^jobs\/kci-(\d{4}-\d{2}-\d{2})-(kr-am|kr-mid|kr-close|us-am|macro21)\.json$/.exec(file);
  if (!m) return null;
  const [,day,edition] = m;
  const [stream,slot,suffix] = editions[edition];
  const articleId = "KCI-"+day.replaceAll("-","")+"-"+suffix;
  if (!job || job.schemaVersion !== 2 || job.id !== "kci-"+day+"-"+edition ||
      job.articleId !== articleId || job.stream !== stream || job.slot !== slot ||
      job.metadata?.articleId !== articleId || job.metadata?.stream !== stream ||
      job.metadata?.slot !== slot || job.metadata?.reviewOnly !== true ||
      job.status !== "REVIEW_REQUIRED" || job.template !== "KciNewsDaily" ||
      !job.dataAsOf?.startsWith(day+"T")) return null;
  return {day,articleId};
}
export function eligible(file, job, day) {
  const id = productionIdentity(file,job);
  return id?.day === day && job.voiceProvider === "vieneu" && job.voiceName === "Thùy Dung" && job.voiceSpeed === 1 ? id : null;
}
export function matchingIssues(issues, file, articleId) {
  return issues.filter(i => {
    if (i.pull_request || typeof i.title !== "string") return false;
    if (!/^\[KCI (VIDEO|AUTO CLAIM)\]/.test(i.title)) return false;
    if (i.title === "[KCI AUTO CLAIM] "+articleId) return true;
    try {return JSON.parse(i.body || "{}").job === file;} catch {return false;}
  });
}
function git(...args) {return execFileSync("git",args,{encoding:"utf8"}).trim();}
function collect(base) {
  if (!/^[0-9a-f]{40}$/.test(base)) throw new Error("Missing trusted push base");
  git("cat-file","-e",base+"^{commit}");
  const files = git("diff","--name-only","--diff-filter=A",base,"HEAD","--","jobs").split("\n").filter(Boolean);
  const day = kstDay();
  const result=[];
  for(const file of files) {
    if (!/^jobs\/kci-\d{4}-\d{2}-\d{2}-[a-z-]+\d*\.json$/.test(file)) continue;
    const job=JSON.parse(fs.readFileSync(file,"utf8"));
    const id=eligible(file,job,day);
    if(id) result.push({file,blob:git("hash-object",file),articleId:id.articleId});
    else console.log("AUTO_RENDER_INELIGIBLE "+file);
  }
  return result;
}
function gh(...args) {return execFileSync("gh",args,{encoding:"utf8",stdio:["ignore","pipe","inherit"]}).trim();}
function main() {
  const [cmd,...args]=process.argv.slice(2);
  if(cmd==="collect") {
    const candidates=collect(args[0]);
    fs.appendFileSync(process.env.GITHUB_OUTPUT,"candidates="+JSON.stringify(candidates)+"\n");
    console.log("AUTO_RENDER_CANDIDATES "+JSON.stringify(candidates));
  } else if(cmd==="dispatch") {
    const candidates=JSON.parse(process.env.KCI_CANDIDATES || "[]");
    for (const c of candidates) {
      if(!/^jobs\/kci-[a-z0-9-]+\.json$/.test(c.file)||!/^[0-9a-f]{40}$/.test(c.blob)) throw new Error("Unsafe candidate");
      gh("workflow","run","kci-video.yml","--ref","main","-f","mode=video","-f","job="+c.file,"-f","tts_provider=vieneu","-f","auto_expected_blob="+c.blob);
      console.log("AUTO_RENDER_DISPATCHED "+c.articleId+" "+c.blob);
    }
  } else if(cmd==="claim") {
    const file=process.env.KCI_SELECTED_JOB;
    const job=JSON.parse(fs.readFileSync(file,"utf8"));
    const identity=productionIdentity(file,job);
    const auto=Boolean(process.env.KCI_AUTO_EXPECTED_BLOB);
    const isIssue=process.env.GITHUB_EVENT_NAME==="issues";
    const currentIssue=process.env.KCI_ISSUE || "";
    const isVideo=process.env.KCI_IS_VIDEO==="true";
    const output=(proceed,issue="")=>fs.appendFileSync(process.env.GITHUB_OUTPUT,"proceed="+proceed+"\nissue="+issue+"\n");
    if(auto && (!isVideo || isIssue || process.env.GITHUB_REF !== "refs/heads/main" || process.env.KCI_TTS_PROVIDER !== "vieneu" || !eligible(file,job,kstDay()) || git("hash-object",file)!==process.env.KCI_AUTO_EXPECTED_BLOB))
      throw new Error("Automatic job no longer matches exact preflight/current-day voice policy");
    if(!isVideo || !identity) {if(auto) throw new Error("Invalid automatic job");output(true);return;}
    const repo=process.env.GITHUB_REPOSITORY;
    const pages=JSON.parse(gh("api","--paginate","--slurp","repos/"+repo+"/issues?state=all&per_page=100"));
    const matches=matchingIssues(pages.flat(),file,identity.articleId).filter(i=>String(i.number)!==currentIssue);
    // Automatic and manual dispatches never replace any existing claim or owner issue.
    // Owner-issued recovery is allowed only for the same original issue, never across an auto claim.
    if(matches.length) {
      console.log("AUTO_RENDER_DUPLICATE "+identity.articleId+" existing issues "+matches.map(i=>i.number).join(","));
      output(false);return;
    }
    if(isIssue) {output(true);return;}
    // A persistent issue survives Actions retention/cleanup. GITHUB_TOKEN issue events do not recursively trigger renders.
    const created=JSON.parse(gh("api","--method","POST","repos/"+repo+"/issues","-f","title=[KCI AUTO CLAIM] "+identity.articleId,"-f","body="+JSON.stringify({job:file,articleId:identity.articleId,blob:git("hash-object",file),runId:process.env.GITHUB_RUN_ID,reviewOnly:true})));
    if(!Number.isInteger(created.number)) throw new Error("No durable claim receipt");
    console.log("AUTO_RENDER_CLAIM "+identity.articleId+" #"+created.number);
    output(true,String(created.number));
  } else throw new Error("Unknown command");
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) main();
