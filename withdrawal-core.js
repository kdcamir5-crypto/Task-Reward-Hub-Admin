/* Available balance excludes funds held for pending withdrawals. */
(function(root){
'use strict';
function fail(message){throw new Error(message);}
function money(n){return typeof n==='number'&&Number.isFinite(n)&&n>=0;}
async function request(db,F,user,amount,walletId,id){
 if(!user||!user.uid||!Number.isInteger(amount)||amount<100||amount>5000||!walletId)fail('সঠিক amount ও wallet নির্বাচন করুন।');
 const ref=id?db.collection('withdrawals').doc(id):db.collection('withdrawals').doc();
 const profileRef=db.collection('users').doc(user.uid),walletRef=db.collection('wallets').doc(walletId);
 await db.runTransaction(async tx=>{
  const [profileSnap,walletSnap,old]=await Promise.all([tx.get(profileRef),tx.get(walletRef),tx.get(ref)]);
  if(old.exists){const data=old.data();if(data.uid===user.uid&&data.amount===amount&&data.walletId===walletId)return;fail('Request ID ইতিমধ্যে ব্যবহৃত হয়েছে।');}
  if(!profileSnap.exists||!walletSnap.exists)fail('Profile অথবা wallet পাওয়া যায়নি।');
  const p=profileSnap.data(),w=walletSnap.data(),held=p.withdrawReserved===undefined?0:p.withdrawReserved;
  if(p.activeWithdrawalId)fail('আপনার একটি withdrawal pending আছে।');
  if(!money(p.balance)||!money(held)||p.balance<amount)fail('ওয়ালেটে পর্যাপ্ত available balance নেই।');
  if(w.uid!==user.uid||!['bKash','Nagad','Rocket'].includes(w.type)||!/^01[3-9][0-9]{8}$/.test(w.number))fail('নিজের সঠিক wallet নির্বাচন করুন।');
  tx.set(ref,{uid:user.uid,amount,type:w.type,number:w.number,walletId,status:'pending',reservationVersion:2,reservedAmount:amount,createdAt:F.serverTimestamp()});
  tx.update(profileRef,{balance:p.balance-amount,withdrawReserved:held+amount,activeWithdrawalId:ref.id,lastWithdrawalId:ref.id,updatedAt:F.serverTimestamp()});
 });
 return ref.id;
}
const ADMIN_API='https://task-reward-hub-telegram-auth.kdcariyan5.workers.dev/admin/withdrawals';
async function callAdmin(user,payload){
 if(!user||typeof user.getIdToken!=='function')fail('Admin session পাওয়া যায়নি।');
 const token=await user.getIdToken();
 const response=await fetch(ADMIN_API,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify(payload),cache:'no-store'});
 let data;try{data=await response.json();}catch(_){fail('Admin API থেকে সঠিক response পাওয়া যায়নি।');}
 if(!response.ok||!data||data.ok!==true){const error=new Error(data?.code||'Withdrawal API request failed');error.code=data?.code||'API_ERROR';throw error;}
 return data;
}
async function verify(user){
 return callAdmin(user,{action:'verify'});
}
async function list(user){
 const result=await callAdmin(user,{action:'list'});
 return Array.isArray(result.withdrawals)?result.withdrawals:[];
}
async function settle(user,id,paid,reference){
 return callAdmin(user,{action:'settle',id,paid:paid===true,reference:String(reference||'').trim()});
}
const api={request,verify,list,settle};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HubWithdrawals=api;
})(typeof window!=='undefined'?window:globalThis);
