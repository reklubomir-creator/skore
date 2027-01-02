'use strict';
const L=CounterLogic,$=id=>document.getElementById(id),KEY='counter.v1';
const APP_VERSION='0.4.8';$('appVersion').textContent='v'+APP_VERSION;
let state=L.initial();try{state=L.normalize(JSON.parse(localStorage.getItem(KEY)))}catch{}
const themeMedia=window.matchMedia('(prefers-color-scheme: light)');
let themePreference='system';try{const saved=localStorage.getItem('counter.theme');if(['dark','light','system'].includes(saved))themePreference=saved}catch{}
function applyTheme(){const theme=themePreference==='system'?(themeMedia.matches?'light':'dark'):themePreference;document.documentElement.dataset.theme=theme;document.querySelector('meta[name=theme-color]').content=theme==='light'?'#f4f6fb':'#111522'}
applyTheme();if(themeMedia.addEventListener)themeMedia.addEventListener('change',applyTheme);else themeMedia.addListener?.(applyTheme);
let keepAwake=false;try{keepAwake=localStorage.getItem('counter.keepAwake')==='1'}catch{}
const board=$('board'),dialog=$('dialog'),form=$('form');let onSubmit=null,toastTimer,page=0,focusMode=false,activeTab='score',layoutKey='',historyLimit=40;const mutedSeries=new Set();
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}}
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2100)}
function button(text,label,handler,cls=''){const b=document.createElement('button');b.type='button';b.textContent=text;b.title=label;b.setAttribute('aria-label',label);b.className=cls;b.onclick=handler;return b}
function renderPager(container,pages){
container.replaceChildren();if(pages<=1){const label=document.createElement('span');label.textContent='Vlevo −1 · vpravo +1 · podrž';container.append(label);return}
const prev=button('‹','Předchozí stránka hráčů',()=>{page--;render()});prev.disabled=page<=0;
const next=button('›','Další stránka hráčů',()=>{page++;render()});next.disabled=page>=pages-1;
const label=document.createElement('span');label.textContent=(page+1)+' / '+pages;container.append(prev,label,next)
}
function renderRound(){
const r=state.roundProgress=L.cleanRound(state.roundProgress,state.players.map(p=>p.id));
for(const el of [$('normalRound'),$('focusRound')]){el.replaceChildren();const prev=button('−','Předchozí kolo',()=>moveRound(-1),'round-btn');prev.disabled=r.number<=1||!state.players.length;const next=button('+','Další kolo',()=>moveRound(1),'round-btn');next.disabled=r.number>=9999||!state.players.length;const label=button('','Nastavit číslo kola: '+r.number,editRound,'round-label');label.append(textNode('span','Kolo','round-word'),textNode('strong',String(r.number),'round-number'));label.title=state.players.length===1?'Sólo hra: kolo měň ručně':('Zapsáno '+r.seen.length+' z '+state.players.length+' hráčů');label.disabled=!state.players.length;label.setAttribute('aria-live','polite');el.append(prev,label,next)}
}
function editRound(){let input;open('Nastavit číslo kola',b=>{input=field(b,'Kolo',String(state.roundProgress.number),'number');input.min='1';input.max='9999';if(state.players.length===1)para(b,'Při hře jednoho hráče se kolo posouvá ručně. Změny bodů číslo kola nemění.')},()=>{state.roundProgress=L.setRoundNumber(Number(input.value));save();render()},'Nastavit');input.select()}
function moveRound(delta){state.roundProgress=L.setRound(state.roundProgress,delta);save();render()}
function render(){
const n=state.players.length,heading=L.scoreHeading(state);$('gameTitle').textContent=heading.title;$('gameTitle').title=heading.title;$('playerCount').textContent=n+(n===1?' hráč':n>=2&&n<=4?' hráči':' hráčů')+(heading.subtitle?' · '+heading.subtitle:'');if(activeTab==='score'){$('focusTitle').textContent=heading.focus;$('focusTitle').title=heading.focus;}$('focusScore').disabled=n===0;$('reset').disabled=$('focusNewGamePortrait').disabled=$('focusNewGameSide').disabled=n===0;$('namesDraw').disabled=n===0;$('undo').disabled=$('focusUndo').disabled=!state.history.length;
if(activeTab!=='score')return;
renderRound();
const rect=board.getBoundingClientRect(),landscape=window.matchMedia('(orientation: landscape)').matches;if(!n){board.className='board empty-board';board.style.setProperty('--cols',1);board.style.setProperty('--rows',1);board.replaceChildren();const pane=document.createElement('div');pane.className='empty-board-content';pane.append(textNode('h2','Zatím žádní hráči'),textNode('p','Vyber uložená jména nebo zadej nová.'),button('＋ Přidat hráče','Přidat hráče',showAddPlayers,'primary'),button('Uložené sestavy','Otevřít uložené sestavy',()=>newLineup(),'secondary'));board.append(pane);$('normalPager').replaceChildren();$('focusPager').replaceChildren();layoutKey=[Math.round(rect.width),Math.round(rect.height),focusMode].join('/');return;}const l=L.layout(n,Math.max(rect.width,280),Math.max(rect.height,100),focusMode,landscape);const pages=Math.ceil(n/l.capacity);page=Math.max(0,Math.min(page,pages-1));
const visible=state.players.slice(page*l.capacity,(page+1)*l.capacity);const plan=L.rowLayout(visible.length,l,landscape,focusMode),rows=plan.rows;
board.className='board'+(focusMode?' compact':'');board.style.setProperty('--cols',plan.tracks);board.style.setProperty('--rows',rows);board.style.setProperty('--gap',l.gap+'px');board.style.setProperty('--row-size',Math.max(1,Math.floor((rect.height-3-(rows-1)*l.gap)/rows))+'px');board.replaceChildren();renderPager($('normalPager'),pages);renderPager($('focusPager'),pages);
layoutKey=[Math.round(rect.width),Math.round(rect.height),focusMode].join('/');
for(const [i,p] of visible.entries()){
const card=document.createElement('article');card.className='card';if(i===0||plan.sizes.slice(0,-1).some((_,row)=>plan.sizes.slice(0,row+1).reduce((a,b)=>a+b,0)===i))card.classList.add('row-start');if(i<plan.sizes[0])card.classList.add('top-row');if(i>=visible.length-plan.sizes.at(-1))card.classList.add('bottom-row');if(state.roundProgress.seen.includes(p.id))card.classList.add('round-recorded');card.style.gridColumn='span '+plan.spans[i];card.dataset.id=p.id;const [color,ink]=L.playerColors(p);card.style.setProperty('--card',color);card.style.setProperty('--ink',ink);const top=document.createElement('div');top.className='card-top';
top.append(textNode('span',p.name,'name'),button('⋯','Nastavení '+p.name,()=>editPlayer(p.id),'edit'));
const score=document.createElement('div');score.className='score'+(L.formatScore(p.score).length>5?' long':'');score.style.setProperty('--digits',L.formatScore(p.score).length);
const left=button('−1','Odebrat 1 bod hráči '+p.name,null,'score-hit score-left');left.dataset.delta='-1';
const right=button('+1','Přidat 1 bod hráči '+p.name,null,'score-hit score-right');right.dataset.delta='1';
score.append(left,right,textNode('span',L.formatScore(p.score),'score-number'));
const controls=document.createElement('div');controls.className='card-controls';
for(const val of L.quickScores)controls.append(button((val>0?'+':'')+val,p.name+': '+(val>0?'+':'')+val+' bodů',()=>change(p.id,val)));
card.append(top,score,controls);
const isControl=e=>!!e.target.closest('.card-controls,.edit');
const gesture=L.createCardGesture(()=>{if(card.isConnected&&!dialog.open){try{navigator.vibrate?.(30)}catch{}custom(p.id)}});
card.addEventListener('pointerdown',e=>{if(e.button!==0||!e.isPrimary||isControl(e))return;gesture.down(e.pointerId,e.clientX,e.clientY)});
card.addEventListener('pointermove',e=>gesture.move(e.pointerId,e.clientX,e.clientY));
card.addEventListener('pointerup',e=>gesture.up(e.pointerId));
for(const type of ['pointercancel','lostpointercapture','pointerleave'])card.addEventListener(type,e=>gesture.cancel(e.pointerId));
card.addEventListener('contextmenu',e=>{if(!isControl(e))e.preventDefault()});
card.addEventListener('keydown',e=>{if(e.target.closest('.score-hit')&&(e.key===' '||e.key==='Enter'))gesture.reset()});
card.addEventListener('click',e=>{if(isControl(e)||!gesture.clickAllowed()||dialog.open)return;const target=e.target.closest('.score-hit');if(e.detail===0&&target){change(p.id,Number(target.dataset.delta));return}const rect=card.getBoundingClientRect();change(p.id,L.cardDelta(e.clientX,rect.left,rect.width))});
board.append(card)}
}
const ro=new ResizeObserver(()=>{if(activeTab==='score'){const r=board.getBoundingClientRect(),key=[Math.round(r.width),Math.round(r.height),focusMode].join('/');if(key!==layoutKey)render()}});ro.observe(board);
function change(id,value,mode='delta'){const p=state.players.find(p=>p.id===id);if(!p)return;try{const next=L.applyScore(p.score,value,mode);const ids=state.players.map(x=>x.id),roundBefore=L.cleanRound(state.roundProgress,ids),roundAfter=L.advanceRound(roundBefore,id,ids);if(next===p.score&&L.sameRound(roundBefore,roundAfter))return;state.roundProgress=roundAfter;state.history.push({id,before:p.score,after:next,at:Date.now(),roundBefore,roundAfter,round:roundBefore.carry===id&&ids.length>1?Math.max(1,roundBefore.number-1):roundBefore.number});state.history=state.history.slice(-10000);p.score=next;usage.event('score');save();render();const card=Array.from(board.children).find(el=>el.dataset.id===id);card?.classList.add('flash')}catch(e){toast(e.message)}}
function undo(){const entry=state.history.pop();if(!entry)return;const p=state.players.find(p=>p.id===entry.id);if(p)p.score=entry.before;if(entry.roundBefore&&L.sameRound(state.roundProgress,entry.roundAfter))state.roundProgress=L.cleanRound(entry.roundBefore,state.players.map(p=>p.id));save();render();if(activeTab==='history')renderHistory();toast('Poslední změna vrácena')}
function open(title,build,action,label='Uložit'){$('cancel').textContent='Zrušit';$('cancel').onclick=()=>dialog.close();dialog.classList.remove('add-players-dialog','custom-score-dialog');$('modalTitle').textContent=title;$('modalBody').replaceChildren();build($('modalBody'));$('confirm').textContent=label;onSubmit=action;dialog.showModal()}
form.onsubmit=e=>{e.preventDefault();if(dialog.classList.contains('custom-score-dialog'))return;try{onSubmit?.();dialog.close()}catch(err){toast(err.message)}};$('cancel').onclick=()=>dialog.close();$('customScoreClose').onclick=()=>dialog.close();
function field(parent,title,value,type='text'){const label=document.createElement('label');label.textContent=title;const inp=document.createElement('input');inp.type=type;inp.value=value;inp.required=true;if(type==='number'){inp.step='1';inp.inputMode='numeric';inp.min='-999999999';inp.max='999999999'}else inp.maxLength=60;label.append(inp);parent.append(label);return inp}
function para(parent,text){const p=document.createElement('p');p.textContent=text;parent.append(p)}
function custom(id){
 const p=state.players.find(p=>p.id===id);if(!p)return;
 let value,error;
 function apply(action){
  if(!dialog.open)return;
  try{
   const v=L.parseScore(value.value),amount=action==='set'?v:action==='add'?Math.abs(v):-Math.abs(v),mode=action==='set'?'set':'delta';
   L.applyScore(p.score,amount,mode);
   change(id,amount,mode);
   dialog.close();
  }catch(err){error.textContent=err.message;value.focus()}
 }
 open('Vlastní skóre · '+p.name,body=>{
  para(body,'Aktuální skóre: '+L.formatScore(p.score));
  value=field(body,'Body nebo nové skóre','');value.inputMode='decimal';value.maxLength=18;value.placeholder='Např. 2,5';value.autocomplete='off';
  error=textNode('p','','custom-score-error');error.setAttribute('role','alert');body.append(error);
  value.addEventListener('input',()=>{error.textContent=''});
  const row=document.createElement('div');row.className='custom-score-actions';
  row.append(button('＋ Přičíst','Přičíst body',()=>apply('add'),'primary'),button('− Odečíst','Odečíst body',()=>apply('subtract'),'secondary'),button('Nastavit na','Nastavit skóre na zadanou hodnotu',()=>apply('set'),'secondary custom-score-set'));
  body.append(row);
 },null);
 dialog.classList.add('custom-score-dialog');value.focus();
}
function removePlayer(id,fromManager=false){
const p=state.players.find(x=>x.id===id);if(!p)return;
const apply=()=>{state=L.removePlayers(state,[id]);save();render();if(fromManager)queueMicrotask(managePlayers)};
if(p.score!==0||state.history.some(e=>e.id===id)){dialog.close();open('Odebrat hráče?',b=>para(b,'Odstraní se '+p.name+' a jeho skóre. Jméno zůstane uložené.'),apply,'Odebrat')}else{dialog.close();apply();}
}
function clearPlayerLineup(){
if(!state.players.length)return;dialog.close();open('Odebrat všechny hráče?',b=>para(b,'Aktuální hráči, skóre a průběh partie se odstraní. Uložená jména zůstanou a nová partie začne od 1. kola.'),()=>{usage.event('newGame');state=L.removePlayers(state,state.players.map(p=>p.id));historyLimit=40;page=0;save();render();queueMicrotask(managePlayers)},'Odebrat vše');
}
function managePlayers(){
if(dialog.open)dialog.close();open('Hráči ('+state.players.length+')',b=>{
const add=button('＋ Přidat hráče','Přidat hráče',()=>{dialog.close();showAddPlayers()},'primary add-player-action');add.disabled=state.players.length>=12;b.append(add);
const list=document.createElement('div');list.className='player-management-list';
if(!state.players.length)para(list,'Žádní hráči. Přidej nová nebo uložená jména.');
for(const p of state.players){const row=document.createElement('div');row.className='manage-player-row';row.style.setProperty('--player-color',L.playerColors(p)[0]);const name=button(p.name,'Upravit '+p.name,()=>{dialog.close();editPlayer(p.id)},'manage-player-name');const score=textNode('span',L.formatScore(p.score),'manage-player-score');row.append(name,score,button('✕','Odebrat '+p.name,()=>removePlayer(p.id,true),'danger manage-player-remove'));list.append(row)}b.append(list);
if(state.players.length)b.append(button('Odebrat všechny hráče','Odebrat všechny hráče',clearPlayerLineup,'danger clear-player-action'));
b.append(button('Uložené sestavy','Otevřít uložené sestavy',()=>{dialog.close();newLineup(true)},'secondary clear-player-action'),button('Spravovat uložená jména','Spravovat uložená jména',()=>{dialog.close();manageNames()},'secondary clear-player-action'));
},()=>{},'Hotovo');
}
function editPlayer(id){
 const p=state.players.find(p=>p.id===id);if(!p)return;let name,selected=p.color,customColor=p.customColor??null;
 open('Upravit hráče',body=>{
  name=field(body,'Jméno',p.name);name.maxLength=40;
  const heading=textNode('h3','Barva hráče');body.append(heading);
  const swatches=document.createElement('div');swatches.className='color-swatches';swatches.setAttribute('role','group');swatches.setAttribute('aria-label','Barvy hráče');
  const label=document.createElement('label');label.className='custom-color-label';label.append(textNode('span','Vlastní barva'));const input=document.createElement('input');input.type='color';input.value=L.playerColors(p)[0];input.setAttribute('aria-label','Vlastní barva hráče');label.append(input);
  const preview=textNode('div',p.name+' · '+L.formatScore(p.score),'color-preview');
  function refresh(){const [bg,ink]=L.playerColors({color:selected,customColor});preview.style.background=bg;preview.style.color=ink;preview.textContent=(name.value.trim()||p.name)+' · '+L.formatScore(p.score);for(const [i,el] of [...swatches.children].entries())el.setAttribute('aria-pressed',String(customColor===null&&selected===i));input.value=bg}
  L.palette.forEach(([bg,ink],i)=>{const b=button('','Barva '+(i+1),()=>{selected=i;customColor=null;refresh()},'color-swatch');b.style.background=bg;b.style.color=ink;swatches.append(b)});
  input.addEventListener('input',()=>{customColor=input.value;refresh()});input.addEventListener('change',()=>{customColor=input.value;refresh()});name.addEventListener('input',refresh);
  body.append(swatches,label,preview);
  const row=document.createElement('div');row.className='rowBtns';row.append(button('Vlastní skóre','Vlastní skóre: '+p.name,()=>{dialog.close();custom(id)},'secondary'),button('Odebrat hráče','Odebrat '+p.name,()=>removePlayer(id),'danger'));body.append(row);refresh()
 },()=>{if(!name.value.trim())throw Error('Zadej jméno.');p.name=name.value.trim();p.color=selected;if(L.validColor(customColor))p.customColor=customColor;else delete p.customColor;rememberName(p.name);save();render()})
}
function rememberName(name){state.names=L.cleanNames([name,...state.names])}
function addPlayer(name){if(state.players.length>=12)return;const used=new Set(state.players.map(x=>x.color));let color=L.palette.findIndex((_,i)=>!used.has(i));state.players.push({id:globalThis.crypto.randomUUID?.()||String(Date.now())+Math.random(),name:name.trim(),score:0,color:Math.max(color,0)});rememberName(name)}
function newLineup(useCurrent=false){
const picked=new Map(),key=n=>n.toLocaleLowerCase('cs'),normalize=n=>n.trim().slice(0,40);
const candidates=new Map(L.cleanNames([...state.names,...state.players.map(p=>p.name)]).map(n=>[key(n),{name:n}]));
const originalCandidates=new Map(candidates),originalKeys=new Set(candidates.keys());let name,chips,count,error,groupSelect,groupName,groupPreview,updateGroup,deleteGroup,deleteArmed=false;
const currentColors=new Map(state.players.map(p=>[key(p.name),{name:p.name,color:p.color,customColor:p.customColor}]));
function refresh(){
 chips.replaceChildren();
 if(!candidates.size)para(chips,'Zatím žádná uložená jména.');
 for(const [id,item] of candidates){
  const selected=picked.has(id),label=item.name;
  const btn=button(label+(selected?' ×':''),selected?'Odebrat '+label+' ze sestavy':'Vybrat '+label,()=>{
   error.textContent='';
   if(picked.has(id)){picked.delete(id);if(!originalKeys.has(id))candidates.delete(id)}
   else if(picked.size<12)picked.set(id,{...(currentColors.get(id)||{}),...item,name:label});
   else{error.textContent='Maximálně 12 hráčů.';return}
   refresh();
  },'nameChip');
  btn.setAttribute('aria-pressed',String(selected));chips.append(btn)
 }
 count.textContent='Vybráno '+picked.size+' / 12 hráčů';
 groupPreview.textContent=picked.size?[...picked.values()].map(p=>p.name).join(' · '):'Vyber jména pro novou sestavu.';
}
function stageTyped(){
 const typed=normalize(name.value);if(!typed)return false;const id=key(typed);
 if(picked.has(id)){error.textContent='Toto jméno už je v sestavě.';name.value='';name.focus();return false}
 if(picked.size>=12){error.textContent='Maximálně 12 hráčů.';name.focus();return false}
 const item=candidates.get(id)||{name:typed};candidates.set(id,item);picked.set(id,{...(currentColors.get(id)||{}),...item,name:item.name});
 name.value='';error.textContent='';refresh();name.focus();return true
}
function loadPlayers(players){
 picked.clear();candidates.clear();for(const [id,p] of originalCandidates)candidates.set(id,p);
 for(const p of L.groupPlayers(players)){let id=key(p.name);candidates.set(id,{...p});picked.set(id,{...p})}
 name.value='';error.textContent='';refresh();
}
function controls(){const selected=L.cleanGroups(state.groups).find(g=>g.id===groupSelect.value);updateGroup.disabled=deleteGroup.disabled=!selected;deleteArmed=false;deleteGroup.textContent='Smazat sestavu';}
function options(selected=''){
 groupSelect.replaceChildren();const blank=textNode('option','Vyber uloženou sestavu…');blank.value='';groupSelect.append(blank);
 for(const g of L.cleanGroups(state.groups)){const opt=textNode('option',g.name+' · '+g.players.length);opt.value=g.id;groupSelect.append(opt)}
 groupSelect.value=selected;controls();
}
function draft(){const typed=normalize(name.value),id=key(typed),all=[...picked.values()];if(typed&&!picked.has(id)){if(all.length>=12)throw Error('Maximálně 12 hráčů.');all.push({...currentColors.get(id),...(candidates.get(id)||{name:typed})})}return L.groupPlayers(all)}
function storeGroup(update){
 try{const id=update?groupSelect.value:(globalThis.crypto?.randomUUID?.()||String(Date.now())+Math.random());if(!id)throw Error('Nejprve vyber uloženou sestavu.');const players=draft();const groups=L.saveGroup(state.groups,id,groupName.value,players);state.groups=groups;if(L.sameGroupPlayers(players,state.players))state.activeGroupId=id;save();render();loadPlayers(players);options(id);groupName.value=groups.find(g=>g.id===id).name;toast(update?'Sestava upravena':'Sestava uložena')}
 catch(e){error.textContent=e.message;groupName.focus()}
}
open('Nová sestava',b=>{
 para(b,'Vyber uloženou sestavu, nebo sestav vlastní. Skóre se vynuluje až po zahájení nové hry.');
 const groupLabel=document.createElement('label');groupLabel.textContent='Uložené sestavy';groupSelect=document.createElement('select');groupLabel.append(groupSelect);b.append(groupLabel);
 groupSelect.addEventListener('change',()=>{const group=L.cleanGroups(state.groups).find(g=>g.id===groupSelect.value);controls();groupName.value=group?.name||'';if(group)loadPlayers(group.players);else loadPlayers([])});
 b.append(button('Použít aktuální hráče','Použít hráče z rozehrané hry',()=>{groupSelect.value='';groupName.value='';controls();loadPlayers(state.players)},'secondary lineup-current'));
 count=textNode('p','','lineup-count');count.setAttribute('aria-live','polite');b.append(count);
 groupPreview=textNode('p','','lineup-preview');b.append(groupPreview);
 chips=document.createElement('div');chips.className='nameChips';b.append(chips);
 const row=document.createElement('div');row.className='lineup-add-row';
 name=field(row,'Nové jméno','');name.required=false;name.maxLength=40;name.autocomplete='off';name.placeholder='Jméno hráče';
 row.append(button('＋ Přidat','Přidat jméno do sestavy',stageTyped,'secondary'));b.append(row);
 error=textNode('p','','lineup-error');error.setAttribute('role','alert');b.append(error);
 name.addEventListener('input',()=>{error.textContent=''});
 name.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();stageTyped()}});
 const section=document.createElement('details');section.className='lineup-group-save';section.open=useCurrent;section.append(textNode('summary','Spravovat / uložit oblíbenou sestavu'));
 groupName=field(section,'Název sestavy','');groupName.required=false;groupName.placeholder='Např. Deskovky ve středu';groupName.autocomplete='off';
 groupName.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();storeGroup(false)}});
 const actions=document.createElement('div');actions.className='rowBtns';updateGroup=button('Uložit změny','Uložit změny vybrané sestavy',()=>storeGroup(true),'secondary');
 actions.append(button('＋ Uložit novou','Uložit novou sestavu',()=>storeGroup(false),'secondary'),updateGroup);section.append(actions);
 deleteGroup=button('Smazat sestavu','Smazat vybranou sestavu',()=>{if(!groupSelect.value)return;if(!deleteArmed){deleteArmed=true;deleteGroup.textContent='Potvrdit smazání';return}state.groups=L.cleanGroups(state.groups).filter(g=>g.id!==groupSelect.value);if(state.activeGroupId===groupSelect.value)state.activeGroupId=null;save();render();options();groupName.value='';toast('Sestava smazána')},'danger');section.append(deleteGroup);para(section,'Sestavy zůstávají pouze v tomto zařízení. Uložení ani smazání nemění rozehranou hru.');b.append(section);
 options();if(useCurrent)loadPlayers(state.players);else refresh();
},()=>{
 let distinct;try{distinct=draft();if(!distinct.length)throw Error('Vyber nebo napiš alespoň jedno jméno.')}catch(e){error.textContent=e.message;throw e}
 usage.event('newGame');state.activeGroupId=groupSelect.value||null;state.players=[];state.history=[];state.roundProgress=L.initial().roundProgress;for(const p of distinct){addPlayer(p.name);const created=state.players.at(-1);created.color=p.color;if(L.validColor(p.customColor))created.customColor=p.customColor}page=0;historyLimit=40;save();tab('score');toast('Nová partie připravena')
},'Začít novou hru')
}
function manageNames(){open('Uložená jména',b=>{para(b,'Odstranění jména z historie nemění hráče v aktuální partii.');const list=document.createElement('div');list.className='savedNames';function populate(){list.replaceChildren();if(!state.names.length)para(list,'Zatím žádná uložená jména.');for(const name of state.names){const row=document.createElement('div');row.className='savedNameRow';const label=document.createElement('span');label.textContent=name;row.append(label,button('Smazat','Smazat uložené jméno '+name,()=>{state.names=state.names.filter(x=>x!==name);save();populate()},'danger'));list.append(row)}}populate();b.append(list)},()=>{},'Hotovo')}
function showAddPlayers(){if(state.players.length>=12)return;let name;const selected=new Set();let chips;let index=1;while(state.players.some(p=>p.name==='Hráč '+index))index++;const defaultName='Hráč '+index;
function addSelected(){
const typed=name.value.trim();const all=[...selected];if(typed&&(typed!==defaultName||!all.length))all.push(typed);
const distinct=[...new Map(all.map(n=>[n.toLocaleLowerCase('cs'),n])).values()];if(!distinct.length)throw Error('Zadej nebo vyber jméno.');if(state.players.length+distinct.length>12)throw Error('Maximálně 12 hráčů.');
for(const n of distinct)addPlayer(n);page=999;save();render();toast('Přidáno '+distinct.length);
}
open('Přidat hráče',b=>{
name=field(b,'Nové jméno',defaultName);name.maxLength=40;
const heading=document.createElement('h3');heading.textContent='Naposledy použitá jména';b.append(heading);chips=document.createElement('div');chips.className='nameChips';b.append(chips);
const inGame=new Set(state.players.map(p=>p.name.toLocaleLowerCase('cs')));
const available=state.names.filter(n=>!inGame.has(n.toLocaleLowerCase('cs')));
if(!available.length)para(chips,'Uložená jména se tu objeví po pojmenování hráčů.');
for(const item of available){const btn=button(item,'Vybrat '+item,()=>{if(selected.has(item)){selected.delete(item);btn.setAttribute('aria-pressed','false')}else if(selected.size<12-state.players.length){selected.add(item);btn.setAttribute('aria-pressed','true')}else toast('Maximálně 12 hráčů')},'nameChip');btn.setAttribute('aria-pressed','false');chips.append(btn)}
b.append(button('Spravovat uložená jména','Spravovat uložená jména',()=>{dialog.close();manageNames()},'secondary'),button('Zrušit','Zrušit přidávání hráčů',()=>dialog.close(),'link add-cancel'));
},addSelected,'Přidat a uložit');dialog.classList.add('add-players-dialog');$('cancel').textContent='Přidat další';$('cancel').onclick=()=>{try{addSelected();dialog.close();if(state.players.length<12)showAddPlayers();else toast('Přidáno všech 12 hráčů')}catch(err){toast(err.message)}};name.required=false;name.select()}

