import assert from "node:assert/strict";
import {newsroomWarnings} from "./check-newsroom-v2.mjs";
const good={metadata:{newsroomStyle:"FINANCIAL_NEWSROOM_V2",editorialAngle:"Dòng tiền lan rộng theo ngành"},hook:{spoken:"KOSPI vượt mốc quan trọng."},scenes:[{voiceText:"KOSPI tăng mạnh."},{voiceText:"Dòng tiền lan sang nhóm máy móc."}],cta:{type:"comment",question:"Mọi người theo dõi tín hiệu nào?"},caption:"KOSPI tăng mạnh. #KOSPI"};
assert.equal(newsroomWarnings(good).length,0);
const bad={...good,metadata:{},scenes:[{voiceText:"Điều đáng chú ý là thị trường tăng."},{voiceText:"Điều đáng chú ý là thị trường tăng."}],cta:{type:"comment",question:"Tăng hay giảm?"},caption:Array(50).fill("từ").join(" ")};
assert(newsroomWarnings(bad).length>=5);
console.log("Newsroom V2 advisory tests passed");
