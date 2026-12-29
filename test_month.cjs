const vm=require('vm'),fs=require('fs'),assert=require('assert');const elems={};const mock=id=>elems[id]??=({innerHTML:'',value:'',checked:false,textContent:'',classList:{add(){},remove(){}}});
const c={document:{getElementById:mock,addEventListener(){}},localStorage:{getItem(){return null},setItem(){}},window:{scrollTo(){},setTimeout},setTimeout:()=>0,clearTimeout(){},confirm:()=>true,console};vm.createContext(c);for(const p of ['cases','month','app'])vm.runInContext(fs.readFileSync('frontend/'+p+'.js','utf8'),c);let run=x=>vm.runInContext(x,c);
assert.equal(run('S.customers.length'),100);assert.equal(run('Object.keys(S.month.days).length'),31);assert.equal(run('earned()'),0);
for(let i=1;i<=32;i++){run('go('+i+')');assert(mock('app').innerHTML.length>80,'empty '+i)}
for(let i=1;i<=31;i++){run('monthStart('+i+')');assert(run('monthTasks().filter(t=>t.cid).length>=3'))}
let covered=run('new Set(Object.values(S.month.days).flatMap(d=>d.tasks.map(t=>t.cid).filter(Boolean))).size');console.log('Unique customer records distributed:',covered);assert.equal(covered,100);
run('monthStart(1);S.month.auto=false;S.mode="Take over"');let ap=run("monthTasks().find(t=>t.kind==='Appointment'&&t.time===690).id");assert(ap);
run("autoToggle();mDisposition("+JSON.stringify(ap)+",'Cancelled')");let r=run("monthTasks().find(t=>t.replacementFor==="+JSON.stringify(ap)+")");assert(r);assert.equal(r.time,690);assert.equal(r.status,'Confirmed');
let cid=r.cid;run('choose('+JSON.stringify(cid)+',12)');run("chatSendDemo(C(),'Hello, may we discuss your need?');simReply(C())");assert(run("S.month.chat[C().id].length>=2"));
run('go(15);callBegin(C());callNext(C());callNext(C());callNext(C());callNext(C());callNext(C())');assert(run('S.month.calls[C().id].finished'));
run('monthStart(26);S.month.auto=true');assert.equal(run('activeAuto()'),false);
run('monthStart(1);presenceUpdate("Hold")');assert.equal(run('activeAuto()'),false);
run('go(32)');assert(mock('app').innerHTML.includes('Hold'));
run('go(22)');assert(mock('app').innerHTML.includes('Send question to Lazy'));run('ask("what is the time")');assert(mock('app').innerHTML.includes('Actual India time'));
for(let id of run('S.customers.map(c=>c.id)')){run('choose('+JSON.stringify(id)+',15)');assert(run('callTalk(C()).turns.length===4'))}
assert.equal(run('S.customers.length'),100);
console.log('PASS: all 32 screens, 31-day plan, exactly 100 customer profiles, all 100 distributed, 11:30 exact slot recovery, WhatsApp replies, call transcript, holiday and hold guardrails, ChatGPT bridge.');
