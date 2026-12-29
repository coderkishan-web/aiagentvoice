const json=(o,status=200)=>Response.json(o,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const allowedActions=new Set(['openCustomer','draftWhatsapp','draftEmail','openTimeline','openEarnings','huntAppointments','openRenewal']);
const validId=id=>typeof id==='string'&&/^[a-f0-9-]{36}$/.test(id);
const tools=[{name:'list_pending_eka_questions',description:'Read up to five pending live EKA demo questions and fictional case context. Answer only the user-requested simulation question.',inputSchema:{type:'object',properties:{},additionalProperties:false}},{name:'get_eka_question',description:'Read a specific EKA demo question',inputSchema:{type:'object',properties:{id:{type:'string'}},required:['id']}},{name:'answer_eka_question',description:'Return a live AI response to a pending EKA simulation question. Actions are proposals only; advisor must tap to execute.',inputSchema:{type:'object',properties:{id:{type:'string'},response:{type:'string'},actions:{type:'array',items:{type:'object',properties:{type:{type:'string'},id:{type:'string'},label:{type:'string'}},required:['type','label']}}},required:['id','response']}}];
async function readRecord(env,id){if(!validId(id))return null;const o=await env.AI_QUEUE.get('q/'+id);return o?await o.json():null;}
async function pending(env){let list=await env.AI_QUEUE.list({prefix:'q/',limit:100});let result=[];for(const o of list.objects){let item=await env.AI_QUEUE.get(o.key);let rec=item?await item.json():null;if(rec?.status==='pending'&&Date.now()-rec.createdAt<7200000)result.push(rec);}return result.sort((a,b)=>a.createdAt-b.createdAt).slice(0,5);}
async function respond(env,args){const id=args.id,record=await readRecord(env,id);if(!record||record.status!=='pending')return {error:'No pending record or already answered'};if(Date.now()-record.createdAt>7200000)return {error:'Request expired'};if(typeof args.response!=='string'||!args.response.trim()||args.response.length>6500)return {error:'Invalid answer'};let ids=new Set(record.context.customers.map(c=>c.id));let actions=(Array.isArray(args.actions)?args.actions:[]).slice(0,4).filter(a=>a&&allowedActions.has(a.type)&&typeof a.label==='string'&&a.label.length<=80&&(!['openCustomer','draftWhatsapp','draftEmail','openRenewal'].includes(a.type)||ids.has(a.id))).map(a=>({type:a.type,id:a.id||'',label:a.label}));Object.assign(record,{status:'answered',response:args.response,actions,answeredAt:Date.now()});await env.AI_QUEUE.put('q/'+id,JSON.stringify(record));return {id,status:'answered'};}
function inspectContext(c){if(!c||typeof c!=='object'||!Array.isArray(c.customers)||c.customers.length>120)return false;let seen=new Set();for(let x of c.customers){if(!x||typeof x.id!=='string'||x.id.length>32||seen.has(x.id)||typeof x.name!=='string'||x.name.length>100)return false;seen.add(x.id)}return true;}
function sameOrigin(req){const o=req.headers.get('Origin');return !o||o===new URL(req.url).origin;}
async function mcp(req,env){
 let b;try{b=await req.json()}catch{return json({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Invalid JSON'}},400)}
 let result;
 if(b.method==='server/discover')result={supportedVersions:['2026-07-28'],capabilities:{tools:{}}};
 else if(b.method==='tools/list')result={tools};
 else if(b.method==='tools/call'){if(!env.AI_QUEUE)return json({jsonrpc:'2.0',id:b.id,result:{isError:true,content:[{type:'text',text:'Queue storage unavailable'}]}});let args=b.params?.arguments||{},r;if(b.params?.name==='list_pending_eka_questions')r=await pending(env);else if(b.params?.name==='get_eka_question')r=await readRecord(env,args.id);else if(b.params?.name==='answer_eka_question')r=await respond(env,args);else return json({jsonrpc:'2.0',id:b.id,error:{code:-32601,message:'Unknown tool'}});result={content:[{type:'text',text:JSON.stringify(r)}],isError:!!r?.error};}
 else return json({jsonrpc:'2.0',id:b.id,error:{code:-32601,message:'Unknown method'}});
 return json({jsonrpc:'2.0',id:b.id,result});
}
async function route(req,env,ctx){
 const u=new URL(req.url),path=u.pathname;
 if(path==='/mcp'&&req.method==='POST')return mcp(req,env);
 if(path.startsWith('/api/')){
  if(!env.AI_QUEUE)return json({error:'Live queue storage unavailable'},503);
  if(req.method==='POST'&&!sameOrigin(req))return json({error:'Cross-origin request denied'},403);
  if(path==='/api/ask'&&req.method==='POST'){let body=await req.text();if(body.length>225000)return json({error:'Demo context too large'},413);let p;try{p=JSON.parse(body)}catch{return json({error:'Invalid JSON'},400)}if(typeof p.question!=='string'||!p.question.trim()||p.question.length>1400||!inspectContext(p.context))return json({error:'Invalid question or demo context'},400);let id=crypto.randomUUID(),record={id,status:'pending',question:p.question.trim(),context:p.context,createdAt:Date.now()};await env.AI_QUEUE.put('q/'+id,JSON.stringify(record));return json({id,status:'pending'},201);}
  if(path==='/api/ask'&&req.method==='GET'){let rec=await readRecord(env,u.searchParams.get('id'));return rec?json({id:rec.id,status:rec.status,response:rec.response,actions:rec.actions}):json({error:'Request not found'},404);}
  if(path==='/api/pending'&&req.method==='GET')return json({pending:await pending(env)});
  if(path==='/api/respond'&&req.method==='POST'){let p;try{p=await req.json()}catch{return json({error:'Invalid JSON'},400)}let r=await respond(env,p);return json(r,r.error?409:200);}
  if(path==='/api/health')return json({ready:true,mode:'Live Dot request queue',simulatedTransactions:true});
  return json({error:'Unknown route'},404)
 }
 const key=path==='/'?'index.html':path.slice(1);if(!(key in ASSETS))return new Response('Not found',{status:404});let a=ASSETS[key];const content=a.enc==='b64'?Uint8Array.from(atob(a.data),x=>x.charCodeAt(0)):a.data;return new Response(content,{headers:{'Content-Type':a.mime,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
}
export default {async fetch(request,env,ctx){try{return await route(request,env,ctx)}catch(e){return json({error:'EKA demo service error'},500)}}};
