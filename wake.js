(function(root){
function createWakeController(api,report=()=>{}){
let wanted=false,pending=false,lock=null;
async function setWanted(value){
wanted=!!value;
if(!wanted){
const old=lock;lock=null;report('off');
if(old&&!old.released)try{await old.release()}catch{}
return false
}
if(!api||typeof api.request!=='function'){report('unsupported');return false}
if(lock&&!lock.released){report('active');return true}
if(pending)return false;
pending=true;report('requesting');
try{
const acquired=await api.request('screen');
if(!wanted){try{await acquired.release()}catch{};return false}
if(acquired.released){report('released');return false}
lock=acquired;
acquired.addEventListener('release',()=>{if(lock===acquired){lock=null;report(wanted?'released':'off')}});
report('active');return true
}catch{if(wanted)report('denied');return false}
finally{pending=false}
}
return {setWanted,get active(){return !!lock&&!lock.released}}
}
if(typeof module!=='undefined')module.exports=createWakeController;else root.createWakeController=createWakeController
})(typeof window==='undefined'?globalThis:window)
