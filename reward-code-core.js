/* Reward-code validation and RTDB Worker generation. */
(function(root){
'use strict';
const bots={pulse:{name:'AI Pulse Bot v2',target:80},quantum:{name:'Quantum Core Pro',target:160},neural:{name:'Neural Matrix Bot',target:320},cyber:{name:'Cyber Forge Titan',target:480},apex:{name:'Apex Sentinel AI',target:800}};
function fail(message){throw new Error(message);}
function normalize(code){return String(code||'').trim().toUpperCase();}
async function generate(admin,options){
 const type=options.rewardType,bot=type==='bot'?options.botId:'',minor=type==='bot'?0:Math.round(Number(options.amount)*100),minutes=Number(options.minutes),max=Number(options.maxClaims),count=Number(options.count||1);
 if(!admin?.uid||!['bot','BDT','USD'].includes(type)||(type==='bot'?!bots[bot]:!Number.isSafeInteger(minor)||minor<1||minor>100000000||Math.abs(Number(options.amount)*100-minor)>.000001)||!Number.isInteger(minutes)||minutes<1||minutes>30||!Number.isInteger(max)||max<1||max>10000||!Number.isInteger(count)||count<1||count>5)fail('Reward, amount, মেয়াদ (১–৩০ মিনিট), usage limit ও code সংখ্যা (১–৫) যাচাই করুন।');
 const result=await root.HubAdminApi.generateRewardCodes({rewardType:type,botId:bot,amount:Number(options.amount),minutes,maxClaims:max,count});
 return result.codes;
}
const api={bots,normalize,generate};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HubRewardCodes=api;
})(typeof window!=='undefined'?window:globalThis);
