const vm=require('vm'),fs=require('fs'),assert=require('assert');const elems={};const mock=id=>elems[id]??=({innerHTML:'',value:'',checked:false,textContent:'',classList:{add(){},remove(){}}});
const c={document:{getElementById:mock,addEventListener(){}},localStorage:{getItem(){return null},setItem(){}},window:{scrollTo(){},setTimeout},setTimeout:()=>0,clearTimeout(){},confirm:()=>true,console};vm.createContext(c);for(const p of ['cases','month','app'])vm.runInContext(fs.readFileSync('frontend/'+p+'.js','utf8'),c);let run=x=>vm.runInContext(x,c);
let tasks=run('monthTasks().filter(t=>t.cid).map(t=>({id:t.id,label:t.label,kind:t.kind,time:t.time,cid:t.cid}))');console.log(tasks);
let aarav=tasks.find(t=>/Aarav/.test(t.label)),neha=tasks.find(t=>/Neha/.test(t.label)),meera=tasks.find(t=>/Meera/.test(t.label));assert(aarav&&neha&&meera);
run('mTaskSelect('+JSON.stringify(aarav.id)+')');assert(mock('app').innerHTML.includes('Sale agreed'));assert(mock('app').innerHTML.includes('No sale · book follow-up'));
// Confirmed non-sale follow-up goes to next day calendar.
mock('followDay').value='4';mock('followTime').value='11:00';mock('followConfirm').checked=true;mock('mNotes').value='Customer wants time to consider';
run('bookFollow(mt('+JSON.stringify(aarav.id)+'),false)');
assert.equal(run('mt('+JSON.stringify(aarav.id)+').outcome'),'No sale · follow-up');assert(run('S.month.days[4].tasks.some(t=>t.cid==='+JSON.stringify(aarav.cid)+'&&t.time===660&&t.status==="Confirmed")'));assert.equal(run('earned()'),0);
// Cancel both a follow-up and appointment; manual AI button actually recovers both.
run('mDisposition('+JSON.stringify(neha.id)+',"Cancelled");mDisposition('+JSON.stringify(meera.id)+',"Cancelled");findTodayAppointments()');
for(let t of [neha,meera]){let r=run('monthTasks().find(x=>x.replacementFor==='+JSON.stringify(t.id)+')');assert(r, t.label+' failed recovery');assert.equal(r.time,t.time);assert.equal(r.status,'Confirmed');assert.notEqual(r.cid,t.cid)}
// No response is not a sale; independently schedule retry.
let third=run('monthTasks().find(t=>t.cid&&customerSlot(t)&&!terminal(t)&&!t.replacementFor)');assert(third);
run('mDisposition('+JSON.stringify(third.id)+',"No response");mTaskSelect('+JSON.stringify(third.id)+')');assert(mock('app').innerHTML.includes('Retry customer call'));
mock('followDay').value='5';mock('followTime').value='11:00';mock('followConfirm').checked=false;run('bookFollow(mt('+JSON.stringify(third.id)+'),true)');assert(run('S.month.days[5].tasks.some(t=>t.cid==='+JSON.stringify(third.cid)+'&&t.kind==="Callback retry"&&t.status==="Awaiting confirmation")'));
// Sale agreed -> required evidence -> pending at issue -> distinct welcome call and finance credit, no duplication.
run('choose("M",17)');for(let [k,v] of Object.entries({goal:'Education',budget:'5000',income:'900000',cover:'500000',premium:'50000'}))mock(k).value=v;
run('action("need")');mock("affordability").checked=true;run('action("approve");action("issue")');assert(!run('C().issued'));assert.equal(run('earned()'),0);
run('action("evidence:proposal");action("evidence:bi");action("kyc");action("pay");action("evidence:medical");action("evidence:financial");action("exception:counter");action("issue")');assert(!run('C().issued'));
run('action("evidence:counter");action("exception:objections");action("issue")');assert(!run('C().issued'));
run('action("evidence:objections");action("issue")');assert(run('C().issued'));assert.equal(run('pending()'),12500);assert.equal(run('earned()'),0);
run('action("evidence:welcome");action("credit");action("credit")');assert(run('C().issueEvidence.welcome'));assert.equal(run('earned()'),12500);assert.equal(run('pending()'),0);
console.log('PASS: no-sale follow-up, two cancelled slots including lead follow-up, retry calendar, evidence-gated 13-stage issuance and finance credit.');
