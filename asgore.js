/* ===== SOBERANO: Asgore + Greater Dog ===== */
{const HUMANOS=['sayori','sayori2','dave','william','henry','senpaiT','elliet','ellry'],hum=id=>HUMANOS.includes(id);let autor=null;
SPR.asgore='asgore.png';SPR.gdog='gdog.png';CARDIMG.asgore='asgore-card.jpg';
CARDS.asgore={name:'Asgore',sov:1,img:SPR.asgore,imgSL:'asgore-soulless.png',card:CARDIMG.asgore,hp:2500,atk:70,cost:0,emoji:'👑',uni:'Undertale',soulbound:1,abs:['ag_tri','ag_chamas','ag_dog','ag_cha','ag_almas'],
pas:['💔 Soulbound: só sai do Soulless com o Chá Calmante.','🤍 Absorção das Almas: cada tropa ou invocável finalizado vira 1 alma. Uma alma impede o Soulless.','⚖️ Fardo das Almas: finalizar um humano cura 100 e dá +8% de dano permanente.','🔥 Desafio do Rei: no seu turno, 25% de chance de desafiar um inimigo a desviar das chamas (50 de dano por acerto).','👑 Rei dos Monstros: +25 de vida máxima por tropa não humana no deck e -5% de dano por aliado não humano vivo.']};
CARDS.gdog={name:'Greater Dog',img:SPR.gdog,imgSL:'gdog-soulless.png',card:SPR.gdog,hp:900,atk:0,cost:0,emoji:'🐶',uni:'Undertale',soulbound:1,abs:['ag_prot'],
pas:['🔱 Lança Canina: 25% de chance por turno de causar 120 a um inimigo aleatório.','👑 Proteção à Alma do Rei: a cada turno, 80 de dano em todos os inimigos com Demolidor de Almas.','🐾 Alma de Monstro: conta como não humano.','💔 Soulbound.']};
ALLS.push('asgore');
INTRO.asgore='asgore-intro.jpg';VICT.asgore='asgore-vitoria.jpg';DEFEAT.asgore='asgore-derrota.jpg';
Object.assign(FXI,{agOr:'🟠',agAz:'🔵'});

const mult=u=>(1+.08*(u.fardo||0))*(u.cha>0?.5:1);
const vivo=u=>G.units.includes(u);
const dano=(u,t,v)=>{if(!G.over&&vivo(t))hit(u,t,Math.round(v*mult(u)))};
Object.assign(AB,{
ag_tri:{n:'Tridente Real',c:3,t:'enemy',e:'🔱',d:'1/3 cada: 150 de dano; 100 + Marca Laranja (250 se não usar ativa no próximo turno); ou 100 + Marca Azul (250 se usar ativa). As marcas duram até o fim do próximo turno do alvo.',fn:(u,t)=>{const r=Math.floor(Math.random()*3);G.miss=null;sfxAll('tridente');proj(u,t,'tri:'+['vermelho','laranja','azul'][r]);dano(u,t,r?100:150);if(!r||!vivo(t)||G.miss===t)return;const k=r===1?'agOr':'agAz';fxAdd(t,k,9999,Math.round(250*mult(u)));Object.assign(t.fx.find(f=>f.k===k),{ag:u.id,de:u.side});pop(t,r===1?'🟠':'🔵')}},
ag_chamas:{n:'Chamas do Rei',c:4,t:'none',fire:1,e:'🔥',d:'50 de fogo em todos os inimigos e veneno de 20 por 2 turnos.',fn:u=>{for(const t of G.units.filter(x=>x.side!==u.side&&x.side!=='n')){if(G.over||!vivo(t))continue;G.miss=null;proj(u,t,'fogo');dano(u,t,50);if(vivo(t)&&G.miss!==t){fxAdd(t,'poison',2,Math.round(20*mult(u)));t.fx.find(f=>f.k==='poison').ag=u.id}}}},
ag_dog:{n:'Chamado da Majestade',c:4,t:'self',place:1,e:'🐶',d:'Invoca o Greater Dog (900 de vida).',ok:u=>!G.units.some(x=>x.side===u.side&&x.card==='gdog'),fn:(u,t,x)=>{const s=spawn(u.side,'gdog');if(s)placeAt(s,u.side,x)}},
ag_cha:{n:'Chá Calmante',c:2,t:'none',e:'🍵',d:'Cura 100, remove Soulless e reduz em 50% o dano das habilidades do Asgore por 3 turnos.',fn:u=>{u.fx=u.fx.filter(f=>f.k!=='soulless');healX(u,100);u.cha=3}},
ag_almas:{n:'Bênção das Almas',c:3,t:'none',e:'🤍',d:'Consome todas as almas e cura 50 por alma.',fn:u=>{if(u.souls)healX(u,50*u.souls);u.souls=0}},
ag_prot:{n:'Proteção Real',c:1,t:'ally',e:'🛡️',d:'Escolha até 2 aliados diferentes (a segunda escolha é grátis). O Greater Dog absorve 33% do dano deles.',fn:(u,t)=>{const l=protegidos(u);if(t===u||l.includes(t.id)||l.length>=2)return;if(l.length===1)G.el[u.side]++;l.push(t.id);u.prot=l;pop(t,'🛡️')}}});

/* Soulless: uma alma impede; só o chá remove */
const fa=fxAdd;fxAdd=function(u,k){if(k==='soulless'&&u.card==='asgore'&&u.souls>0){u.souls--;log('🤍 Uma alma protegeu Asgore do Soulless');return}return fa.apply(this,arguments)};
const he=heal;heal=function(t){const s=t.card==='asgore'&&t.fx.find(f=>f.k==='soulless');const r=he.apply(this,arguments);if(s&&!t.fx.includes(s))t.fx.push(s);return r};
const cu=canUse;canUse=function(u,k){if(k!=='ag_cha')return cu(u,k);const f=u.fx;u.fx=f.filter(x=>x.k!=='soulless');try{return cu(u,k)}finally{u.fx=f}};

/* redução de dano e Proteção Real: tudo (inclusive veneno) passa por raw */
const rw=raw;raw=function(t,a){
 if(t.card==='asgore'){const n=G.units.filter(x=>x!==t&&x.side===t.side&&!x.sov&&!hum(x.card)).length;a=Math.round(a*Math.max(0,1-.05*n))}
 const dog=G.units.find(d=>d.card==='gdog'&&d!==t&&d.side===t.side&&(d.prot||[]).includes(t.id)&&!has(d,'nullp'));
 if(dog){const p=Math.round(a*.33);a-=p;rw(dog,p)}
 const v=G.dot!=null&&t.fx.find(f=>f.k==='poison'&&f.ag),antes=autor;if(v)autor=v.ag;try{return rw.call(this,t,a)}finally{autor=antes}};
const ht=hit;hit=function(u,t,a){const antes=autor;autor=u&&u.id;try{return ht.apply(this,arguments)}finally{autor=antes}};
const dd=die;die=function(t){const g=G,id=t&&t.card,ok=t&&g.units.includes(t),r=dd.apply(this,arguments);
 if(ok&&!t.sov&&!g.units.includes(t)){const a=g.units.find(x=>x.id===autor&&x.card==='asgore'&&x.side!==t.side);
  if(a){a.souls=(a.souls||0)+1;log('🤍 Asgore absorveu uma alma ('+a.souls+')');if(hum(id)){a.fardo=(a.fardo||0)+1;healX(a,100)}}}return r};

/* marcas */
const ua=useAb;useAb=function(u,k,t,x){if(NET.role==='guest')return ua.apply(this,arguments);
 const az=u.fx.find(f=>f.k==='agAz'),or=u.fx.find(f=>f.k==='agOr'),r=ua.apply(this,arguments);if(or)or.usou=1;
 if(az&&vivo(u)){u.fx=u.fx.filter(f=>f!==az);pop(u,'🔵 Se mexeu!');cobrar(u,az)}render();return r};
function cobrar(t,f){const antes=autor;autor=f.ag;log('Marca do Rei: '+f.v+' de dano em '+C(t).name);try{raw(t,f.v)}finally{autor=antes}}
const st=startTurn;startTurn=function(s){
 if(!G.over)for(const t of G.units.slice()){for(const f of(t.fx||[]).filter(f=>(f.k==='agOr'||f.k==='agAz')&&f.de===s)){if(!vivo(t))break;t.fx=t.fx.filter(x=>x!==f);if(f.k==='agOr'&&!f.usou){pop(t,'🟠 Ficou parado!');cobrar(t,f)}}}
 const r=st.apply(this,arguments);
 for(const a of G.units.filter(x=>x.card==='asgore'&&x.side===s))if(a.cha>0)a.cha--;
 for(const d of G.units.filter(x=>x.card==='gdog'&&x.side===s)){if(G.over||!vivo(d)||stunned(d)||has(d,'nullp'))continue;
  const es=()=>G.units.filter(x=>x.side!==s&&x.side!=='n'&&!x.cage);
  for(const t of es().filter(x=>(x.abs||[]).some(k=>AB[k]&&AB[k].soulbreaker)))if(!G.over&&vivo(t)){proj(d,t,'🔱');hit(d,t,80)}
  const l=es();if(!G.over&&l.length&&Math.random()<.25){const t=pick(l);proj(d,t,'🔱');hit(d,t,120)}}
 render();return r};

/* vida extra pelo deck e contador visual */
const ini=init;init=function(){const antes=G,r=ini.apply(this,arguments);if(G&&G!==antes)bonus();return r};
function bonus(){for(const a of G.units.filter(x=>x.card==='asgore'&&!x.bonus)){const n=((G.deck&&G.deck[a.side])||[]).filter(id=>CARDS[id]&&!CARDS[id].sov&&!hum(id)).length;a.bonus=1;a.max+=25*n;a.hp+=25*n}render()}
const rd=render;render=function(){if(G){if(NET.role!=='guest')for(const a of G.units)if(a.card==='asgore'){const k='agA'+(a.souls||0);if(!a.fx.some(f=>f.k===k))a.fx=a.fx.filter(f=>!/^agA\d/.test(f.k)).concat({k,t:9999})}
 for(const u of G.units)for(const f of u.fx||[]){const m=/^agA(\d+)$/.exec(f.k);if(m)FXI[f.k]='🤍'+m[1]}}return rd.apply(this,arguments)};}

