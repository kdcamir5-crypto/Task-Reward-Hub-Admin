/* Overview of the most recently loaded RTDB snapshot. */
(function(){
'use strict';
const C=window.HubOverview,escape=escapeHtml;
let countLoading=false,countPeriod=null,countOwner=null,countVersion=0;
function ensureCounts(period){
 if(!liveConnected||!currentAdmin||auth.currentUser?.uid!==currentAdmin.uid)return;
 if(userSummary?.period===period)return;
 if(countPeriod===period&&countOwner===currentAdmin.uid)return;
 const actor=currentAdmin.uid,version=++countVersion;countPeriod=period;countOwner=actor;countLoading=true;
 window.HubUsersData.summary(auth.currentUser,firebaseConfig.projectId,period).then(value=>{if(version===countVersion&&currentAdmin?.uid===actor&&auth.currentUser?.uid===actor){userSummary=value;liveCounts.users=value.total;}}).catch(()=>{}).finally(()=>{if(version===countVersion){countLoading=false;if(currentAdmin?.uid===actor&&state.page==='overview')render();}});
}
const groups=[['users','New members','users'],['deposits','Deposit requests','wallet'],['withdrawals','Withdrawal requests','clock'],['tasks','Task submissions','task']];
function date(ms){return new Date(ms).toLocaleString('en-GB',{timeZone:'Asia/Dhaka',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});}
overview=function(){
 const period=['24 Hours','7 Days','30 Days'].includes(state.period)?state.period:'7 Days',now=Date.now();
 ensureCounts(period);
 const stats=groups.map(([key,label,ico])=>({key,label,ico,...C.compare(demo[key]||[],period,now),...(key==='users'?(userSummary?.period===period?userSummary:{current:null,previous:null,missing:0,future:0,growth:'Unavailable'}):{})}));
 const ready=liveConnected;
 const cards=stats.slice(0,4).map((s,i)=>'<article class="metric" data-overview-metric style="--tint:#eaf2ff;--tone:#3478f6"><div class="metric-top"><div class="metric-icon">'+icon(s.ico)+'</div><span class="trend" style="color:#49617e;background:#eef3fa">'+(ready&&s.current!==null?escape(s.growth):'—')+'</span></div><div class="metric-label">'+s.label+'</div><div class="metric-value">'+(ready&&s.current!==null?s.current.toLocaleString():'—')+'</div><div class="metric-foot">'+(ready&&s.current!==null?'Previous equal period: '+s.previous.toLocaleString():s.key==='users'?'Member counts loading or unavailable':'Awaiting RTDB data')+'</div></article>').join('');
 const missing=stats.reduce((sum,s)=>sum+s.missing,0),future=stats.reduce((sum,s)=>sum+s.future,0),max=Math.max(1,...stats.map(s=>s.current));
 const pending=[['deposits','Deposit requests'],['withdrawals','Withdrawals'],['tasks','Task submissions']].map(([key,label])=>'<div class="activity"><div class="activity-text"><b>'+label+'</b><br>All dates · awaiting review</div><button class="btn" data-goto="'+key+'">View '+(ready?(demo[key]||[]).filter(r=>r.status==='Pending').length:'—')+'</button></div>').join('');
 const recent=(demo.deposits||[]).filter(r=>{const ms=C.time(r.raw?.createdAt);return ms!==null&&ms>stats[0].start&&ms<=now;}).sort((a,b)=>C.time(b.raw.createdAt)-C.time(a.raw.createdAt)||a.id.localeCompare(b.id)).slice(0,3);
 return heading('Dashboard Overview','Created records from the last successful RTDB refresh.','<button class="btn" id="exportBtn">'+icon('download')+' Export report</button><button class="btn btn-primary" id="refreshBtn">'+icon('refresh')+' Refresh</button>')+
 '<section class="panel" style="padding:16px;margin-bottom:18px"><label for="periodSelect">Reporting period </label><select class="select" id="periodSelect">'+['24 Hours','7 Days','30 Days'].map(p=>'<option'+(p===period?' selected':'')+'>'+p+'</option>').join('')+'</select><p style="font-size:12px;color:#64748b">'+date(stats[0].start)+' → '+date(now)+' · Bangladesh time<br>Rolling period compared with the preceding equal period. Counts are requests/registrations, not approved payments or income. Member counts use timestamp creation dates; legacy date formats are excluded.</p>'+(ready?((stats[0].current===null?'<p role="status">'+(countLoading?'Loading member counts…':'Member counts unavailable. Use Refresh to retry.')+'</p>':'')+(missing||future?'<p role="status">Excluded: '+missing+' records with missing/invalid creation dates; '+future+' records with future dates. Period totals may be incomplete.</p>':'')):'<p role="status">Overview data has not loaded. Sign in and refresh.</p>')+'</section>'+
 '<div class="metrics">'+cards+'</div><div class="dashboard-grid"><section class="panel"><div class="panel-head"><div><div class="panel-title">Records created in selected period</div><div class="panel-subtitle">'+escape(period)+' · RTDB snapshot counts</div></div></div><div style="padding:0 22px 20px">'+stats.map(s=>'<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:11px 0;border-bottom:1px solid #edf1f7"><span style="flex:1 1 130px">'+s.label+'</span><div style="height:8px;flex:1 1 80px;background:#edf4ff;border-radius:8px"><div style="height:100%;width:'+(ready&&s.current!==null?s.current/max*100:0)+'%;background:#3478f6;border-radius:8px"></div></div><b style="min-width:32px;text-align:right">'+(ready&&s.current!==null?s.current:'—')+'</b></div>').join('')+'</div></section><section class="panel"><div class="panel-head"><div><div class="panel-title">Pending Requests</div><div class="panel-subtitle">Current snapshot · all dates</div></div></div><div style="padding:0 22px 16px">'+pending+'</div></section></div>'+
 '<section class="panel"><div class="panel-head"><div><div class="panel-title">Recent Deposit Requests</div><div class="panel-subtitle">Selected period · latest 3 requests</div></div><button class="btn" data-goto="deposits">View all</button></div><div class="table-wrap"><table><thead><tr><th>Member</th><th>Created (BD)</th><th>Amount</th><th>Status</th></tr></thead><tbody>'+recent.map(r=>'<tr><td>'+escape(r.name)+'<br><small>'+escape(r.id)+'</small></td><td>'+date(C.time(r.raw.createdAt))+'</td><td>'+escape(r.amount)+'</td><td>'+statusBadge(r.status)+'</td></tr>').join('')+'</tbody></table></div>'+(!ready?'<div class="empty-state">Data unavailable.</div>':!recent.length?'<div class="empty-state">No dated deposit requests in this period.</div>':'')+'</section>';
};
const beforeReset=window.HubAdminUsers?.reset;
if(window.HubAdminUsers)window.HubAdminUsers.reset=function(){countPeriod=null;countOwner=null;countVersion++;countLoading=false;beforeReset?.();};
if(state.page==='overview')render();
})();
