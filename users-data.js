/* Bounded member reads and counts through the authenticated RTDB Worker. */
(function(root){
'use strict';
const pageSize=25;
function createPager(){
 let rows=[],cursor=null,more=true,busy=false,failed=false,generation=0;
 function state(){return {rows:[...rows],more,busy,failed};}
 function reset(){generation++;rows=[];cursor=null;more=true;busy=false;failed=false;}
 async function next(){
  if(busy||!more)return state();const version=generation;busy=true;failed=false;
  try{
   const result=await root.HubAdminApi.listUsers(cursor);
   if(version!==generation)return state();
   const known=new Set(rows.map(r=>r.id));
   for(const row of result.rows||[])if(!known.has(row.id)){rows.push(row);known.add(row.id);}
   cursor=result.nextCursor||cursor;more=result.more===true;
  }catch(_){if(version===generation)failed=true;}
  finally{if(version===generation)busy=false;}
  return state();
 }
 return {state,reset,next};
}
function matches(data,id,query,filter,status){
 return [data.name,data.full_name,data.fullName,data.displayName,data.userName,data.email,data.phone,data.telegram,id,data.collectorId,data.collector_id,status].join(' ').toLowerCase().includes(query.trim().toLowerCase())&&(filter==='All'||filter===status);
}
async function summary(user,project,period){
 if(!user?.uid)throw Error('USER_COUNT_UNAVAILABLE');
 const result=await root.HubAdminApi.userSummary(period);
 return result;
}
const api={createPager,matches,summary,pageSize};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HubUsersData=api;
})(typeof window==='undefined'?globalThis:window);
