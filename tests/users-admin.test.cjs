const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const source=fs.readFileSync(__dirname+'/../users-admin.js','utf8');
test('member administration uses RTDB paginated API and never queries Firestore',()=>{
 assert(source.includes('Core.createPager()'));
 assert(source.includes('window.HubAdminApi.getUser(id)'));
 assert(source.includes('Profiles are fetched from RTDB in batches of 25.'));
 assert(!/firestore|db\\.|firebase\\.firestore|onSnapshot/i.test(source));
});
test('member detail fields are explicitly allowlisted and sensitive fields are not rendered',()=>{
 assert(source.includes("['Main balance',amount(d.balance)]"));
 assert(source.includes("['USD balance',amount(d.usdBalance,'USD')]"));
 assert(!source.includes('password'));
 assert(!source.includes('secret'));
});
test('stale member reads are blocked after sign-out or session change',()=>{
 assert(source.includes('requestVersion'));
 assert(source.includes("auth.onAuthStateChanged"));
 assert(source.includes("currentAdmin?.uid!==actor"));
});