$('add').onclick=managePlayers;
$('undo').onclick=undo;$('focusUndo').onclick=undo;$('historyUndo').onclick=undo;
function confirmReset(fromFocus=false){
 if(!state.players.length)return;
 open(fromFocus?'Nové počítání?':'Vynulovat skóre?',b=>{
  para(b,'Všichni hráči dostanou 0 bodů a začíná kolo 1. Jména a barvy zůstanou.');
  b.append(button('Nová nebo uložená sestava','Vybrat novou sestavu hráčů',()=>{dialog.close();newLineup()},'secondary clear-player-action new-count-lineup'));
 },()=>{usage.event('newGame');state.players.forEach(p=>p.score=0);state.history=[];state.roundProgress=L.initial().roundProgress;historyLimit=40;save();render();toast('Nová partie připravena')},'Vynulovat');
}
$('reset').onclick=()=>confirmReset();$('focusNewGamePortrait').onclick=$('focusNewGameSide').onclick=()=>{if(focusMode&&activeTab==='score')confirmReset(true)};
$('settings').onclick=()=>{let title,awakeOption,themeOption,usageOption;open('Nastavení hry',b=>{title=field(b,'Název hry',state.title);const appearance=document.createElement('label');appearance.textContent='Vzhled aplikace';themeOption=document.createElement('select');themeOption.id='themePreference';for(const [v,t] of [['system','Podle systému'],['light','Světlý'],['dark','Tmavý']]){const opt=document.createElement('option');opt.value=v;opt.textContent=t;themeOption.append(opt)}themeOption.value=themePreference;appearance.append(themeOption);b.append(appearance);const label=document.createElement('label');label.className='wakeSetting';awakeOption=document.createElement('input');awakeOption.type='checkbox';awakeOption.checked=keepAwake;const desc=document.createElement('span');desc.append(textNode('strong','Nezhasínat při skóre na celé obrazovce'),textNode('small',navigator.wakeLock?'Platí při bodování a zobrazení vývoje na celé obrazovce. Může zvýšit spotřebu baterie.':'Tento prohlížeč funkci nezhasínání nepodporuje.'));label.append(awakeOption,desc);b.append(label);const privacy=document.createElement('label');privacy.className='wakeSetting';usageOption=document.createElement('input');usageOption.type='checkbox';usageOption.checked=usageAllowed();usageOption.disabled=doNotTrack()||preference(ANALYTICS_KEY);const info=document.createElement('span');info.append(textNode('strong','Dobrovolné anonymní statistiky'),textNode('small','Jen souhrnné počty použití a čas, nikdy jména ani skóre.'));privacy.append(usageOption,info);b.append(privacy);b.append(button('Jak Counter funguje a přidání na plochu','Návod, instalace a soukromí',()=>{dialog.close();showWelcome()},'secondary'));para(b,'Jména, uložené sestavy, barvy, skóre a historie zůstávají v zařízení a nikam se neposílají.');const versionNote=textNode('p','Verze '+APP_VERSION,'version-note');b.append(versionNote);const line=document.createElement('div');line.className='rowBtns';line.append(button('Spravovat hráče','Spravovat aktuální hráče',()=>{dialog.close();managePlayers()},'secondary'));b.append(button('Nová nebo uložená sestava','Nová nebo uložená sestava',()=>{dialog.close();newLineup()},'primary'),line,button('Spravovat uložená jména','Spravovat uložená jména',()=>{dialog.close();manageNames()},'secondary'))},()=>{state.title=title.value.trim()||'Počítadlo skóre';themePreference=themeOption.value;try{localStorage.setItem('counter.theme',themePreference)}catch{}applyTheme();keepAwake=awakeOption.checked;try{localStorage.setItem('counter.keepAwake',keepAwake?'1':'0')}catch{};if(!doNotTrack()&&!preference(ANALYTICS_KEY))setPreference(USAGE_KEY,usageOption.checked);syncUsage();save();render();syncWake()})};
function svgNode(tag,attrs={},text=''){const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(text)el.textContent=text;return el}
function textNode(tag,text,cls=''){const el=document.createElement(tag);el.className=cls;el.textContent=text;return el}
function renderHistory(){
const count=state.history.length;$('historyCount').textContent=count+' '+(count===1?'změna':count>=2&&count<=4?'změny':'změn')+' skóre';$('historyUndo').disabled=$('undo').disabled=!count;
const graph=$('chart'),legend=$('chartLegend'),rank=$('ranking'),tl=$('timeline');graph.replaceChildren();legend.replaceChildren();rank.replaceChildren();tl.replaceChildren();
const series=L.buildSeries(state.players,state.history),shown=series.filter(p=>!mutedSeries.has(p.id));
const r=L.rangeFor(shown),W=460,H=240,left=53,right=15,top=15,bottom=29;const x=i=>left+(W-left-right)*i/Math.max(1,count),y=v=>top+(H-top-bottom)*(r.max-v)/(r.max-r.min);
const svg=svgNode('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'Graf vývoje skóre podle jednotlivých změn'});svg.append(svgNode('title',{},'Vývoj skóre aktuální partie'));
for(let i=r.min;i<=r.max+1e-10;i+=r.step){let yy=y(i);svg.append(svgNode('line',{x1:left,x2:W-right,y1:yy,y2:yy,stroke:i===0?'var(--chart-axis,#68758e)':'var(--chart-grid,#354056)','stroke-dasharray':i===0?'':'4 4'}),svgNode('text',{x:left-7,y:yy+4,'text-anchor':'end',fill:'var(--mute)','font-size':11},new Intl.NumberFormat('cs',{notation:Math.abs(i)>99999?'compact':'standard',maximumFractionDigits:6}).format(i)))}
const xticks=[0,Math.floor(count/2),count].filter((v,i,a)=>a.indexOf(v)===i);
for(const i of xticks){svg.append(svgNode('text',{x:x(i),y:H-8,'text-anchor':'middle',fill:'var(--mute)','font-size':12},String(i)))}
for(const p of shown){const color=L.playerColors(p)[0];const pts=p.points.map(([i,v])=>x(i).toFixed(2)+','+y(v).toFixed(2)).join(' ');if(p.customColor&&L.playerColors(p)[1]==='#ffffff')svg.append(svgNode('polyline',{points:pts,fill:'none',stroke:'#c2c8d4','stroke-width':5,'stroke-linecap':'round','stroke-linejoin':'round','vector-effect':'non-scaling-stroke'}));svg.append(svgNode('polyline',{points:pts,fill:'none',stroke:color,class:'series-line',style:'--series-color:'+color,'stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round','vector-effect':'non-scaling-stroke'}));svg.append(svgNode('circle',{cx:x(count),cy:y(p.score),r:4,fill:color,class:'series-dot',style:'--series-color:'+color,stroke:'var(--bg)','stroke-width':1}))}
graph.append(svg);
if(!count)graph.append(textNode('p','Po přidání bodů se tady ukáže průběh partie.','chartEmpty'));
for(const p of series){const btn=button(p.name+' '+L.formatScore(p.score),'Zobrazit nebo skrýt křivku '+p.name,()=>{if(mutedSeries.has(p.id))mutedSeries.delete(p.id);else mutedSeries.add(p.id);renderHistory()},'legendChip');btn.style.setProperty('--swatch',L.playerColors(p)[0]);btn.setAttribute('aria-pressed',String(!mutedSeries.has(p.id)));legend.append(btn)}
const sorted=[...state.players].sort((a,b)=>b.score-a.score);let lastScore=null,place=0;sorted.forEach((p,i)=>{if(i===0||p.score!==lastScore)place=i+1;lastScore=p.score;const row=document.createElement('div');row.className='rankRow';row.style.setProperty('--swatch',L.playerColors(p)[0]);row.append(textNode('span',String(place)+'.','rankNumber'),textNode('span',p.name,'rankName'),textNode('strong',L.formatScore(p.score),'rankScore'));rank.append(row)})
if(!count)tl.append(textNode('p','Zatím žádná změna skóre.'));
for(let i=count-1;i>=Math.max(0,count-historyLimit);i--){const h=state.history[i],p=state.players.find(v=>v.id===h.id);if(!p)continue;const row=document.createElement('div');row.className='timelineRow';row.style.setProperty('--swatch',L.playerColors(p)[0]);const data=document.createElement('div');data.append(textNode('strong',p.name),textNode('small','#'+(i+1)+(h.round?' · Kolo '+h.round:'')+(h.at?' · '+new Date(h.at).toLocaleTimeString('cs-CZ',{hour:'2-digit',minute:'2-digit'}):'')));const score=document.createElement('div');score.className='timelineScore';const delta=L.scoreDifference(h.after,h.before);score.append(textNode('strong',(delta>0?'+':'')+L.formatScore(delta),delta<0?'negative':'positive'),textNode('small',L.formatScore(h.before)+' → '+L.formatScore(h.after)));row.append(data,score);tl.append(row)}
$('moreHistory').hidden=count<=historyLimit;
}
$('moreHistory').onclick=()=>{historyLimit+=40;renderHistory()};
function tab(which){
activeTab=which;const scoring=which==='score',history=which==='history';$('scoreView').hidden=!scoring;$('historyView').hidden=!history;$('drawView').hidden=which!=='draw';for(const [id,key] of [['scoreTab','score'],['historyTab','history'],['drawTab','draw']])$(id).setAttribute('aria-current',which===key?'page':'false');if(focusMode)updateFocus();if(scoring){clearDraw();render()}else if(history){clearDraw();renderHistory()}else drawUpdate()
}
const wakeIndicator=$('wakeIndicator');
const wake=createWakeController(navigator.wakeLock,status=>{
const labels={off:'Nezhasínání vypnuto',active:'Obrazovka zůstává zapnutá',requesting:'Zapínám nezhasínání',unsupported:'Prohlížeč nezhasínání nepodporuje',denied:'Nezhasínání nebylo povoleno. Klepni pro další pokus.',released:'Nezhasínání bylo přerušeno. Klepni pro další pokus.'};
wakeIndicator.textContent=status==='active'?'☀':status==='requesting'?'…':'☾';wakeIndicator.dataset.status=status;
wakeIndicator.setAttribute('aria-label',labels[status]||labels.off);wakeIndicator.title=labels[status]||labels.off
});
function syncWake(){
const enabled=keepAwake&&focusMode&&activeTab!=='draw';
wakeIndicator.hidden=!enabled;
wake.setWanted(enabled&&document.visibilityState==='visible')
}
wakeIndicator.onclick=()=>{if(wake.active)toast('Obrazovka zůstává zapnutá');else{syncWake();toast('Zkouším zapnout nezhasínání')}}
// The visible iOS web-app window may be shorter than its layout viewport.
// Bound portrait focus to what can actually be seen, including its bottom bar.
function measureFocusViewport(){
 const viewport=window.visualViewport;
 const dimensions=L.focusViewport(window.innerHeight,viewport?.height,window.screen?.height,viewport?.scale);
 if(!dimensions)return;
 const root=document.documentElement;
 root.style.setProperty('--focus-visible-height',dimensions.height+'px');
 root.style.setProperty('--focus-native-gap',dimensions.nativeGap+'px');
}
window.addEventListener('resize',measureFocusViewport);
window.visualViewport?.addEventListener('resize',measureFocusViewport);
function updateFocus(){
 measureFocusViewport();
const installed=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;document.body.classList.toggle('installed-webapp',installed);
const scoring=activeTab==='score',history=activeTab==='history',drawing=activeTab==='draw';
document.body.classList.toggle('focus',focusMode);
document.body.classList.toggle('focus-draw',focusMode&&drawing);
document.body.classList.toggle('focus-history',focusMode&&history);
$('focusBar').hidden=!focusMode;$('focusTitle').textContent=scoring?L.scoreHeading(state).focus:history?'Vývoj skóre':'Rozlosování';$('focusVersion').textContent='v'+APP_VERSION;$('focusVersion').hidden=scoring;$('focusNewGamePortrait').hidden=$('focusNewGameSide').hidden=!scoring;$('focusPager').hidden=!scoring;$('focusRound').hidden=!scoring;$('focusUndo').hidden=!scoring;$('focusHistory').hidden=!scoring;$('focusBack').hidden=!history;$('focusResetDraw').hidden=!drawing;
syncWake();if(scoring)requestAnimationFrame(render)
}
let nativeFull=false;
async function enterFocus(which){
tab(which);focusMode=true;page=0;updateFocus();try{if(document.documentElement.requestFullscreen){await document.documentElement.requestFullscreen();nativeFull=true}}catch{}
}
async function leaveFocus(){
focusMode=false;nativeFull=false;updateFocus();if(document.fullscreenElement)try{await document.exitFullscreen()}catch{}
}
document.addEventListener('fullscreenchange',()=>{if(nativeFull&&!document.fullscreenElement){nativeFull=false;focusMode=false;updateFocus()}});
// Keep native fullscreen, the current game, pagination and wake lock intact.
$('focusHistory').onclick=()=>{if(focusMode&&activeTab==='score'){tab('history');document.querySelector('.historyScroll').scrollTop=0;$('focusBack').focus({preventScroll:true})}};
$('focusBack').onclick=()=>{if(focusMode&&activeTab==='history'){tab('score');$('focusHistory').focus({preventScroll:true})}};
$('focusScore').onclick=()=>enterFocus('score');$('focusDraw').onclick=()=>enterFocus('draw');$('leaveFocus').onclick=leaveFocus;$('focusResetDraw').onclick=()=>clearDraw();
$('scoreTab').onclick=()=>tab('score');$('historyTab').onclick=()=>tab('history');$('drawTab').onclick=()=>tab('draw');
const reports=navigator.maxTouchPoints;$('touchLimit').textContent=reports>0?'Prohlížeč hlásí '+reports+' současných dotyků. Pro více hráčů použij losování ze jmen.':'Vícedotyk vyžaduje dotykový displej.';
const area=$('drawArea'),markers=$('markers'),contacts=new Map();let result=null,raf=0,start=0;const WAIT=3000;
function clearDraw(){cancelAnimationFrame(raf);raf=0;start=0;contacts.clear();result=null;drawUpdate()}
function markerPosition(e){const r=area.getBoundingClientRect();return{x:Math.max(0,Math.min(r.width,e.clientX-r.left)),y:Math.max(0,Math.min(r.height,e.clientY-r.top))}}
function drawUpdate(){let active=result?result.fingers:[...contacts.entries()];$('drawPrompt').style.display=active.length?'none':'';$('drawCount').textContent=active.length+' '+(active.length===1?'prst':active.length>=2&&active.length<=4?'prsty':'prstů');markers.replaceChildren();for(const [id,p] of active){const el=document.createElement('div');el.className='finger'+(result?(id===result.winner?' winner':' loser'):'');el.style.left=p.x+'px';el.style.top=p.y+'px';el.style.setProperty('--finger',L.playerColors(p)[0]);el.textContent=result&&id===result.winner?'✓':p.label;markers.append(el)}$('drawStatus').textContent=result?'Vybráno! Můžete zvednout prsty.':active.length===1?'Přidejte další prst':active.length>=2?'Držte prsty na displeji…':'';if(!result&&active.length<2)$('progress').firstElementChild.style.width='0%'}
function begin(){cancelAnimationFrame(raf);raf=0;start=0;$('progress').firstElementChild.style.width='0%';if(contacts.size<2||result)return;start=performance.now();raf=requestAnimationFrame(tick)}
function tick(now){if(result||contacts.size<2)return;const elapsed=now-start;$('progress').firstElementChild.style.width=Math.min(100,elapsed/WAIT*100)+'%';if(elapsed>=WAIT){const fingers=[...contacts.entries()].map(([id,p])=>[id,{...p}]);result={fingers,winner:fingers[L.randomIndex(fingers.length)][0]};usage.event('draw');drawUpdate();try{navigator.vibrate?.(100)}catch{};return}raf=requestAnimationFrame(tick)}
area.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'&&e.pointerType!=='pen')return;e.preventDefault();if(result||contacts.has(e.pointerId))return;const used=new Set([...contacts.values()].map(x=>x.color));let color=L.palette.findIndex((_,i)=>!used.has(i));if(color<0)return;try{area.setPointerCapture(e.pointerId)}catch{}contacts.set(e.pointerId,{...markerPosition(e),color,label:color+1});drawUpdate();begin()},{passive:false});
area.addEventListener('pointermove',e=>{if(result||!contacts.has(e.pointerId))return;e.preventDefault();Object.assign(contacts.get(e.pointerId),markerPosition(e));drawUpdate()},{passive:false});
function release(e){if(!contacts.has(e.pointerId))return;contacts.delete(e.pointerId);if(!result){drawUpdate();begin()}}
for(const type of ['pointerup','pointercancel','lostpointercapture'])area.addEventListener(type,release);
area.addEventListener('contextmenu',e=>e.preventDefault());
$('clearDraw').onclick=clearDraw;$('namesDraw').onclick=()=>{if(!state.players.length)return;const p=state.players[L.randomIndex(state.players.length)];usage.event('draw');open('Vyhrává '+p.name+'!',b=>para(b,'Náhodně vybrán z '+state.players.length+' hráčů.'),()=>{},'Hotovo')};
window.addEventListener('resize',()=>{if(!result&&contacts.size)clearDraw()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&!result)clearDraw();syncWake()});window.addEventListener('pagehide',()=>wake.setWanted(false));render();

