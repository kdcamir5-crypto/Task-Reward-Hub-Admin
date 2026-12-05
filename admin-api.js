/* Authenticated bridge to the RTDB-only admin Worker. */
(function(root){
'use strict';
const endpoint='https://task-reward-hub-telegram-auth.kdcamir5.workers.dev';
async function request(action,payload={}){
 const user=root.getAdminAuth?.()?.currentUser;
 if(!user)throw new Error('ADMIN_LOGIN_REQUIRED');
 const token=await user.getIdToken();
 const response=await fetch(endpoint+'/admin/data',{
  method:'POST',cache:'no-store',
  headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},
  body:JSON.stringify({action,...payload})
 });
 let data;try{data=await response.json();}catch(_){throw new Error('ADMIN_API_INVALID_RESPONSE');}
 if(!response.ok||data.ok!==true){const error=new Error(data.code||'ADMIN_API_FAILED');error.code=data.code||'ADMIN_API_FAILED';error.status=response.status;throw error;}
 return data;
}
root.HubAdminApi={request,list:async collection=>(await request('list',{collection})).rows,listUsers:async cursor=>request('listUsers',{cursor}),userSummary:async period=>request('userSummary',{period}),getUser:async id=>(await request('getUser',{id})).user,getSetting:async key=>(await request('getSetting',{key})).value,savePaymentSettings:payload=>request('savePaymentSettings',payload),savePublicConfig:payload=>request('savePublicConfig',payload),saveAdSettings:payload=>request('saveAdSettings',payload),setMaintenance:enabled=>request('setMaintenance',{enabled}),removeCommunityPost:id=>request('removeCommunityPost',{id}),toggleRewardCode:code=>request('toggleRewardCode',{code}),deleteTask:id=>request('deleteTask',{id}),createTask:payload=>request('createTask',payload),reviewSubmission:payload=>request('reviewSubmission',payload),reviewPayment:payload=>request('reviewPayment',payload),generateRewardCodes:payload=>request('generateRewardCodes',payload)};
})(window);
