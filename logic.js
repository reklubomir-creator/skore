(function(root){
const palette=[['#bdebd9','#16372c'],['#ffcc7c','#442b07'],['#b9ccff','#243052'],['#efaabd','#492234'],['#d8c0f7','#3c2364'],['#a6e2f6','#14394a'],['#f5ef9e','#49430d'],['#ffb79b','#532c1d'],['#c3d3de','#263843'],['#b9e596','#28421e'],['#e9b5e5','#44243f'],['#f4cfb0','#473225']];
const maxScore=999999999;
const quickScores=[5,10,20,-5,-10,-20];
function validColor(value){return typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value)}
function playerColors(player){
 const custom=player.customColor;
 if(!validColor(custom))return palette[player.color]||palette[0];
 const [r,g,b]=custom.slice(1).match(/.{2}/g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
 const luminance=.2126*r+.7152*g+.0722*b;
 return [custom.toLowerCase(),luminance>.179?'#000000':'#ffffff'];
}
function cardDelta(clientX,left,width){return clientX-left<width/2?-1:1}
// Track a stationary pointer; a hold or drag can never also count as a score tap.
function createCardGesture(onHold,schedule=setTimeout,cancel=clearTimeout){
 let active=null,timer=null,suppressed=false;
 function stop(){if(timer!==null)cancel(timer);timer=null;active=null}
 return {
  down(id,x,y,eligible=true){if(!eligible||active!==null)return false;suppressed=false;active={id,x,y};timer=schedule(()=>{timer=null;if(active){suppressed=true;active=null;onHold()}},550);return true},
  move(id,x,y){if(active?.id===id&&Math.hypot(x-active.x,y-active.y)>10){suppressed=true;stop()}},
  up(id){if(active?.id===id)stop()},
  cancel(id){if(active?.id===id){suppressed=true;stop()}},
  reset(){stop();suppressed=false},
  clickAllowed(){return !suppressed}
 };
}
// Six decimal places retain exact integer arithmetic after scaling, even at maxScore.
const scoreScale=1000000;
function scoreUnits(x){return Math.round(x*scoreScale)}
function scoreFromUnits(units){return units===0?0:units/scoreScale}
function validNumber(x){return typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=maxScore&&scoreFromUnits(scoreUnits(x))===x}
function parseScore(input){
 const text=String(input).trim();
 if(!/^[+\-−]?(?:\d+(?:[,.]\d{0,6})?|[,.]\d{1,6})$/.test(text))throw Error('Zadej číslo, nejvýše se šesti desetinnými místy.');
 const value=Number(text.replace('−','-').replace(',','.'));
 if(!validNumber(value))throw Error('Příliš velká hodnota.');
 return scoreFromUnits(scoreUnits(value));
}
function formatScore(value){return String(scoreFromUnits(scoreUnits(value))).replace('.',',')}
function scoreDifference(after,before){return scoreFromUnits(scoreUnits(after)-scoreUnits(before))}
function applyScore(current,value,mode='delta'){
 if(!validNumber(current)||!validNumber(value))throw Error('Zadej platné číslo.');
 const units=mode==='set'?scoreUnits(value):scoreUnits(current)+scoreUnits(value);
 if(Math.abs(units)>maxScore*scoreScale)throw Error('Příliš velká hodnota.');
 return scoreFromUnits(units);
}
function randomIndex(length,random=()=>globalThis.crypto.getRandomValues(new Uint32Array(1))[0]){if(!Number.isInteger(length)||length<1)throw Error('Chybí hráči.');const limit=4294967296-(4294967296%length);let n;do{n=random()}while(n>=limit);return n%length}
function initial(){return {roundProgress:{number:1,seen:[],carry:null},title:'Počítadlo skóre',players:[{id:'p1',name:'Hráč 1',score:0,color:0},{id:'p2',name:'Hráč 2',score:0,color:1}],history:[],names:[],groups:[],activeGroupId:null}}
function cleanNames(items){const seen=new Set();return (Array.isArray(items)?items:[]).filter(n=>typeof n==='string').map(n=>n.trim().slice(0,40)).filter(n=>n&&!/^Hráč \d+$/i.test(n)&&!seen.has(n.toLocaleLowerCase('cs'))&&seen.add(n.toLocaleLowerCase('cs'))).slice(0,100)}
// Saved rosters contain only names and colors, never scores or game history.
function groupPlayers(items){
 const seen=new Set(),players=[];
 for(const item of Array.isArray(items)?items:[]){
  if(!item||typeof item.name!=='string')continue;
  const name=item.name.trim().slice(0,40),key=name.toLocaleLowerCase('cs');if(!name||seen.has(key))continue;
  seen.add(key);players.push({name,color:Number.isInteger(item.color)&&palette[item.color]?item.color:null,...(validColor(item.customColor)?{customColor:item.customColor.toLowerCase()}:{})});if(players.length===12)break;
 }
 const used=new Set(players.filter(p=>p.color!==null).map(p=>p.color));
 for(const p of players)if(p.color===null){p.color=Math.max(0,palette.findIndex((_,i)=>!used.has(i)));used.add(p.color)}
 return players;
}
function cleanGroups(items){
 const ids=new Set(),names=new Set(),groups=[];
 for(const item of Array.isArray(items)?items:[]){
  if(!item||typeof item.id!=='string'||!item.id||item.id.length>100||typeof item.name!=='string')continue;
  const name=item.name.trim().slice(0,60),key=name.toLocaleLowerCase('cs'),players=groupPlayers(item.players);
  if(!name||!players.length||ids.has(item.id)||names.has(key))continue;
  ids.add(item.id);names.add(key);groups.push({id:item.id,name,players});if(groups.length===50)break;
 }
 return groups;
}
function saveGroup(groups,id,name,players){
 const current=cleanGroups(groups),label=typeof name==='string'?name.trim().slice(0,60):'',roster=groupPlayers(players);
 if(!label)throw Error('Zadej název sestavy.');if(!roster.length)throw Error('Vyber alespoň jednoho hráče.');
 if(current.some(g=>g.id!==id&&g.name.toLocaleLowerCase('cs')===label.toLocaleLowerCase('cs')))throw Error('Sestava s tímto názvem už existuje.');
 const index=current.findIndex(g=>g.id===id);if(index<0&&current.length>=50)throw Error('Maximálně 50 uložených sestav.');
 if(typeof id!=='string'||!id||id.length>100)throw Error('Neplatná sestava.');
 const group={id,name:label,players:roster};if(index>=0)current[index]=group;else current.push(group);return current;
}
function sameGroupPlayers(a,b){
 return JSON.stringify(groupPlayers(a))===JSON.stringify(groupPlayers(b));
}
function activeGroup(s){
 if(!s?.players?.length)return null;
 const groups=cleanGroups(s.groups);
 const explicit=groups.find(g=>g.id===s.activeGroupId);if(explicit)return explicit;
 // Migrate rosters saved under v0.4.7 without guessing between equally matching favorites.
 const matches=groups.filter(g=>sameGroupPlayers(g.players,s.players));
 return matches.length===1?matches[0]:null;
}
function scoreHeading(s){
 const group=activeGroup(s),title=s.title||'Počítadlo skóre';
 return {title:group&&title==='Počítadlo skóre'?group.name:title,subtitle:group&&title!=='Počítadlo skóre'?group.name:'',focus:group&&title!=='Počítadlo skóre'?title+' · '+group.name:group?.name||title};
}
function normalize(s){if(!s||!Array.isArray(s.players)||s.players.length>12)return initial();const seen=new Set();if(s.players.some(p=>!p||typeof p.id!=='string'||seen.has(p.id)||!seen.add(p.id)||typeof p.name!=='string'||!validNumber(p.score)||!Number.isInteger(p.color)||!palette[p.color]))return initial();return {roundProgress:cleanRound(s.roundProgress,[...seen]),title:typeof s.title==='string'&&s.title.trim()?s.title.slice(0,60):'Počítadlo skóre',players:s.players.map(p=>({id:p.id,name:p.name.slice(0,40),score:p.score,color:p.color,...(validColor(p.customColor)?{customColor:p.customColor.toLowerCase()}: {})})),history:Array.isArray(s.history)?s.history.filter(h=>h&&typeof h.id==='string'&&seen.has(h.id)&&validNumber(h.before)&&validNumber(h.after)).slice(-10000).map(h=>({id:h.id,before:h.before,after:h.after,at:Number.isSafeInteger(h.at)&&h.at>0?h.at:null,...(h.roundBefore&&h.roundAfter?{roundBefore:cleanRound(h.roundBefore,[...seen]),roundAfter:cleanRound(h.roundAfter,[...seen]),round:Number.isInteger(h.round)&&h.round>=1?h.round:1}:{})})):[],names:cleanNames(Array.isArray(s.names)?s.names:s.players.map(p=>p.name)),groups:cleanGroups(s.groups),activeGroupId:cleanGroups(s.groups).some(g=>g.id===s.activeGroupId)?s.activeGroupId:null}}
function cleanRound(value,ids){
const number=Number.isInteger(value?.number)&&value.number>=1&&value.number<=9999?value.number:1;
return {number,seen:[...new Set(Array.isArray(value?.seen)?value.seen.filter(id=>ids.includes(id)):[])],carry:ids.includes(value?.carry)?value.carry:null};
}
function advanceRound(progress,id,ids){
const current=cleanRound(progress,ids);
if(ids.length<2||!ids.includes(id)||current.carry===id)return current;
const seen=[...new Set([...current.seen,id])];
return seen.length===ids.length?{number:Math.min(9999,current.number+1),seen:[],carry:ids.length>1?id:null}:{number:current.number,seen,carry:null};
}
function setRoundNumber(number){if(!Number.isInteger(number)||number<1||number>9999)throw Error('Zadej číslo kola od 1 do 9999.');return {number,seen:[],carry:null}}
function setRound(progress,delta){return setRoundNumber(Math.max(1,Math.min(9999,progress.number+delta)))}
function sameRound(a,b){return !!a&&!!b&&a.number===b.number&&a.carry===b.carry&&a.seen.length===b.seen.length&&a.seen.every(id=>b.seen.includes(id))}
function removePlayers(state,removedIds){
const removed=new Set(removedIds),players=state.players.filter(p=>!removed.has(p.id)),ids=players.map(p=>p.id);
return {...state,players,activeGroupId:players.length?state.activeGroupId:null,history:state.history.filter(event=>!removed.has(event.id)),names:cleanNames([...state.names,...state.players.filter(p=>removed.has(p.id)).map(p=>p.name)]),roundProgress:players.length?cleanRound(state.roundProgress,ids):initial().roundProgress};
}
function layout(n,width,height,focus=false,landscape=width>height*1.25){
let cols=n===1?1:n===2?2:width>=850?4:width>=630?3:landscape&&width>=500?3:2;
if(landscape&&width>=(focus?600:700)&&n>=4)cols=4;
cols=Math.max(1,Math.min(cols,n));
const gap=focus?6:8;
const minHeight=focus?137:190;
const maxRows=Math.max(1,Math.floor((height+gap)/(minHeight+gap)));
const rows=Math.min(maxRows,Math.max(Math.ceil(n/cols),landscape&&focus&&n>=4?2:1));
return {cols,rows,capacity:cols*rows,gap}
}
// Evenly distribute each page across available rows; every row fills its width.
function rowLayout(count,layout,landscape=false,focus=false){
const rows=Math.min(count,layout.rows,Math.max(Math.ceil(count/layout.cols),landscape&&focus&&count>=4?2:1));
const sizes=Array.from({length:rows},(_,i)=>Math.floor(count/rows)+(i<count%rows?1:0));
const gcd=(a,b)=>b?gcd(b,a%b):a;
const tracks=sizes.reduce((a,b)=>a*b/gcd(a,b),1);
return {rows,tracks,sizes,spans:sizes.flatMap(size=>Array(size).fill(tracks/size))};
}
function buildSeries(players,history){
const byID=new Map(players.map(p=>[p.id,{...p,initial:p.score,first:false,points:[]}]));
for(const event of history){const t=byID.get(event.id);if(t&&!t.first){t.initial=event.before;t.first=true}}
for(const t of byID.values())t.points.push([0,t.initial]);
history.forEach((event,i)=>{const t=byID.get(event.id);if(!t)return;const x=i+1;t.points.push([x,event.before],[x,event.after])});
for(const t of byID.values()){const last=t.points.at(-1);t.points.push([history.length,last[1]])}
return [...byID.values()];
}
function rangeFor(series){let min=0,max=0;for(const s of series)for(const p of s.points){min=Math.min(min,p[1]);max=Math.max(max,p[1])}if(min===max)max=min+1;let raw=(max-min)/4;let power=10**Math.floor(Math.log10(raw));let ratio=raw/power;let step=Math.max(1/scoreScale,(ratio<=1?1:ratio<=2?2:ratio<=5?5:10)*power);return {min:Math.floor(min/step)*step,max:Math.ceil(max/step)*step,step}}
function focusViewport(innerHeight,visualHeight,screenHeight,scale=1){
 const height=Math.floor(Math.min(innerHeight>0?innerHeight:Infinity,visualHeight>0?visualHeight:Infinity));
 if(!Number.isFinite(height)||height<120)return null;
 const gap=scale>1.01?0:Math.max(0,(screenHeight>0?screenHeight:height)-height);
 return {height,nativeGap:gap>=40?Math.min(20,gap):0};
}
const api={focusViewport,palette,quickScores,validColor,playerColors,cardDelta,createCardGesture,applyScore,parseScore,formatScore,scoreDifference,randomIndex,initial,normalize,removePlayers,cleanRound,advanceRound,setRound,setRoundNumber,sameRound,layout,rowLayout,cleanNames,groupPlayers,cleanGroups,saveGroup,sameGroupPlayers,activeGroup,scoreHeading,buildSeries,rangeFor};if(typeof module!=='undefined')module.exports=api;else root.CounterLogic=api
})(typeof window==='undefined'?globalThis:window);
