const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function setup(response={ok:true,json:async()=>({ok:true,rows:[{id:'x'}]})}){
 let captured,token='firebase-id-token';
 const auth={currentUser:{getIdToken:async()=>token}};
 const context={window:{getAdminAuth:()=>auth},fetch:async(url,options)=>{captured={url,options};return response;}};
 vm.createContext(context);vm.runInContext(fs.readFileSync(__dirname+'/../admin-api.js','utf8'),context);
 return {api:context.window.HubAdminApi,get captured(){return captured;}};
}
test('admin API sends Firebase ID token to RTDB Worker and returns records',async()=>{
 const s=setup(),rows=await s.api.list('walletDeposits');
 assert.equal(rows[0].id,'x');assert.equal(s.captured.url,'https://task-reward-hub-telegram-auth.kdcamir5.workers.dev/admin/data');
 assert.equal(s.captured.options.headers.Authorization,'Bearer firebase-id-token');
 assert.deepEqual(JSON.parse(s.captured.options.body),{action:'list',collection:'walletDeposits'});
});
test('admin API surfaces Worker errors without false success',async()=>{
 const s=setup({ok:false,status:403,json:async()=>({ok:false,code:'ADMIN_REQUIRED'})});
 await assert.rejects(s.api.list('walletDeposits'),error=>error.code==='ADMIN_REQUIRED'&&error.status===403);
});
test('admin API refuses calls without an authenticated session',async()=>{
 const s=setup();s.api.request=undefined;
 const context={window:{getAdminAuth:()=>({currentUser:null})},fetch:async()=>{throw Error('must not fetch');}};
 vm.createContext(context);vm.runInContext(fs.readFileSync(__dirname+'/../admin-api.js','utf8'),context);
 await assert.rejects(context.window.HubAdminApi.list('tasks'),/ADMIN_LOGIN_REQUIRED/);
});
