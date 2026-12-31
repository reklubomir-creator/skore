const assert=require('node:assert/strict');const L=require('./logic.js');
for(const val of [-1,5,10,-5,-10,1,123,-234])assert.equal(L.applyScore(100,val),100+val);
assert.equal(L.applyScore(100,-12,'set'),-12);assert.equal(L.applyScore(0,1.1),1.1);assert.throws(()=>L.applyScore(999999999,1));assert.equal(L.normalize(null).players.length,2);
let s=L.initial();s.players[0].score=42;assert.equal(L.normalize(JSON.parse(JSON.stringify(s))).players[0].score,42);
for(let n=2;n<=12;n++){for(let t=0;t<n;t++)assert.equal(L.randomIndex(n,()=>t),t)}let samples=[4294967295,2];assert.equal(L.randomIndex(3,()=>samples.shift()),2);
console.log('Score increments, negative/custom, persistence schema and unbiased draw all passed.');
for(const n of [1,2,3,4,5,6,7,8,12])for(const [w,h] of [[390,420],[390,590],[390,760],[844,320],[900,650]])for(const mode of [false,true]){const l=L.layout(n,w,h,mode);assert(l.cols>=1&&l.rows>=1&&l.capacity>=1);if(l.rows>1)assert(l.rows*(mode?137:190)+(l.rows-1)*l.gap<=h)}
assert.equal(L.layout(8,390,590,true).capacity,8);
console.log('Responsive layout, complete rows and 8-player focus mode passed.');
const old=L.initial();old.players[0].name='Lubča';old.players[1].name='Verunka';delete old.names;assert.deepEqual(L.normalize(old).names,['Lubča','Verunka']);
old.names=['Lubča','lubča','  Verunka  ','Hráč 3'];assert.deepEqual(L.normalize(old).names,['Lubča','Verunka']);old.names=[];assert.deepEqual(L.normalize(old).names,[]);
const players=[{id:'a',score:4},{id:'b',score:-5}];
const series=L.buildSeries(players,[{id:'a',before:0,after:1},{id:'b',before:0,after:-5},{id:'a',before:1,after:4}]);
assert.deepEqual(series[0].points,[[0,0],[1,0],[1,1],[3,1],[3,4],[3,4]]);assert.deepEqual(series[1].points.at(-1),[3,-5]);const bounds=L.rangeFor(series);assert(bounds.min<=-5&&bounds.max>=4&&bounds.step>0);
console.log('Saved player names, migration and score timeline passed.');

for(const [n,sizes] of [[4,[2,2]],[5,[3,2]],[6,[3,3]],[7,[4,3]],[8,[4,4]]]){
  const layout=L.layout(n,730,320,true,true);const plan=L.rowLayout(n,layout,true,true);
  assert.deepEqual(plan.sizes,sizes);let at=0;for(const size of plan.sizes){assert.equal(plan.spans.slice(at,at+size).reduce((a,b)=>a+b,0),plan.tracks);at+=size;}
}
for(let n=1;n<=12;n++)for(const [w,h,landscape] of [[320,420,false],[390,590,false],[730,280,true],[844,320,true],[1150,680,true]])for(const focus of [true,false]){
 const layout=L.layout(n,w,h,focus,landscape);for(let start=0;start<n;start+=layout.capacity){const count=Math.min(layout.capacity,n-start);const plan=L.rowLayout(count,layout,landscape,focus);assert.equal(plan.sizes.reduce((a,b)=>a+b,0),count);assert(plan.rows<=layout.rows);assert(plan.sizes.every(x=>x<=layout.cols));let at=0;for(const size of plan.sizes){assert.equal(plan.spans.slice(at,at+size).reduce((a,b)=>a+b,0),plan.tracks);at+=size;}}
}
console.log('Full-width balanced rows for 1–12 players passed.');

const ids=['a','b','c'];let rp=L.initial().roundProgress;
rp=L.advanceRound(rp,'a',ids);assert.deepEqual(rp.seen,['a']);rp=L.advanceRound(rp,'a',ids);assert.deepEqual(rp.seen,['a']);rp=L.advanceRound(rp,'b',ids);rp=L.advanceRound(rp,'c',ids);assert.equal(rp.number,2);assert.deepEqual(rp.seen,[]);rp=L.advanceRound(rp,'c',ids);assert.deepEqual(rp.seen,[]);rp=L.advanceRound(rp,'a',ids);assert.equal(rp.number,2);assert.deepEqual(rp.seen,['a']);assert.equal(L.setRound(rp,-1).number,1);assert.equal(L.setRound(L.initial().roundProgress,-1).number,1);assert.equal(L.advanceRound(L.initial().roundProgress,'a',['a']).number,1);
const saved=L.initial();saved.roundProgress={number:3,seen:['p1','p1','gone'],carry:null};assert.deepEqual(L.normalize(saved).roundProgress,{number:3,seen:['p1'],carry:null});
console.log('Automatic round progress, repeat taps, manual correction and migrated state passed.');

