/* ===== MODIFICADOR: Conflito de Invocáveis ===== */
{const pas=t=>[t];
/* id:[elixir,vida,dano,habilidade ativa nova] (null = mantém) */
const T={natsuki:[4,800,50],yuri:[2,800,50],minis:[3,600],mini:[4,150],alien:[2,350,80],freddy:[4,850,90,'ci_scare'],
lilly:[3,650,80,'ci_thorn'],trunk:[4,900,70,'ci_ants'],bear:[4,600,95,'ci_cheese'],gaster:[5,null,90,'blaster'],morcego:[1],panpa:[4,650,65,'ci_cover'],
falsity:[3,500],curiosity:[3,500],lovity:[3,500],cruelty:[3,500],lordverity:[5,800],alucsans:[5,null,null,'blaster'],alucund:[5,null,null,'ci_spear']};
const ativa=(n,c,e,d,fn,all)=>({n,c,e,d,cd:1,t:all?'none':'enemy',fn});
const dano=(n,c,e,v)=>ativa(n,c,e,'Causa '+v+' de dano a um inimigo em qualquer lugar da arena.',(u,t)=>{hit(u,t,v);pop(t,e)});
Object.assign(AB,{ci_thorn:dano('Espinho Mortal',2,'🌹',120),ci_ants:dano('Fúria das Formigas',2,'🐜',80),ci_cheese:dano('Queijo Explosivo',2,'🧀',100),
ci_cover:dano('Tiro de Cobertura',2,'🔫',100),ci_spear:dano('Lança',3,'🔱',150),
ci_scare:ativa('Jumpscare',3,'😱','Causa 50 de dano a todos os inimigos.',u=>{sfxAll('scare');G.units.filter(x=>x.side!==u.side).forEach(t=>{if(!G.over&&G.units.includes(t))hit(u,t,50)})},1)});
const orig={},TROCA={petalas:'ci_petalas',seiva:'ci_seiva'};
window.aplicar_ci=aplicar;
function aplicar(on){for(const id in T){const o=orig[id]||(orig[id]=CARDS[id]);if(!o)continue;if(!on){CARDS[id]=o;continue}
 if(CARDS[id]!==o)continue;const[c,hp,atk,ab]=T[id],n=Object.assign({},o,{cost:c});if(hp)n.hp=hp;if(atk)n.atk=atk;
 if(ab){n.abs=(o.abs||[]).concat(ab);n.pas=pas('⚡ '+AB[ab].n+' agora é habilidade ativa.')}
 n.abs=(n.abs||[]).map(k=>TROCA[k]||k);
 if(id==='lilly')delete n.thorn;if(id==='trunk')delete n.ants;if(id==='panpa')delete n.cover;if(id==='bear'){delete n.dmgS;n.pas=n.pas.concat('👹 Ao morrer, vira Atrocity.')}
 CARDS[id]=n}
 const a=orig.atrocity||(orig.atrocity=CARDS.atrocity);CARDS.atrocity=on?Object.assign({},a,{hp:650}):a}
const em=()=>!!(G&&G.conflito);

/* passivas automáticas que viraram ativas */
const ft=freddyTurn;freddyTurn=function(s){if(!em())return ft.apply(this,arguments)};
const gt=gasterTick;gasterTick=function(u){if(!em())return gt.apply(this,arguments)};
const st=startTurn;startTurn=function(s){const l=em()?G.units.filter(u=>(u.card==='alucsans'||u.card==='alucund')&&!u.cage):[];l.forEach(u=>u.cage=1);try{return st.apply(this,arguments)}finally{l.forEach(u=>delete u.cage)}};

/* uso único (só a Mini Monika repete; morcego: até 3) */
const it=isTroop;isTroop=function(id){return em()&&T[id]?id!=='mini':it.apply(this,arguments)};
const sm=summon;summon=function(s,id){const g=G,antes=g.units.slice(),r=sm.apply(this,arguments);
 if(!em()||NET.role==='guest')return r;const u=g.units.find(x=>!antes.includes(x)&&x.card===id);if(!u)return r;
 if(id==='morcego'){u.clone=1;g.bats=g.bats||{p:0,e:0};if(++g.bats[s]<3)delete g.used[s].morcego}
 if(id==='mini'){const v=g.units.filter(x=>x.side!==s&&x.side!=='n'&&!x.sov).sort((a,b)=>b.hp-a.hp)[0];if(v){u.vitima=v;g.units=g.units.filter(x=>x!==v);log('Mini Monika substituiu '+C(v).name)}}
 render();return r};
const dd=die;die=function(t){const g=G,tinha=em()&&t&&g.units.includes(t),r=dd.apply(this,arguments);
 if(tinha&&!g.units.includes(t)){if(t.card==='bear'){const a=spawn(t.side,'atrocity');if(a){a.x=t.x;a.y=t.y;log('Bear virou Atrocity!')}}
  if(t.vitima){g.units.push(t.vitima);log(C(t.vitima).name+' voltou ao campo');t.vitima=null}}return r};

/* tela de escolha */
function escolher(){return new Promise(ok=>{aplicar(true);const sel=[],o=document.createElement('div');
 o.style.cssText='position:fixed;inset:0;z-index:99999;background:#0b0b14;color:#fff;overflow:auto;padding:12px;text-align:center';
 o.innerHTML='<h3>Conflito de Invocáveis: escolha 8</h3><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:6px"></div><div style="position:sticky;bottom:0;background:#0b0b14;padding:8px"><button class="mb ok" disabled>Começar (0/8)</button> <button class="mb no">Cancelar</button></div>';
 const grade=o.children[1],b=o.querySelector('.ok'),fim=v=>{o.remove();aplicar(false);ok(v)};
 for(const id in T){const c=CARDS[id];if(!c)continue;const k=document.createElement('button');k.className='mb';k.style.cssText='margin:0;width:100%;min-width:0';
  k.innerHTML='<img src="'+(c.card||c.img)+'" style="width:100%;height:80px;object-fit:contain" alt=""><br><b>'+c.name+'</b><br><small>💧'+c.cost+' ❤️'+c.hp+' ⚔️'+c.atk+'</small>';
  k.onclick=e=>{e.stopPropagation();const i=sel.indexOf(id);if(i>=0)sel.splice(i,1);else if(sel.length<8)sel.push(id);else return;k.style.outline=sel.includes(id)?'3px solid gold':'';b.textContent='Começar ('+sel.length+'/8)';b.disabled=sel.length!==8};grade.append(k)}
 b.onclick=e=>{e.stopPropagation();fim(sel)};o.querySelector('.no').onclick=e=>{e.stopPropagation();fim(null)};document.body.append(o)})}

/* Estratégia Tripla: 1 entre 3 invocáveis, 8 vezes, depois Soberano e pet */
function uma(titulo,ids,info){return new Promise(ok=>{const o=document.createElement('div');
 o.style.cssText='position:fixed;inset:0;z-index:99999;background:#0b0b14;color:#fff;overflow:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px';
 o.innerHTML='<h3>'+titulo+'</h3><div style="display:flex;gap:8px;justify-content:center;width:100%"></div><button class="mb">Cancelar</button>';
 for(const id of shuf(ids).slice(0,3)){const b=document.createElement('button');b.className='mb';b.style.cssText='flex:1;max-width:200px;min-width:0;margin:0';b.innerHTML=info(id);b.onclick=e=>{e.stopPropagation();o.remove();ok(id)};o.children[1].append(b)}
 o.lastChild.onclick=e=>{e.stopPropagation();o.remove();ok(null)};document.body.append(o)})}
const carta=id=>{const c=CARDS[id];return'<img src="'+(c.card||c.img)+'" style="width:100%;max-height:200px;object-fit:contain" alt=""><br><b>'+c.name+'</b><br><small>❤️'+c.hp+' ⚔️'+c.atk+(c.sov?'':' · '+c.cost+'💧')+'</small>'};
async function montar(tripla){if(!tripla){const d=await escolher();return d&&{cards:d,sov:selDeck().sov}}
 const cards=[];aplicar(true);try{
  for(let i=1;i<=8;i++){const id=await uma('Invocável '+i+' de 8',Object.keys(T).filter(x=>!cards.includes(x)),carta);if(!id)return null;cards.push(id);aplicar(true)}
  const sov=await uma('Escolha o Soberano',ALLS.filter(s=>!locked('sov',s)),carta);if(!sov)return null;
  const pet=await uma('Escolha o pet',Object.keys(PETS).filter(hasPet),id=>'<b>'+PETS[id].n+'</b><br><small>'+PETS[id].d+'</small>');
  return pet?{cards,sov,pet}:null}finally{aplicar(false)}}
function comPet(pet,f){if(!pet)return f();const antes=ST.get('uc_eq',null);ST.set('uc_eq',Object.assign({},antes||{},{pet}));try{return f()}finally{ST.set('uc_eq',antes||{})}}
/* impede o sorteio de tropas normais por baixo deste modo */
function semTripla(f){const t=window.MODS&&MODS.tripla;if(t)MODS.tripla=false;try{return f()}finally{if(t)MODS.tripla=true}}

/* contra bot e início da partida */
let forcar=false,ocupado=false,meu=null;
const ini=init;init=function(dk,sv,edk,esv,eqs){const a=arguments,online=forcar||(eqs&&G&&G.conflito&&NET.role);
 const quer=window.MODS&&MODS.conf&&!eqs&&MODO!=='sobrev'&&!(chamandoBoss||(!dk&&BOSS));
 if(!online&&!quer){aplicar(false);return ini.apply(this,a)}
 const comecar=(d,bot,sov)=>{const antes=LASTDK;aplicar(true);semTripla(()=>ini(d,sov||sv||LASTSV,bot,esv,eqs));LASTDK=antes;G.conflito=true;render()};
 if(online)return comecar(dk,edk);
 if(ocupado)return;ocupado=true;BOSS=null;
 montar(MODS.tripla).then(d=>{ocupado=false;if(!d)return showMenu();document.querySelector('#menu').style.display='none';comPet(d.pet,()=>comecar(d.cards,shuf(Object.keys(T)).slice(0,8),d.sov))})};
const rd=render;render=function(){aplicar(em());return rd.apply(this,arguments)};

/* online */
const cr=createRoom;createRoom=function(n){if(n)return cr(n);meu=null;if(!(window.MODS&&MODS.conf)||MODO==='sobrev')return cr();
 const tripla=MODS.tripla;montar(tripla).then(d=>{if(!d)return;meu=Object.assign(d,{tripla});const sd=selDeck;selDeck=()=>({cards:d.cards,sov:d.sov});try{semTripla(()=>cr())}finally{selDeck=sd}})};
const hi=hostInit;hostInit=function(){forcar=!!meu;try{return comPet(meu&&meu.pet,()=>hi())}finally{forcar=false}};
const om=onMsg;onMsg=function(c,m){
 if(m&&NET.role==='host'&&m.t==='hello'&&meu&&!m.draft&&!NET.started){clearTimeout(NET.to);c.send({t:'draft',conf:1,tripla:meu.tripla});return}
 if(m&&NET.role==='guest'&&m.t==='draft'&&m.conf){if(ocupado)return;ocupado=true;montar(m.tripla).then(d=>{ocupado=false;if(!d){leaveNet(true);return showMenu()}
  const{cards,sov}=d;NET.dk={cards,sov};c.send({t:'hello',draft:1,rep:repOn(),pet:d.pet||myPet(),v:PV,tok:NET.tok,cards,sov,eq:loadout()})});return}
 return om.apply(this,arguments)};}

