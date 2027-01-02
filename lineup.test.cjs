const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),L=require('./logic.js');
const app=fs.readFileSync(__dirname+'/app.js','utf8');
const code=app.slice(app.indexOf('function newLineup('),app.indexOf('function manageNames()'));
class El{
 constructor(tag,text=''){this.tag=tag;this.textContent=text;this.children=[];this.attrs={};this.handlers={};this.value=''}
 append(...children){this.children.push(...children)}
 replaceChildren(){this.children=[]}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,v){this.handlers[k]=v}
 focus(){this.focused=true}
}
const old={players:[{id:'p1',name:'Eva',score:40,color:1},{id:'p2',name:'Adam',score:-2,color:2}],names:['Eva','Adam','Petr'],history:[{id:'p1',before:0,after:40}],roundProgress:L.setRoundNumber(3)};
const state=JSON.parse(JSON.stringify(old));let body,confirm,saved=0,events=0;
const ctx=vm.createContext({L,state,page:3,historyLimit:100,document:{createElement:t=>new El(t)},open:(title,build,action)=>{body=new El('body');confirm=action;build(body)},textNode:(tag,text,cls)=>Object.assign(new El(tag,text),{className:cls}),para:(p,t)=>p.append(new El('p',t)),field:(p,t,v)=>{const n=new El('input');n.value=v;p.append(n);return n},button:(t,label,click,cls)=>Object.assign(new El('button',t),{label,click,className:cls}),usage:{event:()=>events++},addPlayer:n=>{state.players.push({name:n,score:0});state.names=L.cleanNames([n,...state.names])},save:()=>saved++,render:()=>{},tab:()=>{},toast:()=>{}});
vm.runInContext(code,ctx);
const find=(e,p)=>p(e)?e:e.children.map(c=>find(c,p)).find(Boolean);
const getInput=()=>find(body,e=>e.tag==='input');
const getGroupName=()=>find(body,e=>e.tag==='input'&&e.placeholder==='Např. Deskovky ve středu');
const getSelect=()=>find(body,e=>e.tag==='select');
function select(id){getSelect().value=id;getSelect().handlers.change()}

const getButton=(label)=>find(body,e=>e.label===label);
const getCount=()=>find(body,e=>e.className==='lineup-count').textContent;
const getError=()=>find(body,e=>e.className==='lineup-error').textContent;
function add(n,enter=false){const input=getInput();input.value=n;if(enter){let prevented=false;input.handlers.keydown({key:'Enter',isComposing:false,preventDefault:()=>{prevented=true}});assert(prevented)}else getButton('Přidat jméno do sestavy').click()}
ctx.newLineup();
getButton('Vybrat Eva').click();add('  Linda  ');add('Jakub',true);assert.equal(getCount(),'Vybráno 3 / 12 hráčů');
add('linda');assert.equal(getCount(),'Vybráno 3 / 12 hráčů');assert.match(getError(),/už je/);
getButton('Odebrat Linda ze sestavy').click();assert.equal(getCount(),'Vybráno 2 / 12 hráčů');assert(!getButton('Vybrat Linda'));
getButton('Odebrat Eva ze sestavy').click();assert(getButton('Vybrat Eva'));add('eVA');assert(getButton('Odebrat Eva ze sestavy'));
assert.deepEqual(state,old);assert.equal(saved,0);assert.equal(events,0);
// Opening again after a cancel discards the draft entirely.
ctx.newLineup();assert.equal(getCount(),'Vybráno 0 / 12 hráčů');assert(!getButton('Vybrat Jakub'));assert.deepEqual(state,old);
for(let i=1;i<=12;i++)add('Test '+i);assert.equal(getCount(),'Vybráno 12 / 12 hráčů');add('Přes limit');assert.match(getError(),/Maximálně 12/);assert.throws(()=>confirm(),/Maximálně 12/);assert.deepEqual(state,old);
getButton('Odebrat Test 12 ze sestavy').click();add('Petr');assert.equal(getCount(),'Vybráno 12 / 12 hráčů');assert(getButton('Odebrat Petr ze sestavy'));
ctx.newLineup();getButton('Vybrat Eva').click();add('Linda');add('Jakub',true);getInput().value='Poslední';confirm();assert.deepEqual(Array.from(state.players,p=>p.name),['Eva','Linda','Jakub','Poslední']);assert(state.players.every(p=>p.score===0));assert.equal(state.history.length,0);assert.equal(state.roundProgress.number,1);assert.equal(saved,1);assert.equal(events,1);assert(state.names.includes('Adam'));assert(state.names.includes('Linda'));assert.equal(ctx.page,0);
console.log('New lineup: add and Enter stage several names, combine saved, deduplicate, remove, cap 12, cancel unchanged, confirm and typed leftover passed.');

