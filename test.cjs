const vm=require('vm'),fs=require('fs'),assert=require('assert');
const elems={};const mock=id=>elems[id]??=( {innerHTML:'',value:'',checked:false,textContent:'',classList:{add(){},remove(){}}});
const c={document:{getElementById:mock,addEventListener(){}},localStorage:{getItem(){return null},setItem(){}},window:{scrollTo(){},setTimeout},setTimeout:()=>0,clearTimeout(){},confirm:()=>true,console};vm.createContext(c);vm.runInContext(fs.readFileSync('dist/app.js','utf8'),c);
function run(x){return vm.runInContext(x,c)}
for(let p=1;p<=30;p++){run('go('+p+')');assert(mock('app').innerHTML.length>80,'empty '+p)}
assert.equal(run('earned()'),15700);
run("choose('M',17)"); for(let [k,v] of Object.entries({goal:'Education planning',budget:'5000',income:'900000',cover:'500000',premium:'50000'}))mock(k).value=v;
run("action('need');action('approve');action('kyc');action('pay');action('issue')");assert.equal(run('earned()'),15700);assert.equal(run('pending()'),14100);run("action('credit');action('credit')");assert.equal(run('earned()'),28200);
run("choose('N',17)");for(let [k,v] of Object.entries({goal:'Savings',budget:'3800',income:'960000',cover:'800000',premium:'50400'}))mock(k).value=v;
run("action('need');action('approve')");assert.equal(run('C().approved'),false);
run("action('cancelTwo')");assert.equal(run("S.customers.filter(c=>c.stage==='Postponed').length"),2);run("action('request:R');action('approveMsg:0')");assert.equal(run("S.customers.find(c=>c.id==='R').confirmed"),true);run("action('renewRemind');action('renewPaid');action('renewPaid')");assert.equal(run('earned()'),29800);
run("choose('Z',12)");mock('draft').value='Test';let prior=run('S.history.length');run("action('send:WhatsApp')");assert.equal(run('S.history.length'),prior);
console.log('PASS: all 30 screens, customer need/issue/credit/no duplicate, affordability hold, 2 cancellations, confirmed replacement, renewal, missing consent.');