assert.deepEqual(L.rowLayout(7,L.layout(7,660,380,true,true),true,true).sizes,[4,3]);
assert.deepEqual(L.rowLayout(6,L.layout(6,660,380,true,true),true,true).sizes,[3,3]);

const roster=L.initial();roster.players[0].name='Adam';roster.players[1].name='Eva';roster.players[0].score=5;roster.history=[{id:'p1',before:0,after:5}];roster.roundProgress={number:2,seen:['p1'],carry:null};const one=L.removePlayers(roster,['p1']);assert.equal(one.players.length,1);assert.deepEqual(one.history,[]);assert.deepEqual(one.roundProgress.seen,[]);assert(one.names.includes('Adam'));const none=L.removePlayers(one,['p2']);assert.deepEqual(none.players,[]);assert.equal(none.roundProgress.number,1);assert.deepEqual(L.normalize(JSON.parse(JSON.stringify(none))).players,[]);assert(none.names.includes('Eva'));assert.equal(roster.players.length,2);
console.log('Player removal, truly empty persisted roster, history and names passed.');

let solo=L.initial().roundProgress;let score=-13;for(let i=0;i<30;i++){score=L.applyScore(score,i<26?1:-10);solo=L.advanceRound(solo,'single',['single']);}assert.equal(solo.number,1);assert.deepEqual(solo.seen,[]);assert.equal(L.setRound(solo,1).number,2);assert.equal(L.setRoundNumber(30).number,30);assert.throws(()=>L.setRoundNumber(0));assert.throws(()=>L.setRoundNumber(1.5));
console.log('Screen-recording regression: 30 score taps with one player keep round 1; direct correction passed.');
assert.deepEqual(L.quickScores,[5,10,20,-5,-10,-20]);
assert.equal(L.cardDelta(49,0,100),-1);assert.equal(L.cardDelta(50,0,100),1);
assert.deepEqual(L.playerColors({color:0}),L.palette[0]);assert.deepEqual(L.playerColors({color:0,customColor:'#000000'}),['#000000','#ffffff']);assert.deepEqual(L.playerColors({color:0,customColor:'#FFFFFF'}),['#ffffff','#000000']);assert.equal(L.validColor('red'),false);
const c=L.initial();c.players[0].customColor='#aBc123';c.players[0].score=123;c.players[1].customColor='oops';const cc=L.normalize(c);assert.equal(cc.players[0].customColor,'#abc123');assert.equal(cc.players[0].score,123);assert.equal(cc.players[1].customColor,undefined);
let task=null,holds=0;const g=L.createCardGesture(()=>holds++,fn=>{task=fn;return 1},()=>{task=null});
g.down(1,10,10);g.up(1);assert(g.clickAllowed());assert.equal(task,null);
g.down(2,20,20);task();assert.equal(holds,1);g.up(2);assert(!g.clickAllowed());
g.down(3,10,10);g.move(3,30,10);assert(!g.clickAllowed());assert.equal(task,null);
g.down(4,10,10);g.cancel(4);assert(!g.clickAllowed());assert.equal(task,null);
g.down(5,10,10);g.up(5);assert(g.clickAllowed());
console.log('Left/right, hold suppression, drag cancellation and custom color persistence passed.');

// Screenshot-style iOS viewport: 852px screen, WebKit visible window only 793px.
assert.deepEqual(L.focusViewport(852,793,852),{height:793,nativeGap:20});
assert.deepEqual(L.focusViewport(793,793,852),{height:793,nativeGap:20});
assert.deepEqual(L.focusViewport(852,852,852),{height:852,nativeGap:0});
assert.deepEqual(L.focusViewport(852,793,852,1.5),{height:793,nativeGap:0});
assert.deepEqual(L.focusViewport(793,undefined,852),{height:793,nativeGap:20});
assert.equal(L.focusViewport(0,0,852),null);
console.log('Portrait focus visible viewport bounds and safe-area regression passed.');

const fs=require('node:fs');const release=fs.readFileSync(__dirname+'/app.js','utf8').match(/const APP_VERSION='([^']+)'/)[1];
const html=fs.readFileSync(__dirname+'/index.html','utf8');
assert(html.includes('id="appVersion">v'+release+'</span>'));
for(const asset of ['style.css','app.js','logic.js','wake.js'])assert(html.includes(asset+'?v='+release));
assert(fs.readFileSync(__dirname+'/README.md','utf8').startsWith('# Counter '+release));
console.log('Visible release version and cache-busted assets match.');

