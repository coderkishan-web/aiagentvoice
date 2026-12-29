const vm=require('vm'),fs=require('fs'),assert=require('assert');const elems={};const mock=id=>elems[id]??=({innerHTML:'',value:'',checked:false,textContent:'',classList:{add(){},remove(){}}});const ctx={document:{getElementById:mock,addEventListener(){}},localStorage:{getItem(){return null},setItem(){}},window:{scrollTo(){},setTimeout},setTimeout:()=>0,clearTimeout(){},confirm:()=>true,console};vm.createContext(ctx);for(let p of ['cases','month','app'])vm.runInContext(fs.readFileSync('frontend/'+p+'.js','utf8'),ctx);const run=s=>vm.runInContext(s,ctx),h=()=>mock('app').innerHTML;
(async()=>{
run('go(23)');assert(h().includes('Test microphone')&&h().includes('Test voice playback')&&h().includes('Open EKA directly'));
run('polVoiceStart()');assert(run('micStatus').includes('does not support speech recognition'));
run('talkBegin("savings");talkState().draft="typed reply";render()');assert(h().includes('typed reply')&&h().includes('Test microphone'));
assert(run('micReason("audio-capture")').includes('No microphone'));assert(run('micReason("NotAllowedError")').includes('permission'));assert(run('micReason("network")').includes('internet'));
let stopped=0;ctx.navigator={mediaDevices:{getUserMedia:async({audio,video})=>{assert(audio&&!video);let t={stop(){stopped++}};return {getAudioTracks(){return [t]},getTracks(){return [t]}}}}};
await run('micCheck()');assert.equal(stopped,1);assert(run('micStatus').includes('detected and accessible'));
ctx.navigator.mediaDevices.getUserMedia=async()=>{throw {name:'NotFoundError'}};await run('micCheck()');assert(run('micStatus').includes('No microphone'));assert(!run('micChecking'));
ctx.navigator.mediaDevices.getUserMedia=async()=>{throw {name:'NotAllowedError'}};await run('micCheck()');assert(run('micStatus').includes('permission is blocked'));
ctx.window.SpeechRecognition=class{start(){this.onstart?.()} abort(){this.onend?.()}};mock('talkAnswer').value='typed reply';run('polVoiceStart()');assert(run('polVoiceOn'));run('polVoiceRec.onerror({error:"audio-capture"})');assert(!run('polVoiceOn'));assert(run('micStatus').includes('No microphone'));assert(h().includes('typed reply'));
mock("talkAnswer").value="";run('polVoiceStart();polVoiceRec.onresult({results:[[{transcript:"हाँ"}]]})');assert(run("polVoiceOn"));assert(!run('talkState().history.some(h=>h.role==="You"&&h.text==="हाँ")'));run("polVoiceRec.onend()");assert(run("polVoiceOn"));assert(run("voiceText()").includes("हाँ"));run("polVoiceStart()");assert(run('talkState().history.some(h=>h.role==="You"&&h.text==="हाँ")'));
let spoken;ctx.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};ctx.speechSynthesis={cancel(){},getVoices(){return [{lang:'hi-IN'}]},speak(u){spoken=u;u.onstart?.();u.onend?.()}};
run('micPlayback()');assert(spoken.lang==='hi-IN');assert(run('speakerStatus').includes('Playback finished'));run('micReplay()');assert(spoken.text.includes('48.1'));
run('talkState().active=false;go(23)');assert(h().includes('Test microphone'));
console.log('PASS: mic test releases tracks, permission/device/network distinction, unsupported recognition, typed reply preservation, pause-safe transcription and explicit send, speaker test and replay.')
})().catch(e=>{console.error(e);process.exit(1)})
