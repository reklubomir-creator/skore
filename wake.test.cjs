const assert=require('node:assert/strict');const createWakeController=require('./wake.js');
function sentinel(){const el=new EventTarget();el.released=false;el.release=async()=>{el.released=true;el.dispatchEvent(new Event('release'))};return el}
(async()=>{
let requests=0;let last;let statuses=[];const ctrl=createWakeController({request:async type=>{assert.equal(type,'screen');requests++;return last=sentinel()}},s=>statuses.push(s));
await ctrl.setWanted(false);assert.equal(requests,0);
await ctrl.setWanted(true);assert(ctrl.active);assert.equal(requests,1);await ctrl.setWanted(true);assert.equal(requests,1);
await ctrl.setWanted(false);assert(!ctrl.active);assert(last.released);assert.equal(statuses.at(-1),'off');
await ctrl.setWanted(true);await last.release();assert(!ctrl.active);assert.equal(statuses.at(-1),'released');await ctrl.setWanted(true);assert.equal(requests,3);
let finish;let delayed=sentinel();let race=createWakeController({request:()=>new Promise(r=>finish=r)});let acquiring=race.setWanted(true);await race.setWanted(false);finish(delayed);await acquiring;assert(delayed.released);assert(!race.active);
await createWakeController(null,s=>statuses.push(s)).setWanted(true);assert.equal(statuses.at(-1),'unsupported');
await createWakeController({request:async()=>{throw Error('denied')}},s=>statuses.push(s)).setWanted(true);assert.equal(statuses.at(-1),'denied');
console.log('Wake lock request, release, reacquire, race and unsupported/denied tests passed.');
})().catch(err=>{console.error(err);process.exitCode=1});
