const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
function setup(){
 const context=vm.createContext({state:{query:'',filter:'All'},escapeHtml:s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))});
 for(const name of ['liveStatus','userStatus','statusBadge']){
  const line=html.split('\\n').find(l=>l.startsWith('function '+name+'('));assert(line,name);vm.runInContext(line,context);
 }
 return context;
}
test('user status defaults are Active and non-active states remain distinct',()=>{
 const c=setup();
 for(const value of [undefined,null,'','active','ACTIVE',' active '])assert.equal(c.userStatus(value),'Active');
 assert.equal(c.userStatus('pending'),'Pending');
 assert.equal(c.userStatus('blocked'),'Rejected');
});
test('payment status labels preserve existing mappings',()=>{
 const c=setup();
 for(const value of ['approved','paid','completed','active','verified'])assert.equal(c.liveStatus(value),'Approved');
 assert.equal(c.liveStatus('pending'),'Pending');
 for(const value of ['rejected','blocked','failed'])assert.equal(c.liveStatus(value),'Rejected');
});
test('obsolete demo table renderer is not part of the live admin source',()=>{
 assert(!html.includes('Showing '+ 'demo record'));
 assert(!html.includes('Approve (demo)'));
 assert(!html.includes('Reject (demo)'));
});