/* ajustes: nada depende de um personagem específico */
{const em=()=>!!(G&&G.conflito);
Object.assign(AB,{
ci_petalas:{n:'Pétalas Revigorantes',c:2,cd:1,t:'ally',e:'🌺',d:'Recupera 200 de vida de qualquer aliado.',fn:(u,t)=>healX(t,200)},
ci_seiva:{n:'Seiva Poderosa',c:2,cd:1,t:'ally',e:'🌿',d:'+5% de dano para qualquer aliado, acumulativo, enquanto Trunk estiver vivo.',fn:(u,t)=>{t.dmgB=(t.dmgB||0)+.5;(u.seivas=u.seivas||[]).push(t.id);pop(t,'🌿 +5%')}}});
const st=startTurn;startTurn=function(s){const r=st.apply(this,arguments);
 if(em()&&!G.over&&!G.units.some(x=>x.side===s&&x.card==='ozzy')){
  for(const b of G.units.filter(x=>x.side===s&&x.card==='morcego')){if(G.over||!G.units.includes(b)||stunned(b)||has(b,'nullp'))continue;
   const es=G.units.filter(x=>x.side!==s&&x.side!=='n'),tr=es.filter(x=>!x.sov&&x.card!=='lbsans'),t=tr.length?alvoFraco(tr):es.find(x=>x.sov);
   if(t){proj(b,t,'🦇');hit(b,t,100)}}render()}
 return r};
const dd=die;die=function(t){const g=G,vivo=em()&&t&&g.units.includes(t),r=dd.apply(this,arguments);
 if(vivo&&!g.units.includes(t)&&t.seivas){for(const id of t.seivas){const a=g.units.find(x=>x.id===id);if(a)a.dmgB-=.5}t.seivas=null}return r};
/* ao voltar ao menu, as cartas voltam ao normal */
const menu=showMenu;showMenu=function(){aplicar_ci(false);return menu.apply(this,arguments)};}
