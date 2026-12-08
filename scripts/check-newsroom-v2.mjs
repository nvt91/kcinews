import fs from "node:fs";
import {fileURLToPath} from "node:url";
import path from "node:path";
export function newsroomWarnings(job) {
 const warnings=[];
 const scenes=Array.isArray(job?.scenes)?job.scenes:[];
 const words=s=>String(s||"").trim().split(/\s+/u).filter(Boolean).length;
 if(job?.metadata?.newsroomStyle!=="FINANCIAL_NEWSROOM_V2")warnings.push("Missing Newsroom V2 metadata (legacy jobs exempt from blocking)");
 if(words(job?.metadata?.editorialAngle)<4)warnings.push("Record a concrete central editorial angle");
 if(words(job?.hook?.spoken)>30)warnings.push("Hook may be too long; lead with one concise fact");
 const fillers=scenes.filter(s=>/^(Điều đáng chú ý là|Trong bối cảnh|Đây là|Điều này cho thấy)/iu.test(String(s.voiceText||"").trim())).length;
 if(fillers>=2)warnings.push("Repeated formulaic scene openings: rewrite bridges");
 const intro=scenes.map(s=>String(s.voiceText||"").trim().split(/[.!?]/u)[0].toLocaleLowerCase("vi"));
 if(new Set(intro).size<intro.length)warnings.push("Repeated opening sentence");
 const q=String(job?.cta?.question||"");
 if(job?.cta?.type==="comment"&&/\b(hay|hoặc)\b/iu.test(q))warnings.push("Review CTA for forced binary framing");
 if(words(job?.caption)>=50)warnings.push("Caption must be under 50 words including hashtags");
 if(job?.stream==="GLOBAL_US"&&([...String(job?.caption||"")].length<50||[...String(job?.caption||"")].length>100))warnings.push("US_AM caption must be 50–100 characters");
 if(scenes.some(s=>words(s.voiceText)>100))warnings.push("Long scene: read aloud and shorten if needed");
 return warnings;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const file=process.argv[2];if(!/^jobs\/[a-z0-9-]+\.json$/.test(file||""))throw Error("Usage: newsroom advisor jobs/<job>.json");
 const warnings=newsroomWarnings(JSON.parse(fs.readFileSync(file,"utf8")));
 for(const w of warnings)console.log("::warning::NEWSROOM_V2 "+w);
 console.log("NEWSROOM_V2 advisory warnings="+warnings.length+"; not proof of editorial quality");
}