// Decimal score values preserve the same local storage schema, round and history.
assert.equal(L.parseScore('2,5'),2.5);
assert.equal(L.parseScore('2.5'),2.5);
assert.equal(L.parseScore('−1,25'),-1.25);
assert.equal(L.parseScore(',25'),0.25);
for(const value of ['','1,2.3','1e3','1,0000001','1000000000','abc'])assert.throws(()=>L.parseScore(value));
assert.equal(L.applyScore(0.1,0.2),0.3);
assert.equal(L.applyScore(0.3,-0.2),0.1);
assert.equal(L.applyScore(92,2.5),94.5);
assert.equal(L.applyScore(94.5,-2.5),92);
assert.equal(L.applyScore(92,-2.5,'set'),-2.5);
assert.equal(L.applyScore(999999998.9,0.1),999999999);
assert.throws(()=>L.applyScore(999999999,0.000001));
assert.equal(L.scoreDifference(0.3,0.1),0.2);
assert.equal(L.formatScore(-2.5),'-2,5');
const fractional=L.initial();fractional.players[0].score=2.5;fractional.history=[{id:'p1',before:0,after:2.5}];
const restored=L.normalize(JSON.parse(JSON.stringify(fractional)));assert.equal(restored.players[0].score,2.5);assert.equal(restored.history[0].after,2.5);
const decimalSeries=L.buildSeries([{id:'a',score:0.25}],[{id:'a',before:0,after:0.25}]);const decimalRange=L.rangeFor(decimalSeries);assert(decimalRange.max>=0.25&&decimalRange.step<1);
console.log('Decimal input, exact sums, Czech display, preserved history and chart range passed.');

// The support shortcut is deliberately a normal link, not an action that can submit payment or game data.
const support=html.match(/<a id="supportHeart"[^>]+>/)?.[0];assert(support);
assert(support.includes('href="https://lubarek.cz/podpora.html?app=score"'));
assert(support.includes('target="_blank"'));assert(support.includes('rel="noopener noreferrer"'));
assert(support.includes('aria-label="Podpořit provoz aplikace"'));
assert(html.match(/<header>[\s\S]*id="supportHeart"[\s\S]*<\/header>/));
assert(!support.includes('onclick'));
console.log('Support fallback link opens a separate tab without changing game state.');

// The two orientations use one guarded confirmation; Cancel is non-mutating.
const appCode=fs.readFileSync(__dirname+'/app.js','utf8');
assert(html.match(/id="focusNewGamePortrait"[^>]+aria-label="Nové počítání"/));
assert(html.match(/id="focusNewGameSide"[^>]+aria-label="Nové počítání"/));
assert(html.indexOf('id="focusNewGameSide"')>html.indexOf('id="focusRound"'));
assert(html.indexOf('id="focusNewGameSide"')<html.indexOf('id="focusTools"'));
assert(appCode.includes("$('focusVersion').hidden=scoring"));
assert(appCode.includes("$('focusNewGamePortrait').hidden=$('focusNewGameSide').hidden=!scoring"));
assert(appCode.includes("$('focusNewGamePortrait').onclick=$('focusNewGameSide').onclick=()=>{if(focusMode&&activeTab==='score')confirmReset(true)}"));
const vm=require('node:vm');
const confirmResetCode=appCode.slice(appCode.indexOf('function confirmReset('),appCode.indexOf("$('reset').onclick=()=>confirmReset()"));
let staged;let resets=0,saves=0,rendered=0,newLineups=0,closes=0;let stagedOption=null;
const existing={players:[{id:'one',name:'Test A',color:1,score:37},{id:'two',name:'Test B',customColor:'#123456',score:2.5}],history:[{id:'one',before:0,after:37}],roundProgress:L.setRoundNumber(4),names:['Test A','Test B']};
const ctx=vm.createContext({L,state:existing,historyLimit:120,open:(title,build,action,label)=>{staged={title,build,action,label};build({append:node=>{stagedOption=node}})},button:(text,label,handler,cls)=>({text,label,handler,cls}),para:()=>{},dialog:{close:()=>closes++},newLineup:()=>newLineups++,usage:{event:()=>resets++},save:()=>saves++,render:()=>rendered++,toast:()=>{}});
vm.runInContext(confirmResetCode,ctx);
ctx.confirmReset(true);assert.equal(staged.title,'Nové počítání?');assert.equal(staged.label,'Vynulovat');assert.equal(existing.players[0].score,37);assert.equal(existing.history.length,1);assert.equal(resets,0);
// Closing without invoking the staged confirmation cannot change state.
ctx.dialog.close();assert.equal(existing.players[0].score,37);assert.equal(existing.roundProgress.number,4);assert.equal(saves,0);
// New lineup opens the existing independent picker; it does not reset until that picker confirms.
ctx.confirmReset(true);stagedOption.handler();assert.equal(newLineups,1);assert.equal(existing.players[1].score,2.5);assert.equal(resets,0);
ctx.confirmReset(true);staged.action();assert.equal(existing.players[0].score,0);assert.equal(existing.players[1].score,0);assert.equal(existing.players[0].name,'Test A');assert.equal(existing.players[1].customColor,'#123456');assert.equal(existing.history.length,0);assert.equal(existing.roundProgress.number,1);assert.equal(resets,1);assert.equal(saves,1);assert.equal(rendered,1);
console.log('Fullscreen new game is confirmation-gated, preserves current player names/colors, and can open the existing lineup picker.');

// The heart uses the same direct link as fallback; JS opens a local dialog only after a click.
assert(html.includes('<script src="support-dialog.js?v='+release+'" defer></script>'));
require('./support-dialog.test.cjs');
require('./lineup.test.cjs');
