const vm=require('vm'),fs=require('fs'),assert=require('assert');
const elems={};const mock=id=>elems[id]??=({innerHTML:'',value:'',checked:false,textContent:'',classList:{add(){},remove(){}}});
const c={document:{getElementById:mock,addEventListener(){}},localStorage:{getItem(){return null},setItem(){}},window:{scrollTo(){},setTimeout},setTimeout:()=>0,clearTimeout(){},confirm:()=>true,console};vm.createContext(c);vm.runInContext(fs.readFileSync('frontend/cases.js','utf8'),c);vm.runInContext(fs.readFileSync('frontend/app.js','utf8'),c);const run=x=>vm.runInContext(x,c);
assert.equal(run('S.customers.length'),100);assert.equal(run('new Set(S.customers.map(x=>x.id)).size'),100);assert(run('new Set(S.customers.map(x=>x.scenario)).size>=33'));
for(let i=1;i<=30;i++){run('go('+i+')');assert(mock('app').innerHTML.length>80)}
for(let id of run('S.customers.map(c=>c.id)')){run('choose('+JSON.stringify(id)+')');assert(mock('app').innerHTML.includes(id))}
let data=JSON.parse(JSON.stringify(run('liveContext()')));assert.equal(data.customers.length,100);assert(JSON.stringify(data).length<225000);
fs.writeFileSync('demo-portfolio.json',JSON.stringify(data,null,2));
run("choose('C013',18)");assert.equal(run("sales(C())"),false);run("action('centralClear')");assert.equal(run("sales(C())"),true);
let blocked=run("S.customers.find(c=>c.gate==='blocked'&&c.id.length>1).id");run('choose('+JSON.stringify(blocked)+',12)'); mock('draft').value='hello';let n=run('S.history.length');run("action('send:WhatsApp')");assert.equal(run('S.history.length'),n);
run("choose('M',17)");for(let [k,v] of Object.entries({goal:'Education planning',budget:'5000',income:'900000',cover:'500000',premium:'50000'}))mock(k).value=v;
run("action('need');action('approve');action('kyc');action('pay');action('issue');action('credit');action('credit')");assert.equal(run('earned()'),28200);
let serv=run("S.customers.find(c=>c.gate==='service').id");run('choose('+JSON.stringify(serv)+',20)');run("action('serviceRequest');action('serviceComplete')");assert.equal(run('C().serviceDone'),true);
run("S=seed();enrichState();extendCustomerBook(S);action('mode:Auto-pilot');action('cancelMile:D')");assert(run("S.customers.some(c=>c.confirmed&&['R','A','B'].includes(c.id))"));assert.equal(run('S.customers.length'),100);
run("go(22)");assert(mock('app').innerHTML.includes('Send question to Lazy'));
console.log('PASS: exactly 100 customers; '+run('new Set(S.customers.map(x=>x.scenario)).size')+' scenario types; 30 screens; 100 profiles; central clearance, consent hold, issue+credit once, service route and live queue UI.');
