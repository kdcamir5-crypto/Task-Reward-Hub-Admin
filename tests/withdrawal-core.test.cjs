const {test}=require('node:test');
const assert=require('node:assert/strict');
const api=require('../withdrawal-core.js');
const user={getIdToken:async()=> 'firebase-id-token'};
test('withdrawal list uses the authenticated RTDB admin endpoint',async()=>{
 const previous=global.fetch;let captured;
 global.fetch=async(url,options)=>{captured={url,options};return {ok:true,json:async()=>({ok:true,withdrawals:[{id:'req-1',status:'pending'}]})};};
 try{
  const rows=await api.list(user);
  assert.equal(rows.length,1);assert.equal(rows[0].id,'req-1');
  assert.equal(captured.url,'https://task-reward-hub-telegram-auth.kdcariyan5.workers.dev/admin/withdrawals');
  assert.equal(captured.options.headers.Authorization,'Bearer firebase-id-token');
  assert.deepEqual(JSON.parse(captured.options.body),{action:'list'});
 }finally{global.fetch=previous;}
});
test('settlement sends only the request action and verified payout/rejection reference',async()=>{
 const previous=global.fetch;let captured;
 global.fetch=async(url,options)=>{captured=options;return {ok:true,json:async()=>({ok:true,status:'rejected',refunded:220})};};
 try{
  const result=await api.settle(user,'req-1',false,'Invalid account');
  assert.equal(result.refunded,220);
  assert.deepEqual(JSON.parse(captured.body),{action:'settle',id:'req-1',paid:false,reference:'Invalid account'});
  assert.equal(captured.headers.Authorization,'Bearer firebase-id-token');
 }finally{global.fetch=previous;}
});
test('worker API errors are surfaced instead of reporting a false success',async()=>{
 const previous=global.fetch;
 global.fetch=async()=>({ok:false,json:async()=>({ok:false,code:'ADMIN_REQUIRED'})});
 try{await assert.rejects(api.list(user),error=>error.code==='ADMIN_REQUIRED');}
 finally{global.fetch=previous;}
});

test('verify uses the RTDB Worker admin role endpoint',async()=>{
 const previous=global.fetch;let captured;
 global.fetch=async(url,options)=>{captured=options;return {ok:true,json:async()=>({ok:true,admin:true})};};
 try{
  const result=await api.verify(user);
  assert.equal(result.admin,true);
  assert.deepEqual(JSON.parse(captured.body),{action:'verify'});
  assert.equal(captured.headers.Authorization,'Bearer firebase-id-token');
 }finally{global.fetch=previous;}
});