/* visual e sons: tridente voando, preso no alvo marcado, e morte igual à do Sans */
{const s0=sfx;sfx=function(n){if(n!=='tridente')return s0(n);if(SFX.isOn())new Audio('asgore-tridente.mp3').play().catch(()=>{})};
let tri=false;const sa=sfxAll;sfxAll=function(n){if(!(tri&&n==='cast'))return sa(n)};
const ua=useAb;useAb=function(u,k){tri=k==='ag_tri';try{return ua.apply(this,arguments)}finally{tri=false}};
const ANG={},CHEGA={};const q=i=>document.querySelector('#arena [data-id="'+i+'"]:not(.ring):not(.agtri)');
/* ponta do tridente = topo da imagem; gira em torno da ponta, sem esticar */
function lanca(cor,g){const i=document.createElement('img');i.src='tridente-'+cor+'.png';i.className='agtri';
 for(const[p,v]of[['width','auto'],['height','170px'],['max-width','none'],['margin','0']])i.style.setProperty(p,v,'important');
 i.style.pointerEvents='none';i.style.transformOrigin='50% 0';i.style.transform='translateX(-50%) rotate('+g+'deg)';return i}

const pj=proj;proj=function(a,b,em){if(a.card==='asgore'&&em==='🔱')return;if(!String(em).startsWith('tri:'))return pj.apply(this,arguments);
 if(NET.role==='host')NET.fxq.push(['proj',a.id,b.id,em]);
 const ea=q(a.id),eb=q(b.id);if(!ea||!eb)return;const A=ea.getBoundingClientRect(),B=eb.getBoundingClientRect(),cor=em.slice(4),
 x0=A.left+A.width/2,y0=A.top+A.height/2,x1=B.left+B.width/2,y1=B.top+B.height*.45,g=Math.atan2(y1-y0,x1-x0)*180/Math.PI+90;
 ANG[b.id+cor]=g;CHEGA[b.id+cor]=Date.now()+450;const i=lanca(cor,g);i.className='agvoo';
 i.style.position='fixed';i.style.zIndex=9999;i.style.left=x0+'px';i.style.top=y0+'px';i.style.transition='left .45s ease-in,top .45s ease-in,opacity .3s';document.body.append(i);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{i.style.left=x1+'px';i.style.top=y1+'px'}));
 if(cor==='vermelho'){setTimeout(()=>i.style.opacity=0,900);setTimeout(()=>i.remove(),1250)}else setTimeout(()=>{i.remove();render()},470)};
