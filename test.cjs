const assert=require('node:assert/strict');const L=require('./logic.js');
for(const val of [-1,5,10,-5,-10,1,123,-234])assert.equal(L.applyScore(100,val),100+val);
assert.equal(L.applyScore(100,-12,'set'),-12);assert.throws(()=>L.applyScore(0,1.1));assert.throws(()=>L.applyScore(999999999,1));assert.equal(L.normalize(null).players.length,2);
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
