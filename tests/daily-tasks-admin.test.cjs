const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const C=require('../daily-tasks-core.js'),admin=fs.readFileSync(__dirname+'/../daily-tasks-admin.js','utf8');
test('task validation preserves Bangladesh midnight expiry and strict HTTPS links',()=>{
 const now=Date.parse('2026-11-30T17:00:00+06:00'),input=C.taskInput({title:'Read task',description:'Read the linked page and submit proof',url:'https://example.com/work',reward:'2.50'},now);
 assert.equal(input.rewardMinor,250);assert.equal(input.reward,2.5);assert.equal(input.expiresAtMs,C.dayEnd(now));
 assert.throws(()=>C.taskInput({title:'x',description:'short',url:'http://example.com',reward:'0'},now));
});
test('task admin reads and writes exclusively through authenticated RTDB Worker methods',()=>{
 assert(admin.includes("window.HubAdminApi.list('tasks')"));
 assert(admin.includes("window.HubAdminApi.list('submissions')"));
 assert(admin.includes('window.HubAdminApi.createTask('));
 assert(admin.includes('window.HubAdminApi.reviewSubmission('));
 assert(admin.includes('window.HubAdminApi.deleteTask('));
 assert(!/firestore|db\\.|firebase\\.firestore|onSnapshot/i.test(admin));
});
test('proof details are escaped and rejection reason is bounded',()=>{
 assert(admin.includes('escape(d.proof)'));assert(admin.includes('maxlength="300"'));
 assert(admin.includes('Task delete বা expire হলেও জমা দেওয়া proof থাকবে।'));
});