const ki=allyDied;allyDied=function(u){if(!u.counted&&u.card==='asgore')sfxAll('utmorte');return ki.apply(this,arguments)};
const rd=render;render=function(){const r=rd.apply(this,arguments);document.querySelectorAll('.agtri').forEach(e=>e.remove());
 for(const u of (G&&G.units)||[])for(const[k,cor,padrao]of[['agOr','laranja',160],['agAz','azul',200]]){if(!(u.fx||[]).some(f=>f.k===k)||Date.now()<(CHEGA[u.id+cor]||0))continue;
  const e=q(u.id);if(!e)continue;const i=lanca(cor,(ANG[u.id+cor]??padrao)+(k==='agOr'?-16:16));i.style.position='absolute';i.style.left='50%';i.style.top='45%';i.style.zIndex=5;e.append(i)}
 return r};}
/* tamanho dos sprites */
{const c=document.createElement('style');c.textContent=`
.u img[src="asgore.png"],.u img[src="asgore-soulless.png"]{width:190px!important;max-width:none;margin:0 -25px -8px}
.u img[src="gdog.png"],.u img[src="gdog-soulless.png"]{width:165px!important;max-width:none;margin:0 -34px -6px}`;document.head.append(c)}

/* ===== Passiva: Desafio do Rei (desviar das chamas com o coração) ===== */
{const IMG=new Image();IMG.src='fogo-asgore.png';let seq=0,espera=null;
function desafio(fim){const o=document.createElement('div');
 o.style.cssText='position:fixed;inset:0;z-index:100000;background:#000e;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;touch-action:none;user-select:none';
 o.innerHTML='<h3>👑 Desafio do Rei</h3><canvas width="300" height="300" style="border:4px solid #fff;background:#000;width:min(88vw,340px)"></canvas><div>Arraste o dedo (ou use as setas) para desviar!</div><div></div>';
 sfx('btstart');document.body.append(o);const c=o.children[1],g=c.getContext('2d'),txt=o.children[3],k={};
 let x=150,y=150,h=0,inv=0,t=-1.2,prox=0,ant=null,px=null;const bolas=[];
 const move=(dx,dy)=>{x=Math.max(8,Math.min(292,x+dx));y=Math.max(8,Math.min(292,y+dy))};
 o.onpointerdown=e=>{px=[e.clientX,e.clientY]};o.onpointerup=o.onpointercancel=()=>px=null;
 o.onpointermove=e=>{if(!px)return;const f=300/c.clientWidth*1.2;move((e.clientX-px[0])*f,(e.clientY-px[1])*f);px=[e.clientX,e.clientY]};
 const kd=e=>{if(e.key.startsWith('Arrow')){k[e.key]=e.type==='keydown';e.preventDefault()}};addEventListener('keydown',kd);addEventListener('keyup',kd);
 function quadro(agora){const d=ant===null?0:Math.min(.05,(agora-ant)/1000);ant=agora;t+=d;inv-=d;
  move(((k.ArrowRight?1:0)-(k.ArrowLeft?1:0))*170*d,((k.ArrowDown?1:0)-(k.ArrowUp?1:0))*170*d);
  if(t>0&&t<8&&(prox-=d)<=0){prox=.2;const l=Math.floor(Math.random()*4),p=Math.random()*300,bx=l<2?p:l===2?-20:320,by=l<2?(l?320:-20):p,
   r=Math.atan2(y-by,x-bx)+(Math.random()-.5)*.6,v=90+Math.random()*60;bolas.push({x:bx,y:by,vx:Math.cos(r)*v,vy:Math.sin(r)*v})}
  g.clearRect(0,0,300,300);
  for(const b of bolas){b.x+=b.vx*d;b.y+=b.vy*d;g.drawImage(IMG,b.x-14,b.y-18,28,34);if(!b.fora&&inv<=0&&Math.hypot(b.x-x,b.y+3-y)<15){b.fora=1;h++;inv=.6;sfx('dmg')}}
  if(inv<=0||Math.floor(inv*12)%2){g.fillStyle='#f00';g.beginPath();g.moveTo(x,y+8);g.bezierCurveTo(x-16,y-3,x-6,y-13,x,y-4);g.bezierCurveTo(x+6,y-13,x+16,y-3,x,y+8);g.fill()}
  txt.textContent=t<0?'Prepare-se...':'Acertos: '+h+' · '+Math.max(0,Math.ceil(9-t))+'s';
  if(t<9)return requestAnimationFrame(quadro);removeEventListener('keydown',kd);removeEventListener('keyup',kd);o.remove();fim(h)}
 requestAnimationFrame(quadro)}
function lancar(a){const es=G.units.filter(x=>x.side!==a.side&&x.side!=='n'&&!x.cage);if(!es.length)return;
 const t=pick(es),game=G,n=++seq,remoto=NET.role==='host'&&t.side==='e';let feito=false,timer;G.rap={rei:n};log('👑 Desafio do Rei: '+C(t).name+' foi desafiado!');
 const fim=h=>{if(feito||G!==game)return;feito=true;clearTimeout(timer);espera=null;G.rap=null;h=Math.max(0,Math.min(30,h|0));log('Desafio do Rei: '+h+' acerto(s)');
  for(let i=0;i<h&&!G.over&&G.units.includes(t);i++)hit(a,t,50);render();if(remoto)pushSoon()};
 if(remoto){espera=(m,h)=>{if(m===n)fim(h)};NET.fxq.push(['rei',n]);pushSoon();timer=setTimeout(()=>fim(8),40000)}
 else if(t.side==='p'||NET.role)desafio(fim);else timer=setTimeout(()=>fim(Math.floor(Math.random()*7)),900)}
window.desafioDoRei=lancar;
const st=startTurn;startTurn=function(s){const r=st.apply(this,arguments);
 const a=G.units.find(x=>x.card==='asgore'&&x.side===s);if(a&&!G.over&&!G.rap&&!stunned(a)&&!has(a,'nullp')&&Math.random()<.25)lancar(a);return r};
const pf=playFx;playFx=function(f){if(f[0]==='rei')return desafio(h=>NET.send({t:'rei',n:f[1],h}));return pf.apply(this,arguments)};
const om=onMsg;onMsg=function(c,m){if(m&&m.t==='rei'){if(c===NET.conn&&NET.role==='host'&&espera)espera(m.n,m.h);return}return om.apply(this,arguments)};}

