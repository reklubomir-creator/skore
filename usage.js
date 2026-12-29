(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CounterUsage=api})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const zero=()=>({opens:0,engaged:0,visible:0,active:0,score:0,draw:0,games:0});
function create({now=()=>Date.now(),visible=()=>true,allowed=()=>true,send=()=>{},initialGame=false}={}){
 let counts=zero(),enabled=false,last=now(),lastInteraction=null,engaged=false,gameCounted=initialGame,wasVisible=visible();
 function update(){
  const t=now(),dt=Math.max(0,Math.min(120,(t-last)/1000));
  if(enabled&&allowed()&&wasVisible){
   counts.visible+=dt;
   if(lastInteraction!==null)counts.active+=Math.min(dt,Math.max(0,(lastInteraction+120000-last)/1000));
  }
  last=t;wasVisible=visible();
 }
 function start(){
  if(enabled||!allowed())return;
  enabled=true;last=now();wasVisible=visible();lastInteraction=null;engaged=false;counts=zero();counts.opens=1;
 }
 function stop(){enabled=false;counts=zero();lastInteraction=null;last=now();engaged=false;wasVisible=visible()}
 function event(kind){
  if(!['score','draw','newGame'].includes(kind))return;
  if(kind==='newGame'){gameCounted=false;return}
  if(!enabled||!allowed()){if(kind==='score')gameCounted=true;return}
  update();if(!engaged){counts.engaged=1;engaged=true}
  lastInteraction=now();
  counts[kind]++;
  if(kind==='score'&&!gameCounted){counts.games++;gameCounted=true}
  if(counts.score>=300||counts.draw>=100||counts.games>=100)flush();
 }
 function flush(){
  if(!enabled||!allowed()){stop();return}
  update();const payload={...counts,visible:Math.floor(counts.visible),active:Math.floor(counts.active)};
  payload.active=Math.min(payload.active,payload.visible);
  if(!Object.values(payload).some(Boolean))return;
  const left=zero();left.visible=counts.visible-payload.visible;left.active=counts.active-payload.active;counts=left;
  // Transport receives only this fixed schema. No game state, timestamps, IDs or labels.
  try{send(payload)}catch{}
 }
 return {start,stop,event,flush,update};
}
return {create};
});
