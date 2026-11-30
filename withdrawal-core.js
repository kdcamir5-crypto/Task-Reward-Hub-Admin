/* Admin withdrawal review uses the RTDB Worker; no direct database writes. */
(function(root){
'use strict';
function fail(message){throw new Error(message);}
const ADMIN_API='https://task-reward-hub-telegram-auth.kdcamir5.workers.dev/admin/withdrawals';
async function callAdmin(user,payload){
 if(!user||typeof user.getIdToken!=='function')fail('Admin session পাওয়া যায়নি।');
 const token=await user.getIdToken();
 const response=await fetch(ADMIN_API,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify(payload),cache:'no-store'});
 let data;try{data=await response.json();}catch(_){fail('Admin API থেকে সঠিক response পাওয়া যায়নি।');}
 if(!response.ok||!data||data.ok!==true){const error=new Error(data?.code||'Withdrawal API request failed');error.code=data?.code||'API_ERROR';throw error;}
 return data;
}
async function verify(user){return callAdmin(user,{action:'verify'});}
async function list(user){const result=await callAdmin(user,{action:'list'});return Array.isArray(result.withdrawals)?result.withdrawals:[];}
async function settle(user,id,paid,reference){return callAdmin(user,{action:'settle',id,paid:paid===true,reference:String(reference||'').trim()});}
const api={verify,list,settle};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HubWithdrawals=api;
})(typeof window!=='undefined'?window:globalThis);