// User's real workflow: local named favorites, exact order/colors, no running-game mutations.
state.players=[{id:'one',name:'Eva',score:40,color:5,customColor:'#123456'},{id:'two',name:'Adam',score:9,color:2}];
state.history=[{id:'one',before:0,after:40}];state.roundProgress=L.setRoundNumber(4);state.groups=[];
const running=JSON.parse(JSON.stringify(state)),nBefore=saved;
ctx.newLineup(true);assert.equal(getCount(),'Vybráno 2 / 12 hráčů');
getGroupName().value='Deskovky ve středu';getButton('Uložit novou sestavu').click();
assert.equal(saved,nBefore+1);assert.deepEqual(state.players,running.players);assert.deepEqual(state.history,running.history);assert.deepEqual(state.roundProgress,running.roundProgress);
const group=state.groups[0];assert.equal(group.name,'Deskovky ve středu');assert.deepEqual(JSON.parse(JSON.stringify(group.players)),[{name:'Eva',color:5,customColor:'#123456'},{name:'Adam',color:2}]);
assert.deepEqual(L.normalize(JSON.parse(JSON.stringify(state))).groups,JSON.parse(JSON.stringify(state.groups)));
ctx.newLineup();select(group.id);assert.equal(getCount(),'Vybráno 2 / 12 hráčů');getButton('Odebrat Adam ze sestavy').click();add('Jana');
assert.equal(state.groups[0].players[1].name,'Adam');assert.deepEqual(state.players,running.players);
getGroupName().value='Středa';getButton('Uložit změny vybrané sestavy').click();assert.equal(state.groups[0].name,'Středa');assert.equal(state.groups[0].players[1].name,'Jana');
ctx.newLineup();select(group.id);confirm();assert.deepEqual(Array.from(state.players,p=>p.name),['Eva','Jana']);assert.equal(state.players[0].customColor,'#123456');assert.equal(state.players[0].color,5);assert(state.players.every(p=>p.score===0));assert.equal(state.history.length,0);assert.equal(state.roundProgress.number,1);
ctx.newLineup();select(group.id);getButton('Smazat vybranou sestavu').click();assert.equal(state.groups.length,1);getButton('Smazat vybranou sestavu').click();assert.equal(state.groups.length,0);assert.equal(state.players.length,2);
assert.throws(()=>L.saveGroup([{id:'a',name:'Sestava',players:[{name:'Eva',color:0}]}],'b','sestava',[{name:'Jana'}]),/existuje/);
assert.deepEqual(L.groupPlayers([{name:'Eva',color:2,score:999},{name:'eva'},{name:'Petr'}]),[{name:'Eva',color:2},{name:'Petr',color:0}]);
assert.deepEqual(L.normalize({...L.initial(),groups:null}).groups,[]);
console.log('Saved favorites: create, local persistence, select, draft cancel, edit, color preservation, reset, confirmed delete and duplicate name passed.');

const legacyGroup={id:'w',name:'Středeční deskohraní',players:[{name:'Eva',color:5,customColor:'#123456'},{name:'Jana',color:0}]};
const legacy={...L.initial(),players:legacyGroup.players.map((p,i)=>({...p,id:'a'+i,score:42})),groups:[legacyGroup]};
assert.deepEqual(L.scoreHeading(legacy),{title:'Středeční deskohraní',subtitle:'',focus:'Středeční deskohraní'});
assert.equal(L.scoreHeading({...legacy,title:'Duna'}).subtitle,'Středeční deskohraní');
assert.equal(L.scoreHeading({...legacy,groups:[legacyGroup,{...legacyGroup,id:'x',name:'Jiná'}]}).title,'Počítadlo skóre');
assert.equal(L.scoreHeading({...legacy,activeGroupId:'w',players:[legacy.players[0]]}).title,'Středeční deskohraní');
assert.equal(L.normalize({...legacy,activeGroupId:'w'}).activeGroupId,'w');
assert.equal(L.normalize({...legacy,activeGroupId:'missing'}).activeGroupId,null);
assert.equal(L.scoreHeading({...legacy,players:[]}).title,'Počítadlo skóre');
assert.equal(L.scoreHeading({...legacy,groups:[]}).title,'Počítadlo skóre');
console.log('Active roster title, custom game title, legacy migration and deleted groups passed.');