/* Chamas do Rei: bola de fogo voando até cada inimigo, e som da Green Soul no Desafio */
{const pj=proj;proj=function(a,b,em){if(em!=='fogo')return pj.apply(this,arguments);
 if(NET.role==='host')NET.fxq.push(['proj',a.id,b.id,em]);
 const q=i=>document.querySelector('#arena [data-id="'+i+'"]:not(.ring):not(.agtri)'),ea=q(a.id),eb=q(b.id);if(!ea||!eb)return;
 const A=ea.getBoundingClientRect(),B=eb.getBoundingClientRect(),i=document.createElement('img');i.src='fogo-chamas.png';
 i.style.cssText='position:fixed;height:64px;z-index:9999;pointer-events:none;transform:translate(-50%,-50%);transition:left .6s ease-in,top .6s ease-in,opacity .25s';
 const pos=R=>{i.style.left=R.left+R.width/2+'px';i.style.top=R.top+R.height/2+'px'};pos(A);document.body.append(i);
 requestAnimationFrame(()=>requestAnimationFrame(()=>pos(B)));setTimeout(()=>i.style.opacity=0,800);setTimeout(()=>i.remove(),1100)};}

/* Proteção Real: só 2 aliados, sem repetir; só libera vaga se um protegido morrer */
function protegidos(d){return(d.prot||[]).filter(id=>G.units.some(x=>x.id===id))}
{const lg=legal;legal=function(u,m,t){if(m==='ag_prot'){const l=protegidos(u);if(t===u||t.side!==u.side||l.length>=2||l.includes(t.id))return false}return lg.apply(this,arguments)};
const cu=canUse;canUse=function(u,k){return !(k==='ag_prot'&&protegidos(u).length>=2)&&cu.apply(this,arguments)};}

/* Greater Dog também pode vir pela Ajuda Inesperada */
SUMMONABLES.push({id:'gdog'});AB.ajuda.d=AB.ajuda.d.replace(/um dos \d+ personagens/,'um dos '+SUMMONABLES.length+' personagens');
