const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');

test('settings UI uses RTDB-backed controls and contains no preview-only help or metrics',()=>{
 assert(html.includes("getSetting('paymentSettings')"));
 assert(html.includes("getSetting('transactionControls')"));
 assert(html.includes("getSetting('adSettings')"));
 assert(html.includes("getSetting('publicConfig')"));
 assert(!/Panel preview mode|Help center will be configured|Illustrative activity chart|Preview mode|demo record/i.test(html));
});

test('failed RTDB refresh invalidates the cached connection state',async()=>{
 const start=html.indexOf('async function loadLiveData(){'),end=html.indexOf('function resetLoginButton()',start);
 assert(start>=0&&end>start);
 const context=vm.createContext({
  currentAdmin:{uid:'admin'},auth:{currentUser:{uid:'admin'}},firebaseConfig:{projectId:'reward-hub-bd'},
  state:{page:'settings',period:'7 Days'},liveConnected:true,userSummary:null,
  liveRows:{users:[],deposits:[],withdrawals:[],tasks:[]},liveCounts:{},rewardCodeRows:[],
  window:{HubUsersData:{summary:async()=>null},HubWithdrawals:{list:async()=>{throw Error('offline');}}},
  fetchDocs:async()=>[],setConnection(){},render(){},syncLiveUi(){},
  document:{getElementById:()=>({style:{},textContent:''}),querySelector:()=>({textContent:''})},
  formatMoney:v=>'৳'+v,getField:()=>'',liveStatus:v=>v
 });
 vm.runInContext(html.slice(start,end),context);
 await assert.rejects(context.loadLiveData());
 assert.equal(context.liveConnected,false);
});
