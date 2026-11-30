/* Shared validation and Bangladesh-day helpers for daily tasks. */
(function(root){
'use strict';
const DAY=86400000,OFFSET=21600000;
function dayEnd(now=Date.now()){return (Math.floor((now+OFFSET)/DAY)+1)*DAY-OFFSET;}
function text(value,min,max,label){const s=String(value??'').trim();if(s.length<min||s.length>max)throw Error(label+' সঠিকভাবে লিখুন ('+min+'–'+max+' অক্ষর)।');return s;}
function link(value){const url=new URL(String(value||'').trim());if(url.protocol!=='https:'||!url.hostname||url.username||url.password||url.href.length>1000)throw Error('সঠিক https task link দিন।');return url.href;}
function rewardMinor(value){const s=String(value??'').trim();if(!/^\d+(\.\d{1,2})?$/.test(s))throw Error('Reward সর্বোচ্চ দুই দশমিকসহ লিখুন।');const n=Math.round(Number(s)*100);if(!Number.isSafeInteger(n)||n<1||n>1000000)throw Error('Reward ৳0.01 থেকে ৳10,000 হতে হবে।');return n;}
function taskInput(data,now=Date.now()){const minor=rewardMinor(data.reward);return {schemaVersion:2,title:text(data.title,3,120,'Task title'),description:text(data.description,3,1500,'নির্দেশনা'),url:link(data.url),rewardMinor:minor,reward:minor/100,expiresAtMs:dayEnd(now)};}
function available(tasks,submissions,now=Date.now()){const done=new Set(submissions.map(s=>s.taskId));return tasks.filter(t=>t.schemaVersion===2&&t.expiresAtMs>now&&!done.has(t.id)).sort((a,b)=>a.expiresAtMs-b.expiresAtMs||a.id.localeCompare(b.id));}
const api={DAY,OFFSET,dayEnd,link,rewardMinor,taskInput,available};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HubDailyTaskCore=api;
})(typeof window==='undefined'?globalThis:window);