// Welcome is shown once per browser, without changing an existing game.
const WELCOME_KEY='counter.welcomeSeen',ANALYTICS_KEY='counter.analyticsOptOut',USAGE_KEY='counter.usageOptIn';
const welcome=$('welcome'),analyticsOptOut=$('analyticsOptOut'),usageOptIn=$('usageOptIn');
function preference(key){try{return localStorage.getItem(key)==='1'}catch{return false}}
function setPreference(key,value){try{localStorage.setItem(key,value?'1':'0')}catch{}}
function doNotTrack(){return navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||navigator.doNotTrack==='yes'||window.doNotTrack==='1'}
function usageAllowed(){return location.hostname==='skore.lubarek.cz'&&!doNotTrack()&&!preference(ANALYTICS_KEY)&&preference(USAGE_KEY)}
const usage=CounterUsage.create({visible:()=>!document.hidden,allowed:usageAllowed,initialGame:state.history.length>0,send:payload=>{
 const body=JSON.stringify(payload);
 // No credentials, persistent IDs, player information or referrer are sent.
 fetch('https://counter-usage.rek-lubomir.workers.dev/usage',{method:'POST',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'text/plain'},body,keepalive:true}).catch(()=>{});
}});
function syncUsage(){if(usageAllowed())usage.start();else usage.stop()}
setInterval(()=>usage.flush(),30000);
document.addEventListener('visibilitychange',()=>usage.flush());
window.addEventListener('pagehide',()=>usage.flush());
let analyticsLoaded=false;
function startAnalytics(){
 if(analyticsLoaded||location.hostname!=='skore.lubarek.cz'||doNotTrack()||analyticsOptOut.checked)return;
 analyticsLoaded=true;
 const beacon=document.createElement('script');
 beacon.type='module';beacon.src='https://static.cloudflareinsights.com/beacon.min.js';
 beacon.setAttribute('data-cf-beacon',JSON.stringify({token:'f5d6a4e6cd3544829f66072c2b1d316f'}));
 document.body.append(beacon);
}
function showWelcome(){
 analyticsOptOut.checked=preference(ANALYTICS_KEY)||doNotTrack();
 analyticsOptOut.disabled=doNotTrack();usageOptIn.checked=preference(USAGE_KEY)&&!analyticsOptOut.checked;usageOptIn.disabled=analyticsOptOut.checked;
 $('installedNotice').hidden=!(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true);
 if(!welcome.open){welcome.showModal();$('welcomeTitle').focus({preventScroll:true})}
}
analyticsOptOut.addEventListener('change',()=>{usageOptIn.disabled=analyticsOptOut.checked;if(analyticsOptOut.checked)usageOptIn.checked=false});
welcome.addEventListener('close',()=>{
 const wasOptedOut=preference(ANALYTICS_KEY);setPreference(WELCOME_KEY,true);
 if(!doNotTrack()){setPreference(ANALYTICS_KEY,analyticsOptOut.checked);setPreference(USAGE_KEY,usageOptIn.checked&&!analyticsOptOut.checked)}syncUsage();
 if(analyticsLoaded&&!wasOptedOut&&analyticsOptOut.checked)toast('Měření vypnuto pro příští otevření.');
 else startAnalytics();
});
if(!preference(WELCOME_KEY))showWelcome();else{analyticsOptOut.checked=preference(ANALYTICS_KEY)||doNotTrack();startAnalytics();syncUsage()}
