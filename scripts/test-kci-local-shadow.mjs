import assert from "node:assert/strict";
import {due,canAttempt,checkCandidate} from "./kci-local-shadow.mjs";
assert.equal(due(new Date("2026-12-07T23:00:00Z"))[0].articleId,"KCI-20261208-KR-AM");
assert.equal(due(new Date("2026-12-07T23:45:00Z")).length,0);
assert.equal(due(new Date("2026-12-06T00:05:00Z")).length,0); // Sunday 09:05
assert.equal(due(new Date("2026-12-08T03:05:00Z"))[0].slot,"kr-mid");
assert.equal(canAttempt(null),true);
assert.equal(canAttempt({status:"SHADOW_READY",attempts:1}),false);
assert.equal(canAttempt({status:"RESEARCHING",attempts:1}),false);
assert.equal(canAttempt({status:"RETRYABLE",attempts:2,updatedAt:"2026-12-01T00:00:00Z"}),false);
assert.equal(canAttempt({status:"RETRYABLE",attempts:1,updatedAt:"2026-12-01T00:00:00Z"},Date.parse("2026-12-01T00:11:00Z")),true);
assert.throws(()=>checkCandidate({},due(new Date("2026-12-07T23:00:00Z"))[0]));
console.log("KCI local shadow schedule and recovery guard passed");
