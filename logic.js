(function(root){
const palette=[['#bdebd9','#16372c'],['#ffcc7c','#442b07'],['#b9ccff','#243052'],['#efaabd','#492234'],['#d8c0f7','#3c2364'],['#a6e2f6','#14394a'],['#f5ef9e','#49430d'],['#ffb79b','#532c1d'],['#c3d3de','#263843'],['#b9e596','#28421e'],['#e9b5e5','#44243f'],['#f4cfb0','#473225']];
const maxScore=999999999;
function validNumber(x){return typeof x==='number'&&Number.isSafeInteger(x)&&Math.abs(x)<=maxScore}
function applyScore(current,value,mode='delta'){if(!validNumber(current)||!validNumber(value))throw Error('Zadej celé číslo.');const next=mode==='set'?value:current+value;if(!validNumber(next))throw Error('Příliš velká hodnota.');return next}
function randomIndex(length,random=()=>globalThis.crypto.getRandomValues(new Uint32Array(1))[0]){if(!Number.isInteger(length)||length<1)throw Error('Chybí hráči.');const limit=4294967296-(4294967296%length);let n;do{n=random()}while(n>=limit);return n%length}
function initial(){return {title:'Počítadlo skóre',players:[{id:'p1',name:'Hráč 1',score:0,color:0},{id:'p2',name:'Hráč 2',score:0,color:1}],history:[],names:[]}}
function cleanNames(items){const seen=new Set();return (Array.isArray(items)?items:[]).filter(n=>typeof n==='string').map(n=>n.trim().slice(0,40)).filter(n=>n&&!/^Hráč \d+$/i.test(n)&&!seen.has(n.toLocaleLowerCase('cs'))&&seen.add(n.toLocaleLowerCase('cs'))).slice(0,100)}
function normalize(s){if(!s||!Array.isArray(s.players)||s.players.length<1||s.players.length>12)return initial();const seen=new Set();if(s.players.some(p=>!p||typeof p.id!=='string'||seen.has(p.id)||!seen.add(p.id)||typeof p.name!=='string'||!validNumber(p.score)||!Number.isInteger(p.color)||!palette[p.color]))return initial();return {title:typeof s.title==='string'&&s.title.trim()?s.title.slice(0,60):'Počítadlo skóre',players:s.players.map(p=>({id:p.id,name:p.name.slice(0,40),score:p.score,color:p.color})),history:Array.isArray(s.history)?s.history.filter(h=>h&&typeof h.id==='string'&&seen.has(h.id)&&validNumber(h.before)&&validNumber(h.after)).slice(-10000).map(h=>({id:h.id,before:h.before,after:h.after,at:Number.isSafeInteger(h.at)&&h.at>0?h.at:null})):[],names:cleanNames(Array.isArray(s.names)?s.names:s.players.map(p=>p.name))}}
function layout(n,width,height,focus=false){
const landscape=width>height*1.25;
let cols=n===1?1:n===2?2:width>=850?4:width>=630?3:landscape&&width>=500?3:2;
if(landscape&&width>=700&&n>=4)cols=4;
cols=Math.max(1,Math.min(cols,n));
const gap=focus?6:8;
const minHeight=focus?137:190;
const maxRows=Math.max(1,Math.floor((height+gap)/(minHeight+gap)));
const rows=Math.min(maxRows,Math.ceil(n/cols));
return {cols,rows,capacity:cols*rows,gap}
}
function buildSeries(players,history){
const byID=new Map(players.map(p=>[p.id,{...p,initial:p.score,first:false,points:[]}]));
for(const event of history){const t=byID.get(event.id);if(t&&!t.first){t.initial=event.before;t.first=true}}
for(const t of byID.values())t.points.push([0,t.initial]);
history.forEach((event,i)=>{const t=byID.get(event.id);if(!t)return;const x=i+1;t.points.push([x,event.before],[x,event.after])});
for(const t of byID.values()){const last=t.points.at(-1);t.points.push([history.length,last[1]])}
return [...byID.values()];
}
function rangeFor(series){let min=0,max=0;for(const s of series)for(const p of s.points){min=Math.min(min,p[1]);max=Math.max(max,p[1])}if(min===max)max=min+1;let raw=(max-min)/4;let power=10**Math.floor(Math.log10(raw));let ratio=raw/power;let step=Math.max(1,(ratio<=1?1:ratio<=2?2:ratio<=5?5:10)*power);return {min:Math.floor(min/step)*step,max:Math.ceil(max/step)*step,step}}
const api={palette,applyScore,randomIndex,initial,normalize,layout,cleanNames,buildSeries,rangeFor};if(typeof module!=='undefined')module.exports=api;else root.CounterLogic=api
})(typeof window==='undefined'?globalThis:window);
