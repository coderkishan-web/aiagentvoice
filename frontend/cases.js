/* Fictional demonstration only. A scenario is a starting state, not a predetermined sale. */
const EKA_SCENARIOS=[
 ['Fresh protection lead','Protection','Available lead','Ready for need discovery','ready','call'],
 ['Education goal','Child education','Available lead','Discuss horizon, liquidity and affordability','ready','whatsapp'],
 ['Retirement planning','Retirement income','Available lead','Check pension needs and risk tolerance','ready','whatsapp'],
 ['High sum assured','Family protection','Review','Central underwriting / financial evidence required','underwriting','no'],
 ['Medical disclosure','Term protection','Review','Disclosed diabetes; insurer decision needed','underwriting','no'],
 ['Medical reports pending','Term protection','Review','Medical evidence pending: do not issue','underwriting','no'],
 ['Financial underwriting','Income replacement','Review','Verify income and existing cover','underwriting','no'],
 ['KYC mismatch','Protection','Documents','Name mismatch; central validation required','kyc','no'],
 ['KYC document missing','Savings','Documents','Secure upload requested; wait for verified documents','kyc','no'],
 ['PAN verification pending','Retirement income','Documents','Resolve identity verification before issue','kyc','no'],
 ['Payment failed','Protection','Payment failed','Do not issue or retry debit without confirmation','payment','no'],
 ['Payment pending','Child education','Payment pending','Wait for payment evidence','payment','no'],
 ['Unaffordable proposal','Savings','Qualified','Premium exceeds customer-stated budget','budget','no'],
 ['Budget revised down','Family protection','Qualified','Customer lowered budget; reassess','budget','no'],
 ['Consent missing','Protection','Permission missing','Do not call or message','blocked','no'],
 ['Customer opted out','Savings','Do not contact','Suppress all marketing outreach','blocked','no'],
 ['Customer declines','Protection','Declined','Respect decision; no follow-up without new request','blocked','no'],
 ['Callback postponed','Child education','Postponed','Customer asks to wait; do not chase','blocked','no'],
 ['Customer unresponsive','Protection','Available lead','One permitted attempt; do not count no reply as appointment','ready','no'],
 ['Language preference','Savings','Available lead','Match requested regional language or route human','language','whatsapp'],
 ['Existing term cover review','Additional protection','Available lead','Review current cover, liabilities and genuine gap','ready','call'],
 ['Separately consented cross-sell','Education savings','Available lead','Existing customer expressed separate new need; check suitability','ready','whatsapp'],
 ['Renewal due','Renewal service','Renewal due','Service reminder only, confirm receipt','renewal','service'],
 ['AutoPay failure','Renewal service','Renewal overdue','Resolve failed mandate; no duplicate debit','renewal','service'],
 ['13th month persistency','Renewal service','Renewal due','M13 premium due; record eligible premium and receipt','renewal','service'],
 ['Lapsed policy revival','Policy revival','Service request','Central revival eligibility and terms required','service','service'],
 ['Nominee update','Nominee service','Service request','Secure insurer request; no solicitation','service','service'],
 ['Claim support','Claim assistance','Service request','Prioritise beneficiary support, not sales','service','service'],
 ['Complaint / grievance','Complaint service','Service request','Route to grievance officer; stop promotion','service','service'],
 ['Free-look cancellation','Cancellation service','Service request','Promptly facilitate insurer request without pressure','service','service'],
 ['NRI applicant','Family protection','Review','Country eligibility and KYC require insurer validation','underwriting','no'],
 ['Counteroffer pending','Term protection','Review','Record informed customer acceptance of insurer counteroffer','underwriting','no'],
 ['Proposal approval pending','Savings','Qualified','Obtain informed customer approval; no automatic issue','ready','whatsapp']
];
function extendCustomerBook(S){
 const base=[['M','Education goal','ready'],['N','Budget revised down','budget'],['D','Appointment recovery','ready'],['K','Document follow-up','ready'],['R','Consented backup','ready'],['A','AI call-back backup','ready'],['I','Renewal due','renewal'],['Z','Consent missing','blocked'],['B','Unresponsive prospect','ready']];
 for(const [id,label,gate] of base){let c=S.customers.find(q=>q.id===id);if(c){c.scenario??=label;c.gate??=gate;c.notes??='';}}
 const first=['Aarav','Aditi','Nikhil','Sanya','Ramesh','Kavya','Arun','Sneha','Rakesh','Divya','Anil','Nandini','Vishal','Isha','Manoj','Priyanka','Ravi','Bhavna','Kunal','Shreya','Nitin','Anjali','Dev','Pallavi','Mohan','Rhea','Varun','Tanya','Suresh','Ananya','Rohit','Yamini','Vijay'];
 const last=['Sharma','Rao','Gupta','Singh','Nair','Mehta','Patel','Das','Jain','Iyer','Chauhan','Kumar','Verma','Bose','Menon','Yadav','Pandey','Shetty','Sethi','Roy','Shah','Kulkarni','Joshi','Mishra','Saxena','Desai','Kapoor','Agarwal','Bhat','Reddy','Sinha','Mathur','Khan'];
 const regions=[['Mumbai','Maharashtra','Hindi'],['Pune','Maharashtra','Marathi'],['Delhi','Delhi','Hindi'],['Bengaluru','Karnataka','Kannada'],['Kochi','Kerala','Malayalam'],['Lucknow','Uttar Pradesh','Hindi'],['Kanpur','Uttar Pradesh','Hindi'],['Ahmedabad','Gujarat','Gujarati'],['Kolkata','West Bengal','Bengali'],['Chennai','Tamil Nadu','Tamil'],['Hyderabad','Telangana','Telugu'],['Jaipur','Rajasthan','Hindi']];
 for(let i=10;i<=100;i++){
  const id='C'+String(i).padStart(3,'0');if(S.customers.some(c=>c.id===id))continue;
  const k=(i-10)%EKA_SCENARIOS.length,[scenario,goal,stage,notes,gate,response]=EKA_SCENARIOS[k],j=i-10;const reg=regions[j%regions.length], age=25+(j*7)%36,income=360000+(j*113000)%2400000,budget=2000+(j*700)%13000,service=['service','renewal'].includes(gate),consent=gate!=='blocked',premium=gate==='budget'?Math.round(budget*12*1.35):Math.round(budget*12*.65),hasPolicy=service||j%3!==0,policyTerm=15+(j%4)*5,ppt=Math.min(policyTerm,10+(j%3)*5),paid=1+j%6,late=j%3,missed=gate==='renewal'?1:j%5===0?1:0;const ageKid=4+j%13;
  let profile={dob:'Not recorded (demo)',education:['12th pass','Graduate','Postgraduate','Diploma'][j%4],marital:j%5===0?'Single':'Married',segment:income<600000?'Lower income (illustrative)':income>1800000?'HNI (illustrative)':'Middle income',state:reg[1],occupation:['Salaried','Self-employed','Teacher','Business owner','Engineer','Retail professional'][j%6],spouse:j%5===0?'Not applicable':'Fictional spouse '+String(i),spouseDob:'Not recorded',kids:j%5===0?'Not applicable':'Fictional child · '+ageKid+' years',response:response==='whatsapp'&&j%3===0?'email':response,windowEnd:1060,product:hasPolicy?j%3===0?'Traditional savings':'Term protection':null,policyTerm,ppt,annual:service?premium:18000+(j%12)*3000,paid,onTime:Math.max(0,paid-late),late:Math.min(paid,late),missed,due:'21 Jan 2027',since:'21 Jan '+(2027-paid-(missed?1:0))};
  const needs=['budget','payment','kyc'].includes(gate)||scenario==='Proposal approval pending';
  S.customers.push({id,name:first[j%first.length]+' '+last[(j*5+Math.floor(j/33))%last.length],age,city:reg[0],lang:reg[2],source:service?'Existing policy':'Existing consented lead book',goal,budget:service?0:budget,premium,cover:hasPolicy?500000+(j%9)*500000:0,income,consent,service,time:840+(j%9)*20,stage,confirmed:false,notes,scenario,gate,profile,events:[],need:needs,approved:gate==='kyc'||gate==='payment',kyc:gate==='payment',paid:false,issued:false,credited:false,centralCleared:false,renewed:false});
 }
 S.portfolioVersion=3;
}
