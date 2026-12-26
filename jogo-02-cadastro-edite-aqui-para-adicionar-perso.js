
/* ===== CADASTRO: edite aqui para adicionar personagens, habilidades e Soberanos ===== */
const $=s=>document.querySelector(s),sleep=ms=>new Promise(r=>{const f=()=>window.ACHBUSY?setTimeout(f,150):r();setTimeout(f,ms)}),R=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
// t: alvo ('enemy','enemyU' só unidades,'ally','self','none'); c: custo; cd: recarga em turnos; prov: valores provisórios; ok: condição extra
const AB={
 atk:{},
 blaster:{n:'Gaster Blaster',c:3,t:'enemy',fn:(u,t)=>{hit(u,t,180);pop(t,'🔷')}},
 blaster2:{n:'Blaster+',c:2,t:'enemy',fn:(u,t)=>{hit(u,t,LB_BLASTER);pop(t,'🔷')}},
 bones:{n:'Ossos',c:1,t:'enemy',fn:(u,t)=>{hit(u,t,100);fxAdd(t,'poison',3,40);pop(t,'🦴')}},
 bones2:{n:'Ossos+',c:1,t:'enemy',prov:1,fn:(u,t)=>{hit(u,t,140);fxAdd(t,'poison',3,60);pop(t,'🦴')}},
 ketchup:{n:'Ketchup',c:2,t:'self',cd:3,prov:1,fn:u=>{fxAdd(u,'ketchup',1);const d=u.fx.find(f=>f.k==='dodge');if(d)d.v++;else fxAdd(u,'dodge',999,1);pop(u,'🍅 +1 esquiva')}},
 blue:{n:'Blue Soul',c:3,t:'enemyU',prov:1,fn:(u,t)=>{fxAdd(t,'stun',1);pop(t,'💙')}},
 
 manip:{n:'Manipulação',c:3,t:'enemyU',ok:(u,t)=>!t.manipUsed,fn:(u,t)=>{t.manipUsed=1;t.o={atk:t.atk,max:t.max};t.atk=Math.round(t.atk*(1-R(.1,.25)*(G.bp||1)));t.max=Math.round(t.max*(1-R(.1,.25)*(G.bp||1)));t.hp=Math.min(t.hp,t.max);fxAdd(t,'manip',2);pop(t,'📉')}},
 bug:{n:'Bug',c:4,t:'enemyU',fn:(u,t)=>{t.tf={card:t.card,side:t.side,hp:t.hp,max:t.max,atk:t.atk,abs:t.abs,fx:t.fx,cd:t.cd};const m=CARDS.mini;t.card='mini';t.side=u.side;t.hp=t.max=m.hp;t.atk=0;t.abs=[];t.fx=[];t.cd={};t.acted=true;t.fresh=false;pop(t,'🐞')}},
 arq:{n:'Arquivo Corrompido',c:2,t:'none',prov:1,fn:(u,t,x)=>{const o=u.side==='p'?'e':'p',pool=G.deck[o].filter(id=>!G.units.some(x=>x.card===id&&x.side===o));if(!pool.length)return;const id=pick(pool),c=spawn(u.side,id,{timed:2});placeAt(c,u.side,x);log('Arquivo Corrompido copiou '+C(c).name);pop(c,'💾')}},
 ego:{n:'Garota Egocêntrica',c:0,t:'none',ok:u=>u.hp<150&&!u.egoUsed,fn:u=>egoMonika(u)},
 heal:{n:'Curar',c:2,t:'ally',fn:(u,t)=>heal(t,150)},
 fire:{n:'Bola de Fogo',c:3,t:'enemy',fire:1,fn:(u,t)=>{hit(u,t,120);pop(t,'🔥')}},
 buff:{n:'Grito',c:2,t:'self',fn:u=>{fxAdd(u,'atkup',2,30);u.atk+=30;pop(u,'⬆️')}}
};
const AEM={blaster:'🔷',blaster2:'🔷',bones:'🦴',bones2:'🦴',blue:'💙',manip:'📉',bug:'🐞',fire:'🔥',heal:'💚',arq:'💾',ketchup:'🍅',buff:'⬆️',ego:'💔'};for(const k in AEM)AB[k].e=AEM[k];
const AD={blaster:'Dano 180 em um alvo.',blaster2:'Dano 260 em um alvo (exatamente o mesmo dano do Gaster Blaster passivo de Gaster).',bones:'Dano 100 + veneno de 40 por turno durante 3 turnos.',bones2:'Dano 140 + veneno de 60 por turno durante 3 turnos (valores prov.).',ketchup:'Não cura: o Sans permanece vivo por mais um turno e ganha +1 carga de esquiva. Recarga de 3 turnos (prov.).',blue:'O alvo não ataca nem usa habilidades por 1 turno (prov.).',manip:'Reduz ATK e vida máxima do alvo em 10% a 25% por 2 turnos. Uma vez por carta, sem acumular.',bug:'Remove o alvo do campo até a Mini Monika ser eliminada e põe uma Mini Monika que cura 40 dos aliados. O alvo volta com a vida que tinha.',arq:'Copia por 2 turnos uma carta aleatória do deck inimigo (interpretação prov.).',ego:'Com Monika abaixo de 150 HP: elimina todos os aliados, recupera metade da vida atual somada deles (máx. 2.500), muda de sprite, filtro na arena, libera Jumpscare e impede novas invocações próprias. Uma vez por partida.',heal:'Cura 150 de vida de um aliado.',fire:'Dano 120 em um alvo.',buff:'+30 de ATK por 2 turnos.'};for(const k in AD)AB[k].d=AD[k];
Object.assign(AB,{
 cura:{n:'Cura Literária',c:2,t:'ally',e:'📖',d:'Cura 120 HP de um aliado.',fn:(u,t)=>heal(t,120)},
 energia:{n:'Energia Contagiante',c:2,t:'ally',e:'✨',d:'Escolha UM aliado: +15% na potência das passivas e ativas dele por 3 turnos. Pode ser usada de novo no mesmo aliado: renova a duração, sem acumular.',fn:(u,t)=>{fxAdd(t,'energy',3);pop(t,'✨ +15%')}},
 chibi:{n:'Chibi Mini Sayori',c:3,t:'none',prov:1,e:'🌸',d:'Invoca uma Chibi Mini Sayori (180 HP, não ataca, cura 40 HP dos aliados por turno). Só uma por vez. Custo provisório.',ok:u=>!G.units.some(x=>x.side===u.side&&x.card==='minis'),fn:(u,t,x)=>{placeAt(spawn(u.side,'minis'),u.side,x)}},
 glitch:{n:'Glitch',c:4,t:'enemy',e:'🌀',d:'60 de dano imediato e mais 40 por turno durante 3 turnos.',fn:(u,t)=>{hit(u,t,60);fxAdd(t,'poison',3,40);pop(t,'🌀')}},
 capital:{n:'Qual a capital da França?',c:2,t:'enemy',e:'❓',d:'Paralisa um inimigo por 1 turno.',fn:(u,t)=>{fxAdd(t,'stun',1);pop(t,'❓')}},
 ajudaV:{n:'Ajuda amigável',c:4,t:'ally',e:'🤝',d:'Recupera 250 HP de um aliado.',fn:(u,t)=>heal(t,250)},
 sabe:{n:'Eu sei de tudo',c:5,t:'enemy',e:'👁️',d:'Anula a passiva de um inimigo ou Soberano por 2 turnos.',fn:(u,t)=>{fxAdd(t,'nullp',2);pop(t,'🚫')}},
 soco:{n:'Soco amedrontador',c:4,t:'enemy',e:'👊',d:'Causa 250 de dano a um inimigo.',fn:(u,t)=>{hit(u,t,250);pop(t,'👊')}}});
AB.manipS=Object.assign({},AB.manip,{c:5});
const SUMD=' Só pode haver uma no campo aliado; se morrer, pode ser invocada de novo. Disponível para Monika (fases 1 e 2) e Sayori (somente na fase 2). Custo provisório.';
Object.assign(AB,{
 natsukiChr:{n:'natsuki.chr',c:3,t:'none',prov:1,e:'🧁',d:'Invoca Natsuki (250 HP).'+SUMD,ok:u=>!onField(u.side,'natsuki'),fn:(u,t,x)=>{const f=spawn(u.side,'natsuki');if(!f)return;placeAt(f,u.side,x);f.fresh=false;if(u.skin==='neo')f.skin='neo';log('natsuki.chr: Natsuki foi invocada');pop(f,'🧁');sfxAll('summon')}},
 yuriChr:{n:'yuri.chr',c:3,t:'none',prov:1,e:'📖',d:'Invoca Yuri (250 HP).'+SUMD,ok:u=>!onField(u.side,'yuri'),fn:(u,t,x)=>{const f=spawn(u.side,'yuri');if(!f)return;placeAt(f,u.side,x);f.fresh=false;if(u.skin==='neo')f.skin='neo';log('yuri.chr: Yuri foi invocada');pop(f,'📖');sfxAll('summon')}},
 cupcakes:{n:'Cupcakes',c:3,t:'none',e:'🧁',d:'Recupera 150 HP de todas as tropas aliadas e do Soberano aliado (nunca acima da vida máxima de cada um).',fn:u=>{G.units.filter(x=>x.side===u.side&&!x.tf).forEach(x=>healX(x,150))}},
 markov:{n:'Portrait of Markov',c:2,t:'none',e:'🖼️',d:'Reduz em 15% o dano causado por todas as tropas inimigas durante o próximo round. Não afeta o Soberano adversário. O efeito expira sozinho ao fim desse round.',fn:u=>{const o=u.side==='p'?'e':'p';G.mk[o]=2;log('Portrait of Markov: tropas inimigas causam -15% de dano no próximo round');G.units.filter(x=>x.side===o&&!x.sov).forEach(x=>pop(x,'🖼️ -15%'))}}
});
Object.assign(AB,{
 solo:{n:'Solo Megamortal',c:3,t:'enemy',e:'🎸',d:'Dano 100 (200 se Vic Rattlehead estiver vivo no campo) e silencia o alvo por 1 turno (não pode usar habilidades; ainda ataca).',fn:(u,t)=>{hit(u,t,alive(u,'vic')?200:100);if(G.miss!==t&&G.units.includes(t)){fxAdd(t,'silence',2);pop(t,'🔇')}}},
 hangar:{n:'Hangar 18',c:3,t:'none',e:'👽',d:'Invoca um Alienígena (100 HP) com a habilidade Susto Extraterrestre.',fn:u=>{const a=spawn(u.side,'alien');log('Hangar 18: um Alien apareceu');pop(a,'👽');sfxAll('summon')}},
 susto:{n:'Susto Extraterrestre',c:0,t:'enemy',cd:1,soulbreaker:1,e:'👽',d:'Dano 80 em um alvo inimigo (1 vez por turno). Atributo Demolidor de Almas.',fn:(u,t)=>{hit(u,t,80);pop(t,'👽')}},
 paiD:{n:'Pai e Mascote',c:1,t:'none',e:'💖',ok:u=>alive(u,'vic'),d:'Recupera 150 HP de Vic Rattlehead (precisa estar vivo).',fn:u=>{const v=G.units.find(x=>x.side===u.side&&x.card==='vic');if(v)healX(v,150)}},
 symphony:{n:'Symphony of Destruction',c:3,t:'none',e:'🎶',d:'Dano 80 a TODAS as tropas inimigas e ao Soberano inimigo. Não atinge nenhum aliado. Exclusiva de Dave.',fn:u=>{G.units.filter(x=>x.side!==u.side&&!x.tf&&own(x)!==u.side).forEach(t=>{if(G.over||!G.units.includes(t)||t.side===u.side||own(t)===u.side)return;proj(u,t,'🎶');hit(u,t,80)})}},
 tornado:{n:'Tornado of Souls',c:5,t:'enemy',e:'🌪️',soulbreaker:1,d:'Dano 150 (300 se Dave Mustaine estiver vivo no campo).',fn:(u,t)=>{hit(u,t,alive(u,'dave')?300:150);pop(t,'🌪️')}},
 paiV:{n:'Pai e Mascote',c:1,t:'none',e:'💖',ok:u=>alive(u,'dave'),d:'Recupera 150 HP de Dave Mustaine (precisa estar vivo).',fn:u=>{const d=G.units.find(x=>x.side===u.side&&x.card==='dave');if(d)healX(d,150)}},
 peace:{n:'Peace Sells',c:3,t:'none',e:'🛡️',d:'Dave e Vic ganham, cada um, um escudo próprio: o próximo ataque inimigo que receberem causa 25% a menos de dano. Vale também contra ataques em área. Exclusiva de Vic.',fn:u=>{G.units.filter(x=>x.side===u.side&&(x.card==='vic'||x.card==='dave')).forEach(x=>{fxAdd(x,'shield',99,25);pop(x,'🛡️ Escudo')})}},
 crazy:{n:'Crazy Train',c:3,t:'enemy',e:'🚂',d:'Dano 150 e paralisa o alvo por 1 rodada.',fn:(u,t)=>{hit(u,t,150);if(G.miss!==t&&G.units.includes(t)){fxAdd(t,'stun',2);pop(t,'🚂')}}},
 sopa:{n:'Sopa de Morcego',c:2,t:'none',e:'🍲',ok:u=>G.units.some(x=>x.side===u.side&&x.card==='morcego'),d:'Todos os seus morcegos desaparecem e Ozzy recupera 80 HP por morcego consumido (3 morcegos = 240 HP).',fn:u=>{const b=G.units.filter(x=>x.side===u.side&&x.card==='morcego');b.forEach(x=>kill(x));if(b.length){log('Sopa de Morcego consumiu '+b.length+' morcego(s)');healX(u,80*b.length)}}},
 metalstorm:{n:'Metalstorm',c:5,t:'none',e:'🤘',d:'Dano 80 a todas as tropas inimigas e ao Soberano adversário, +100 para cada aliado Rock/Metal em campo (Ozzy não se conta). Todos recebem o mesmo dano.',fn:u=>{const n=G.units.filter(x=>x.side===u.side&&!x.sov&&!x.tf&&C(x).gen==='rm').length,d=80+100*n;G.units.filter(x=>x.side!==u.side).forEach(t=>{if(G.over||!G.units.includes(t))return;proj(u,t,'🤘');hit(u,t,d)})}},
 soulsucker:{n:'Soul Sucker',c:2,t:'enemyU',e:'👻',soulbreaker:1,d:'Dano 80 a uma tropa inimiga.',fn:(u,t)=>{hit(u,t,80);pop(t,'👻')}},
 jumpscare:{n:'Jumpscare',c:4,t:'none',e:'😱',ok:u=>!!u.ph2,d:'Habilidade ATIVA (4💧), liberada só depois da transformação de Garota Egocêntrica. Dano 150 a todas as tropas inimigas e ao Soberano inimigo (não atinge aliados). Sem limite de usos.',fn:u=>{G.units.filter(x=>x.side!==u.side).forEach(t=>{if(G.over||!G.units.includes(t))return;proj(u,t,'😱');hit(u,t,150)})}},
 giveLife:{n:'Give Life',c:3,t:'none',e:'🎁',ok:u=>freddyN(u.side)<FREDDY_MAX,d:'Invoca Freddy Fazbear (400 HP) no campo (com o buff Nightmarionne: Nightmare Freddy, 500 HP). Máximo de 3 Freddys no campo aliado, somando todas as versões.',fn:(u,t,x)=>{const f=spawn(u.side,'freddy');if(!f)return;placeAt(f,u.side,x);f.fresh=false;if(u.skin==='nm'&&u.card==='puppet'){f.skin='nm';f.hp=f.max=500}log('Give Life: '+(f.skin==='nm'?'Nightmare Freddy':'Freddy Fazbear')+' foi invocado');pop(f,'🎁');sfxAll('summon')}},
 gift:{n:'My Gift to You',c:2,t:'ally',e:'💝',ok:(u,t)=>!t.sov,d:'Cura 150 HP de uma tropa aliada.',fn:(u,t)=>healX(t,150)},
 happiest:{n:'Happiest Day',c:5,t:'none',e:'🎂',d:'Cura 100 HP de todas as tropas aliadas.',fn:u=>{G.units.filter(x=>x.side===u.side&&!x.sov).forEach(x=>healX(x,100))}},
 notyet:{n:'Ainda Não!',c:4,t:'ally',e:'🕊️',ok:(u,t)=>!t.sov&&!t.nyUsed,d:'Uma tropa aliada fica imortal por 1 rodada (não pode ser eliminada). Só pode ser usada uma vez na mesma tropa durante a partida.',fn:(u,t)=>{t.nyUsed=1;fxAdd(t,'immortal',1);pop(t,'🕊️ Imortal')}},
 followMe:{n:'Follow Me',c:2,t:'enemy',e:'🎯',d:'Marca um inimigo: o próximo ataque que ele receber de qualquer aliado causa +15% de dano.',fn:(u,t)=>{fxAdd(t,'fmark',99);pop(t,'🎯 Marcado')}},
 joinUs:{n:'Join Us for a Bite',c:3,t:'enemyU',e:'🍽️',ok:(u,t)=>t.hp<100&&!t.tf&&!t.boss&&t.card!=='sans'&&t.card!=='lbsans'&&freddyN(u.side)<FREDDY_MAX,d:'Transforma uma tropa inimiga com menos de 100 HP em um Animatronic aliado (Freddy Fazbear). Sans é completamente imune. Máximo de 3 Freddys no campo aliado.',fn:(u,t)=>{if(!G.units.includes(t)||t.card==='sans'||t.card==='lbsans'||freddyN(u.side)>=FREDDY_MAX)return;const f0=spawn(u.side,'freddy');if(!f0)return;kill(t);const f=f0;f.fresh=false;log('Join Us for a Bite: um inimigo virou Freddy Fazbear');pop(f,'🍽️');sfxAll('summon')}},
 phantom:{n:'Phantom Agony',c:3,t:'enemy',e:'👻',prov:1,soulbreaker:1,d:'Dano 90. Atributo Demolidor de Almas. ⚠ Custo ainda a definir (3 provisório).',fn:(u,t)=>{hit(u,t,90);pop(t,'👻')}},
 burn:{n:'Burn It Down',c:4,t:'none',e:'🔥',fire:1,d:'Dano 150 a todas as tropas inimigas e ao Soberano inimigo. Atributo Fogo: 10 de dano contínuo por rodada durante 3 rodadas. Exclusiva de Scraptrap.',fn:u=>{G.units.filter(x=>x.side!==u.side).forEach(t=>{if(G.over||!G.units.includes(t))return;proj(u,t,'🔥');G.miss=null;hit(u,t,150);if(G.miss!==t&&G.units.includes(t))fxAdd(t,'burn',3,10)})}}
});
// sov:true = Soberano. uni 'DDLC' sofre/ganha Poder da Amizade. img: URL de sprite pixel art opcional.
Object.assign(AB,{
 spindash:{n:'Spin Dash',c:2,t:'enemy',e:'💨',d:'Causa 50 de dano em um alvo. A cada uso na partida, o dano-base aumenta em 20 (acumulativo): 50, 70, 90, 110... Super Sonic multiplica o dano acumulado atual por 1,5.',fn:(u,t)=>{const n=u.sd||0,dmg=Math.round((50+20*n)*(u.card==='supersonic'?1.5:1));u.sd=n+1;if(!G.units.includes(t))return;proj(u,t,'💨');log('Spin Dash #'+(n+1)+': '+dmg+' de dano');hit(u,t,dmg)}},
 chilidog:{n:'Chili Dog',c:2,t:'self',e:'🌭',d:'Sonic recupera 100 HP da própria vida (150 como Super Sonic), sem passar da vida máxima.',fn:u=>{healX(u,u.card==='supersonic'?150:100);log('Chili Dog! Sonic se recuperou')}},
 invenc:{n:'Invencibilidade',c:3,t:'self',e:'🌟',d:'Sonic fica completamente imune a dano por 1 turno (a duração não aumenta como Super Sonic).',fn:u=>{fxAdd(u,'invinc',1);log('Invencibilidade: Sonic não sofre dano por 1 turno');pop(u,'🌟 Invencível')}},
 tentaculos:{n:'Tentáculos do Pesadelo',c:6,t:'none',e:'🕷️',d:'Exclusiva da Nightmarionne: causa 180 de dano, individualmente, a TODAS as tropas inimigas em campo e também 180 ao Soberano inimigo. Não atinge aliados.',fn:u=>{const tg=G.units.filter(x=>x.side!==u.side&&!x.tf);log('🕷️ Tentáculos do Pesadelo!');tg.forEach(t=>{if(G.units.includes(t)){proj(u,t,'🕷️');hit(u,t,180)}})}}
});
Object.assign(AB,{
 reino:{n:'Reino dos Cogumelos',c:4,t:'enemy',e:'🍄',d:'Escolhe uma carta inimiga (Tropa, Soberano ou Invocável). A batalha vai para o Vale dos Cogumelos: a arena fica roxa e todas as outras cartas somem temporariamente (Lilly acompanha Cordelius; Trunk nunca entra). Dura no máximo 2 turnos de cada jogador (4 turnos) e termina na hora se Cordelius ou o alvo morrer. Todas as cartas voltam exatamente como estavam.',ok:(u,t)=>!G.realm&&!t.tf,fn:(u,t)=>startRealm(u,t)},
 venenoF:{n:'Veneno Fúngico',c:3,t:'enemy',e:'☠️',d:'Causa 120 de dano imediato a um inimigo e aplica veneno de 20 de dano por round durante 3 rounds (total potencial: 180). O veneno continua mesmo depois que o Reino terminar.',fn:(u,t)=>{if(!G.units.includes(t))return;const m=G.rmul||1;hit(u,t,120);if(G.units.includes(t)){fxAdd(t,'poison',3,Math.round(20*m));log('Veneno Fúngico: '+C(t).name+' foi envenenado')}}},
 sopaC:{n:'Sopa de Cogumelos',c:2,t:'self',e:'🍲',d:'Cordelius recupera 80 de vida (a cura afeta só ele).',fn:u=>{heal(u,80)}},
 guardia:{n:'Guardiã do Vale',c:4,t:'none',e:'🌸',d:'Invoca Lilly (400 HP). Só pode haver uma Lilly no campo aliado.',ok:u=>!onField(u.side,'lilly'),fn:(u,t,x)=>{const f=spawn(u.side,'lilly');if(!f)return;placeAt(f,u.side,x);f.fresh=false;log('Guardiã do Vale: Lilly foi invocada');pop(f,'🌸');sfxAll('summon')}},
 protetor:{n:'Protetor da Floresta',c:4,t:'none',e:'🪵',d:'Invoca Trunk (500 HP). Não pode ser usada enquanto Cordelius estiver no Reino dos Cogumelos. Só pode haver um Trunk no campo aliado.',ok:u=>!G.realm&&!onField(u.side,'trunk'),fn:(u,t,x)=>{if(G.realm)return;const f=spawn(u.side,'trunk');if(!f)return;placeAt(f,u.side,x);f.fresh=false;log('Protetor da Floresta: Trunk foi invocado');pop(f,'🪵');sfxAll('summon')}},
 petalas:{n:'Pétalas Revigorantes',c:2,t:'none',e:'🌺',d:'Lilly recupera 200 de vida de Cordelius (a cura afeta só ele).',ok:u=>G.units.some(x=>x.side===u.side&&x.card==='cordelius'),fn:u=>{const c=G.units.find(x=>x.side===u.side&&x.card==='cordelius');if(c)healX(c,200)}},
 seiva:{n:'Seiva Poderosa',c:2,t:'none',e:'🌿',d:'Aumenta em 5% o dano de todas as habilidades de Cordelius. Acumulativo: cada uso soma mais 5%. Os bônus duram enquanto Trunk estiver vivo; se ele morrer, todos somem.',ok:u=>G.units.some(x=>x.side===u.side&&x.card==='cordelius'),fn:u=>{u.stk=(u.stk||0)+1;log('Seiva Poderosa: Cordelius +'+u.stk*5+'% de dano nas habilidades');pop(u,'🌿 +5%')}}
});
Object.assign(AB,{
 incendiar:{n:'Incendiar',c:2,t:'enemyB',e:'🔥',fire:1,d:"Causa 100 de dano ao inimigo escolhido e aplica queimadura (20 de dano por 3 rounds). Dano extra contra inimigos Inflamáveis. Em um Bear aliado (com 3 Bears aliados e nenhum Atrocity) transforma o Bear em Atrocity.",fn:(u,t)=>{if(!G.units.includes(t))return;if(t.side===u.side){toAtrocity(t);return}hit(u,t,100);if(G.units.includes(t))fxAdd(t,'burn',3,20)}},
 violaxum:{n:'Violaxum',c:6,t:'none',e:'⚰️',d:'Revive uma tropa aliada que já morreu, com 15% menos de vida máxima. Só pode ser usada uma vez por partida.',ok:u=>!G.vio[u.side]&&deadList(u.side).length>0,fn:(u,t,x)=>{const L=deadList(u.side),r=L.find(q=>q.rid===x)||pick(L);if(!r||G.vio[u.side])return;G.vio[u.side]=1;G.dead[u.side]=G.dead[u.side].filter(q=>q!==r);const f=spawn(u.side,r.card);if(!f)return;f.max=Math.round(f.max*.85);f.hp=f.max;log('Violaxum: '+r.name+' voltou com 15% menos de vida máxima');pop(f,'⚰️');sfxAll('xform')}},
 despertar:{n:'Despertar dos Bears',c:3,t:'none',e:'🐻',d:'Invoca um Bear aliado. No máximo 3 Bears aliados ao mesmo tempo (Atrocity também conta). Custa só os 3 de elixir da habilidade.',ok:u=>bearN(u.side)<3,fn:(u,t,x)=>{const f=spawn(u.side,'bear');if(!f)return;placeAt(f,u.side,x);f.fresh=false;log('Despertar dos Bears: um Bear acordou');pop(f,'🐻');sfxAll('summon')}},
 pao:{n:'Pão de Alho',c:1,t:'self',e:'🧄',d:'Sam recupera 50 HP.',fn:u=>{healX(u,50)}},
 explosao:{n:'Explosão Flamejante',c:4,t:'none',e:'💥',fire:1,d:'Causa 80 de dano a todas as tropas inimigas e 100 ao Soberano inimigo, com queimadura de 20 por 2 rounds em todos. Dano extra contra Inflamáveis.',fn:u=>{const tg=G.units.filter(x=>x.side!==u.side&&!x.tf);log('💥 Explosão Flamejante!');tg.forEach(t=>{if(G.over||!G.units.includes(t))return;proj(u,t,'💥');hit(u,t,t.sov?100:80);if(G.units.includes(t))fxAdd(t,'burn',2,20)})}}
});
Object.assign(AB,{
 teleport:{n:'Teletransportador',c:3,t:'enemy',e:'🌀',d:'Henry escolhe um inimigo e os dois vão para uma dimensão aleatória: Campo Inimigo (2 turnos; Henry recebe +10% de dano), Reino dos Cogumelos, Backrooms, The Wall ou Céu (6 turnos: 3 de cada jogador). Termina na hora se Henry ou o inimigo escolhido morrer.',ok:(u,t)=>!G.realm&&t.side!==u.side&&t.side!=='n'&&!t.tf,fn:(u,t)=>startHenryRealm(u,t)},
 arsenal:{n:'Arsenal Improvisado',c:2,t:'enemy',e:'🎲',d:'Resultado aleatório no inimigo escolhido: 450 de dano (5%), 200 (15%), 100 (25%), 80 (25%), 50 (20%) ou cura 150 HP do inimigo (10%).',fn:(u,t)=>{if(!G.units.includes(t))return;const r=arsenalRoll(Math.random());if(r==='heal'){healX(t,150);log('🎲 Arsenal Improvisado: o inimigo foi curado em 150 HP!');pop(t,'💚 +150')}else{log('🎲 Arsenal Improvisado: '+r+' de dano');hit(u,t,r)}}},
 ajuda:{n:'Ajuda Inesperada',c:3,t:'none',e:'🎁',d:'Invoca aleatoriamente um dos 21 personagens invocáveis do jogo (respeitando os limites de cada um).',ok:u=>availSummons(u.side).length>0,fn:(u,t,x)=>{const L=availSummons(u.side);if(!L.length)return;const e=pick(L),f=makeSummon(u.side,e,x);if(!f)return;log('🎁 Ajuda Inesperada: '+(e.name||CARDS[e.id].name)+' foi invocado');pop(f,'🎁');sfxAll('summon')}}
});
const SPR={"gaster": "001-gaster.png", "monika": "002-monika.png", "mini": "003-mini.png", "sans": "004-sans.png", "lb": "005-lb.png", "sansBT": "006-sansbt.png", "jm": "007-jm.jpg", "sayori": "008-sayori.png", "minis": "009-minis.png", "sayori2": "010-sayori2.png", "verity": "011-verity.png", "verityB": "012-verityb.png", "arrival": "013-arrival.png", "falsity": "014-falsity.png", "curiosity": "015-curiosity.png", "lovity": "016-lovity.png", "cruelty": "017-cruelty.png", "lord": "018-lord.png", "msg": "019-msg.jpg", "sansSL": "020-sanssl.png"};
const CARDIMG={"monika": "021-monika.jpg", "sans": "022-sans.jpg", "sayori": "023-sayori.jpg", "verity": "024-verity.jpg"};
Object.assign(SPR,{dave:"025-dave.png",alien:"026-alien.png",vic:"027-vic.png",ozzy:"028-ozzy.png",bat:"029-bat.png",monika2:"030-monika2.png"});
Object.assign(CARDIMG,{dave:"031-dave.jpg",vic:"032-vic.jpg",ozzy:"033-ozzy.jpg",sans:"034-sans.jpg",sayori:"035-sayori.jpg"});
Object.assign(SPR,{william:"036-william.png",springtrap:"037-springtrap.png",scraptrap:"038-scraptrap.png",freddy:"039-freddy.png",puppet:"040-puppet.png",ozzy:"041-ozzy.png"});
Object.assign(CARDIMG,{william:"042-william.jpg",puppet:"043-puppet.jpg"});
Object.assign(SPR,{springtrapSL:"044-springtrapsl.png",scraptrapSL:"045-scraptrapsl.png",freddySL:"046-freddysl.png"});
Object.assign(SPR,{yuri:"047-yuri.png",natsuki:"048-natsuki.png"});
Object.assign(SPR,{sonic:"049-sonic.png",supersonic:"050-supersonic.png"});Object.assign(CARDIMG,{sonic:"051-sonic.jpg"});
Object.assign(SPR,{cordelius:"052-cordelius.png",lilly:"053-lilly.png",trunk:"054-trunk.png"});Object.assign(CARDIMG,{cordelius:"055-cordelius.jpg"});
Object.assign(SPR,{sam:"056-sam.png",bear:"057-bear.png",atrocity:"058-atrocity.png"});Object.assign(CARDIMG,{sam:"059-sam.jpg"});
Object.assign(SPR,{henry:"060-henry.png",panpa:"061-panpa.png",ellie:"062-ellie.png",ellry:"063-ellry.png",bacteria:"064-bacteria.png"});Object.assign(CARDIMG,{henry:"065-henry.jpg"});
const CARDS={
 monika:{name:'Monika',sov:1,img:SPR.monika,imgP2:SPR.monika2,card:CARDIMG.monika,hp:2500,atk:60,cost:0,emoji:'🎀',uni:'DDLC',abs:['manip','bug','arq','natsukiChr','yuriChr'],pas:["💞 Poder da Amizade (passiva, prov.): aliados de DDLC +20%, inimigos de DDLC -15%. Não ativa se os dois Soberanos forem Monika.","💔 Garota Egocêntrica (passiva): ao ficar abaixo de 150 HP, elimina todas as cartas aliadas em campo e recupera metade da soma da vida atual delas (nunca acima de 2.500 HP). Seu sprite muda, a arena ganha um filtro amarelado/avermelhado até o fim da partida e Monika não pode mais invocar cartas próprias (Arquivo Corrompido continua funcionando). Ganha a habilidade Jumpscare. Uma vez por partida, irreversível.","🧁 Invocações: natsuki.chr e yuri.chr (fases 1 e 2).","📚 Clube de Literatura (passiva): enquanto Monika, Sayori, Yuri e Natsuki estiverem vivas ao mesmo tempo no campo aliado, as quatro sofrem 10% menos dano. Se qualquer uma cair, o bônus some na hora e volta quando as quatro estiverem vivas de novo."]},
 mini:{name:'Mini Monika',healA:40,img:SPR.mini,hp:150,atk:0,emoji:'🌸',uni:'DDLC',abs:[]},
 sans:{name:'Sans',img:SPR.sans,card:CARDIMG.sans,imgBT:SPR.sansBT,hp:1,atk:60,cost:6,emoji:'💀',uni:'Undertale',abs:['blaster','bones','ketchup','blue'],soulbound:1,imgSL:SPR.sansSL,pas:["💨 Esquiva (passiva, sem custo): 8 cargas. Cada ataque recebido e esquivado gasta 1 carga; sem cargas, Sans recebe ataques normalmente. Veneno e outros danos contínuos também são evitados enquanto houver cargas, sem gastá-las (prov.).","🦴 Esquele-Bros: com Papyrus vivo no mesmo time, ganha +1 esquiva até o fim da partida.","🕯️ Soulbound: A alma de Sans está ligada ao seu corpo. Por isso, ele é vulnerável a habilidades com o atributo Demolidor de Almas, que podem deixá-lo Soulless até receber uma cura aliada. Mesmo que a Esquiva evite o dano, o efeito Demolidor de Almas ainda é aplicado.","👁️ Bad Time (Olho Azul): ativa automaticamente quando restarem apenas 5 cargas de Esquiva; seus ataques ficam +50% (prov.).","🩸 Evolução (buff Last Breath Sans, comprado na Loja e equipado): ao morrer vira Last Breath Sans (imortal por 2 turnos, sem Esquiva) e invoca W.D. Gaster."],onPlay:u=>{fxAdd(u,'dodge',999,8)}},
 lbsans:{name:'Last Breath Sans',img:SPR.lb,hp:1,atk:80,cost:0,emoji:'🩸',uni:'Undertale',base:'sans',abs:['blaster2','bones2'],pas:["🛡️ Imortal por 2 turnos seus: não pode ser eliminado por ataques ou habilidades. Perde a Esquiva. Depois morre definitivamente (sem nova transformação). Gaster permanece em campo."]},
 gaster:{name:'W.D. Gaster',base:'sans',img:SPR.gaster,hp:800,atk:90,cost:0,emoji:'🖤',uni:'Undertale',abs:[],pas:["📜 The Forgotten (passiva): sempre que um aliado morrer, Gaster ganha +10% de dano (acumula até +30%, até o fim da partida). A morte do Last Breath Sans também conta. Cada morte conta uma vez.","🔷 Gaster Blaster (passiva, sem custo): a cada 2 turnos seus, dispara em um inimigo aleatório com o mesmo dano do Gaster Blaster do Last Breath Sans (260), mais os bônus de The Forgotten."]},
 sayori:{name:'Sayori',img:SPR.sayori,card:CARDIMG.sayori,hp:800,atk:50,cost:4,emoji:'🎀',uni:'DDLC',inc:1,abs:['cura','energia','chibi'],pas:["💗 Incentivo (passiva, sem custo): enquanto Sayori estiver viva (qualquer fase), você ganha +1 de elixir no início de cada turno seu.","🔁 Fase 2: ao ser derrotada, vira a Fase 2 na hora (500 HP, ATK 80) com Chibi Mini Sayori, Manipulação, Glitch, natsuki.chr e yuri.chr (estas duas só na Fase 2). O Incentivo continua.","📢 Últimas Palavras (fase 2, automática, prov.): ao ser derrotada de vez, causa 350 de dano ao Soberano inimigo. Uma vez por partida.","📚 Clube de Literatura (passiva): enquanto Monika, Sayori, Yuri e Natsuki estiverem vivas ao mesmo tempo no campo aliado, as quatro sofrem 10% menos dano. Se qualquer uma cair, o bônus some na hora e volta quando as quatro estiverem vivas de novo."]},
 sayori2:{name:'Sayori (Fase 2)',cls:'s2',base:'sayori',img:SPR.sayori2,hp:500,atk:80,cost:0,emoji:'🌀',uni:'DDLC',inc:1,abs:['chibi','manipS','glitch','natsukiChr','yuriChr'],pas:["💗 Incentivo: continua dando +1 de elixir por turno.","📢 Últimas Palavras (automática, prov.): ao ser derrotada, causa 350 de dano ao Soberano inimigo, uma vez por partida.","📚 Clube de Literatura (passiva): enquanto Monika, Sayori, Yuri e Natsuki estiverem vivas ao mesmo tempo no campo aliado, as quatro sofrem 10% menos dano. Se qualquer uma cair, o bônus some na hora e volta quando as quatro estiverem vivas de novo."]},
 minis:{name:'Chibi Mini Sayori',img:SPR.minis,hp:180,atk:0,cost:0,emoji:'🌸',uni:'DDLC',healA:40,abs:[],pas:["💞 Cura 40 HP de todos os aliados por turno. Não ataca. Só pode haver uma em campo."]},
 natsuki:{name:'Natsuki',img:SPR.natsuki,hp:250,atk:0,cost:0,emoji:'🧁',uni:'DDLC',abs:['cupcakes'],pas:["📚 Clube de Literatura (passiva): enquanto Monika, Sayori, Yuri e Natsuki estiverem vivas ao mesmo tempo no campo aliado, as quatro sofrem 10% menos dano. Se qualquer uma cair, o bônus some na hora e volta quando as quatro estiverem vivas de novo."]},
 yuri:{name:'Yuri',img:SPR.yuri,hp:250,atk:0,cost:0,emoji:'📖',uni:'DDLC',abs:['markov'],pas:["📚 Clube de Literatura (passiva): enquanto Monika, Sayori, Yuri e Natsuki estiverem vivas ao mesmo tempo no campo aliado, as quatro sofrem 10% menos dano. Se qualquer uma cair, o bônus some na hora e volta quando as quatro estiverem vivas de novo."]},
 sonic:{name:'Sonic',img:SPR.sonic,card:CARDIMG.sonic,hp:850,atk:100,cost:7,emoji:'💨',uni:'Sonic',abs:['spindash','chilidog','invenc'],pas:["⭐ Super Forma: ao finalizar pessoalmente 7 inimigos com vida máxima ≥ 200 HP, Sonic vira Super Sonic até o fim da partida: +50% de vida máxima (1.275), de ataque, de dano e cura das habilidades e dos efeitos. Só conta quando o golpe final é do próprio Sonic.","💍 Colecionador de Anéis: no início de cada turno seu, 25% de chance de aparecer uma Ring na arena (no máximo uma por turno). Toque nela para ganhar +1 de elixir e +25 moedas. Some ao fim do turno.","💨 Reflexos Supersônicos: 5% de chance de desviar completamente de um ataque inimigo (7,5% como Super Sonic). Não ativa contra efeitos que não sejam ataques."]},
 supersonic:{name:'Super Sonic',base:'sonic',img:SPR.supersonic,hp:1275,atk:150,cost:7,emoji:'🌟',uni:'Sonic',abs:['spindash','chilidog','invenc'],pas:["⭐ Super Sonic (permanente): +50% de vida máxima, ataque, dano e cura das habilidades e efeitos. Invencibilidade continua durando 1 turno.","💍 Colecionador de Anéis: 25% de chance de uma Ring por turno (+1 elixir, +25 moedas).","💨 Reflexos Supersônicos: 7,5% de chance de desviar de um ataque inimigo."]},
 henry:{name:'Henry Stickmin',img:SPR.henry,card:CARDIMG.henry,hp:850,atk:80,cost:4,emoji:'🕴️',uni:'Henry',abs:['teleport','arsenal','ajuda'],pas:["🎲 Missão Fracassada...? (passiva): ao receber dano que o eliminaria, 50% de chance de sobreviver com exatamente 1 HP. No máximo 2 vezes por partida.","🌀 Profissional do Teletransporte (passiva): toda vez que Henry entra em outra dimensão ganha, aleatoriamente, +10% de dano ou +10% de resistência. Máximo de 3 ativações por partida (até +30%)."]},
 bacteria:{name:'Bactéria',img:SPR.bacteria,hp:600,atk:0,cost:0,emoji:'🦠',uni:'Backrooms',bact:250,abs:[],pas:["☣️ Presença Aterrorizante (passiva): a cada rodada causa 250 de dano a TODOS os personagens presentes na arena, de qualquer equipe. Não pertence a nenhuma equipe: os dois jogadores podem atacá-la. Ao ser eliminada, a passiva para."]},
 panpa:{name:'Dave Panpa',img:SPR.panpa,hp:650,atk:0,cost:0,emoji:'🔫',uni:'Henry',cover:100,abs:[],pas:["🔫 Tiro de Cobertura: a cada turno de Henry causa 100 de dano ao inimigo.","⛓️ Algema (só em The Wall): 10% de chance, a cada tiro, de prender permanentemente o inimigo em The Wall. Ele não volta para a arena principal."]},
 ellie:{name:'Ellie Rose',img:SPR.ellie,hp:800,atk:0,cost:0,emoji:'❤️',uni:'Henry',bond:100,abs:[],pas:["💞 Laços de Confiança: a cada turno de Henry recupera 100 HP de Henry e de Dave Panpa.","💞 Ellry (só em The Wall): quando falta 1 turno para a dimensão acabar, 50% de chance de Henry e Ellie se fundirem: Henry passa a ter 1000 HP máximos e habilidades 10% mais fortes; Ellie deixa de existir."]},
 sam:{name:'Sam',img:SPR.sam,card:CARDIMG.sam,hp:800,atk:90,cost:5,emoji:'🧸',uni:'Bear',abs:['incendiar','violaxum','despertar','pao'],pas:["🧸 Sacrifício: sempre que um Bear aliado morrer (Atrocity também conta como Bear), Sam recupera 80 HP, sem passar da vida máxima. Só funciona com Sam vivo.","🔥 Who's Gonna Know?: Incendiar pode ser usado em um Bear aliado para transformá-lo na hora em Atrocity (500 HP). Só com exatamente 3 Bears aliados na arena e nenhum Atrocity. O Bear é substituído (sem quarta unidade) e Incendiar custa seus 2 de elixir normalmente."]},
 bear:{name:'Bear',img:SPR.bear,hp:300,atk:0,cost:2,emoji:'🐻',uni:'Bear',flam:1,dmgS:100,abs:[],pas:["🔥 Inflamável: recebe +50% de dano de ataques com o atributo Fogo (valor prov.).","🧀 Queijo Explosivo: durante o turno do dono, causa automaticamente 100 de dano ao Soberano inimigo.","🐻 Só entra pela habilidade Despertar dos Bears de Sam. Máximo de 3 Bears aliados (Atrocity também conta)."]},
 atrocity:{name:'Atrocity',img:SPR.atrocity,hp:500,atk:0,cost:0,emoji:'👹',uni:'Bear',dmgS:100,recup:50,abs:['explosao'],pas:["🧀 Queijo Explosivo: durante o turno do dono, causa automaticamente 100 de dano ao Soberano inimigo.","💚 Recuperação: a cada turno em que não receber nenhum ataque, recupera 50 HP (até 500). Se receber qualquer ataque no turno, não recupera.","👹 Só existe pela transformação de um Bear feita por Sam (Who's Gonna Know?). Só um Atrocity por vez; não possui Inflamável."]},
 cordelius:{name:'Cordelius',img:SPR.cordelius,card:CARDIMG.cordelius,hp:800,atk:90,cost:5,emoji:'🍄',uni:'Brawl',abs:['reino','venenoF','sopaC','guardia','protetor'],pas:["🌿 Jardineiro do Vale (passiva): enquanto o Reino dos Cogumelos estiver ativo, Cordelius ganha +15% em todas as suas habilidades e o inimigo escolhido sofre -15% em todas as habilidades dele. Os modificadores são temporários, não acumulam, terminam junto com o Reino e não alteram atributos de forma permanente."]},
 lilly:{name:'Lilly',img:SPR.lilly,hp:400,atk:0,cost:0,emoji:'🌸',uni:'Brawl',thorn:120,abs:['petalas'],pas:["🌹 Protetores do Reino: se estiver viva quando Cordelius entrar no Reino dos Cogumelos, ela é transportada junto e o acompanha no confronto.","🌵 Espinho Mortal: a cada turno causa 120 de dano ao inimigo com menos vida (Tropas, Soberanos, Invocáveis e intocáveis). Com Cordelius no Reino, o dano vai para o inimigo que o enfrenta."]},
 trunk:{name:'Trunk',img:SPR.trunk,hp:500,atk:0,cost:0,emoji:'🪵',uni:'Brawl',ants:80,abs:['seiva'],pas:["🐜 Fúria das Formigas: a cada turno causa 80 de dano ao inimigo com menos vida (Tropas, Soberanos, Invocáveis e intocáveis). Com Cordelius no Reino, o dano vai para o inimigo que o enfrenta.","🚫 Restrição dimensional: Trunk nunca entra no Reino dos Cogumelos e não pode ser invocado enquanto Cordelius estiver nele. Os bônus da Seiva Poderosa duram enquanto ele estiver vivo."]},
 verity:{name:'Verity',sov:1,img:SPR.verity,imgAlt:SPR.verityB,card:CARDIMG.verity,hp:1500,atk:40,cost:0,emoji:'🟡',abs:['capital','ajudaV'],pas:["🟡 Seus Amigos (passiva, sem custo): no início de cada turno seu, invoca o próximo amigo: Falsity → Curiosity → Lovity → Cruelty → Lord Verity. Pula quem já está vivo e não duplica. Para após a transformação.","⏳ A Chegada: ao invocar Lord Verity pela 1ª vez, os dois jogadores veem o aviso e clicam OK. No 1º turno seu depois disso toca o alarme; no 2º, se Verity estiver vivo, ele vira The Arrival com 2000 de vida."]},
 arrival:{name:'The Arrival',sov:1,cls:'arr',img:SPR.arrival,hp:2000,atk:80,cost:0,emoji:'☠️',abs:['sabe','soco'],pas:["☠️ Forma final, irreversível: perde as habilidades anteriores e a passiva Seus Amigos. Os amigos já em campo continuam com suas passivas."]},
 falsity:{name:'Falsity',img:SPR.falsity,hp:150,small:1,atk:0,cost:0,emoji:'🔵',amp:1.05,abs:[],pas:["🔵 +5% na potência das habilidades ativas de todos os aliados."]},
 curiosity:{name:'Curiosity',img:SPR.curiosity,hp:150,small:1,atk:0,cost:0,emoji:'🟢',elx:1,abs:[],pas:["🟢 +1 de elixir por turno para quem controla Verity."]},
 lovity:{name:'Lovity',img:SPR.lovity,hp:150,small:1,atk:0,cost:0,emoji:'🩷',healA:50,abs:[],pas:["🩷 Cura 50 HP de todos os aliados por turno."]},
 cruelty:{name:'Cruelty',img:SPR.cruelty,hp:150,small:1,atk:0,cost:0,emoji:'🔴',dmgS:80,abs:[],pas:["🔴 Causa 80 de dano por turno diretamente ao Soberano inimigo."]},
 lordverity:{name:'Lord Verity',img:SPR.lord,hp:250,cls:'lord',atk:0,cost:0,emoji:'🎩',amp:1.05,elx:1,healA:60,dmgS:85,abs:[],pas:["🎩 Poder Absoluto: 85 de dano por turno ao Soberano inimigo, cura 60 HP dos aliados por turno, +1 de elixir por turno e +5% nas habilidades ativas dos aliados."]},
 dave:{name:'Dave Mustaine',img:SPR.dave,card:CARDIMG.dave,hp:800,atk:90,cost:3,emoji:'🎸',uni:'Megadeth',gen:'rm',abs:['solo','hangar','paiD','symphony'],pas:["🤘 Megadeth Forever (passiva): enquanto Vic Rattlehead estiver vivo no campo, Dave tem +20% de vida máxima. Se Vic sair do campo, o bônus é removido.","🎸 Gênero: Rock/Metal — conta para as sinergias de Ozzy Osbourne (Energia do Metal e Metalstorm)."]},
 vic:{name:'Vic Rattlehead',img:SPR.vic,card:CARDIMG.vic,hp:700,atk:100,cost:3,emoji:'💀',uni:'Megadeth',gen:'rm',abs:['tornado','paiV','peace'],pas:["🤘 Megadeth Forever (passiva): enquanto Dave Mustaine estiver vivo no campo, Vic tem +20% de vida máxima. Se Dave sair do campo, o bônus é removido.","🎸 Gênero: Rock/Metal — conta para as sinergias de Ozzy Osbourne (Energia do Metal e Metalstorm)."]},
 alien:{name:'Alien',img:SPR.alien,hp:100,atk:0,cost:0,small:1,emoji:'👽',uni:'Megadeth',abs:['susto'],pas:[]},
 ozzy:{name:'Ozzy Osbourne',sov:1,img:SPR.ozzy,card:CARDIMG.ozzy,hp:2666,atk:70,cost:0,emoji:'🦇',uni:'Rock',gen:'rm',abs:['crazy','sopa','metalstorm','soulsucker'],pas:["🎸 Energia do Metal (passiva): tropas aliadas dos gêneros Rock e Metal causam +10% de dano com habilidades ativas (não vale para ataques básicos). Hoje: Dave Mustaine e Vic Rattlehead.","🦇 Bat Army (passiva): a cada turno de Ozzy nasce um morcego (100 HP, máx. 3 vivos). Cada morcego vivo causa 100 de dano automático ao inimigo com menor vida; sem tropas inimigas, ataca o Soberano adversário."]},
 morcego:{name:'Morcego',img:SPR.bat,hp:100,atk:0,cost:0,small:1,emoji:'🦇',uni:'Rock',abs:[],pas:["🦇 Causa 100 de dano automático por turno de Ozzy ao inimigo com menor vida (ou ao Soberano, se não houver tropas)."]},
 william:{name:'William Afton',img:SPR.william,card:CARDIMG.william,hp:200,atk:80,cost:7,emoji:'🔪',uni:'FNaF',flam:1,abs:['followMe','joinUs'],pas:["🔁 I Always Come Back: ao ser eliminado vira Springtrap (1000 HP); Springtrap eliminado vira Scraptrap (800 HP), a forma final.","🕯️ Sem Soulbound na Fase 1: não é afetado pelo Demolidor de Almas. O Soulbound só aparece a partir do Springtrap.","🔥 Inflamável: recebe +50% de dano de ataques com o atributo Fogo (valor prov.)."]},
 springtrap:{name:'Springtrap',base:'william',img:SPR.springtrap,imgSL:SPR.springtrapSL,hp:1000,atk:80,cost:7,emoji:'🐰',uni:'FNaF',soulbound:1,flam:1,abs:['followMe','joinUs','phantom'],pas:["🔁 I Always Come Back: ao ser eliminado vira Scraptrap (800 HP).","🕯️ Soulbound: A alma de Springtrap está ligada ao seu corpo. Por isso, ele é vulnerável a habilidades com o atributo Demolidor de Almas, que podem deixá-lo Soulless até receber uma cura aliada.","🔥 Inflamável: recebe +50% de dano de ataques com o atributo Fogo (valor prov.)."]},
 scraptrap:{name:'Scraptrap',base:'william',img:SPR.scraptrap,imgSL:SPR.scraptrapSL,hp:800,atk:80,cost:7,emoji:'🧟',uni:'FNaF',soulbound:1,flam:1,abs:['followMe','joinUs','phantom','burn'],pas:["🔁 Forma final: ao ser eliminado, não volta mais.","🔥 Rest in Flames: ao ser eliminado, causa 200 de dano ao Soberano inimigo.","🕯️ Soulbound: A alma de Scraptrap está ligada ao seu corpo. Por isso, ele é vulnerável a habilidades com o atributo Demolidor de Almas, que podem deixá-lo Soulless até receber uma cura aliada.","🔥 Inflamável: recebe +50% de dano de ataques com o atributo Fogo (valor prov.)."]},
 freddy:{name:'Freddy Fazbear',img:SPR.freddy,imgSL:SPR.freddySL,hp:400,atk:0,cost:0,emoji:'🐻',uni:'FNaF',soulbound:1,flam:1,agi:1,abs:[],pas:["🎤 Animatronic · Agilidade 1.","🔥 Inflamável: recebe +50% de dano de ataques com o atributo Fogo (valor prov.).","🕯️ Soulbound: A alma de Freddy está ligada ao seu corpo. Por isso, ele é vulnerável a habilidades com o atributo Demolidor de Almas, que podem deixá-lo Soulless até receber uma cura aliada.","😱 Jumpscare (automática): a cada turno seu, causa 50 de dano a todas as tropas inimigas e ao Soberano inimigo enquanto estiver em campo."]},
 puppet:{name:'Puppet',sov:1,img:SPR.puppet,card:CARDIMG.puppet,hp:2000,atk:20,cost:0,emoji:'🎁',uni:'FNaF',abs:['giveLife','gift','happiest','notyet'],pas:["🕊️ Protetora das Almas (passiva): suas tropas aliadas Soulbound não sofrem o efeito do Demolidor de Almas (não ficam Soulless).","💞 Cura das Almas (passiva): quando Puppet elimina uma tropa inimiga, Puppet e todos os seus aliados recebem 100 HP de cura."]},
};
const DECK=['sans','sayori','dave','vic','william','sonic','cordelius','sam'];
const fxn=f=>f.k==='dodge'?'×'+f.v:(f.t>0&&f.t<99?'·'+f.t:''),fxb=f=>(FXI[f.k]||'❔')+fxn(f);
const FXI={energy:'✨',soulless:'👻',nullp:'🚫',poison:'☠️',dodge:'💨',badtime:'👁️',stun:'💙',mark:'⚖️',ketchup:'🍅',manip:'📉',timed:'⏳',atkup:'⬆️',silence:'🔇',shield:'🛡️',fmark:'🎯',burn:'🔥',immortal:'🕊️',invinc:'🌟'};
/* ===== EFEITOS SONOROS + MÚSICA (WebAudio, sem arquivos) ===== */
const SFX=(()=>{let ac=null,mg=null,on=true,unl=false;const last={};
 try{on=localStorage.getItem('uc_sfx')!=='0'}catch(e){}
 const ctx=()=>{try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A();const cp=ac.createDynamicsCompressor();cp.threshold.value=-12;cp.ratio.value=6;cp.attack.value=.003;cp.release.value=.2;mg=ac.createGain();mg.gain.value=1;mg.connect(cp);cp.connect(ac.destination)}if(ac.state==='suspended')ac.resume();unl=true}catch(e){return null}return ac};
 const osc=(c,type,f0,f1,t0,d,v)=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t0);if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t0+d);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(v,t0+.008);g.gain.exponentialRampToValueAtTime(.0001,t0+d);o.connect(g);g.connect(mg);o.start(t0);o.stop(t0+d+.03)};
 const noise=(c,t0,d,v,f0,f1)=>{const n=Math.ceil(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(f0,t0);fl.frequency.exponentialRampToValueAtTime(f1,t0+d);const g=c.createGain();g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+d);s.connect(fl);fl.connect(g);g.connect(mg);s.start(t0)};
 const S={
  click:(c,t)=>{osc(c,'triangle',520,900,t,.07,.3)},
  btn:(c,t)=>{osc(c,'square',330,330,t,.05,.18);osc(c,'square',495,495,t+.05,.08,.18)},
  summon:(c,t)=>{osc(c,'sawtooth',160,720,t,.28,.2);noise(c,t,.25,.2,3000,300);[660,880,1320].forEach((f,i)=>osc(c,'triangle',f,f,t+.14+i*.06,.14,.22))},
  dmg:(c,t)=>{noise(c,t,.16,.55,2400,200);osc(c,'square',240,70,t,.16,.3)},
  heal:(c,t)=>{[523,659,784,1047].forEach((f,i)=>osc(c,'sine',f,f,t+i*.07,.2,.3))},
  buff:(c,t)=>{osc(c,'triangle',330,990,t,.22,.3);osc(c,'sine',1320,1320,t+.16,.16,.2)},
  warn:(c,t)=>{osc(c,'sawtooth',70,60,t,1.6,.32);osc(c,'sawtooth',74,62,t,1.6,.26);osc(c,'sine',220,208,t+.1,1.2,.22);osc(c,'sine',311,293,t+.1,1.2,.18);noise(c,t,1.2,.12,400,80)},
  win:(c,t)=>{[523,659,784,1047].forEach((f,i)=>osc(c,'square',f,f,t+i*.13,.16,.24));[523,659,784,1047].forEach(f=>osc(c,'triangle',f,f,t+.55,.7,.18))},
  atk:(c,t)=>{noise(c,t,.12,.45,5000,500);osc(c,'sawtooth',420,150,t,.12,.24)},
  cast:(c,t)=>{osc(c,'sine',360,1100,t,.3,.26);osc(c,'triangle',720,1500,t+.05,.25,.16);osc(c,'sine',1760,1760,t+.22,.1,.12)},
  die:(c,t)=>{osc(c,'sawtooth',440,55,t,.55,.28);noise(c,t,.4,.3,1800,120)},
  miss:(c,t)=>{noise(c,t,.14,.28,6000,700);osc(c,'sine',900,450,t,.14,.16)},
  turn:(c,t)=>{osc(c,'triangle',660,660,t,.14,.28);osc(c,'triangle',880,880,t+.12,.2,.28)},
  shield:(c,t)=>{osc(c,'sine',1200,1200,t,.22,.26);osc(c,'sine',1800,1800,t+.03,.18,.16);noise(c,t,.05,.16,6000,2000)},
  xform:(c,t)=>{osc(c,'sawtooth',90,420,t,.6,.26);[440,554,659,880].forEach((f,i)=>osc(c,'triangle',f,f,t+.25+i*.09,.2,.2));noise(c,t,.4,.16,800,3000)},
  scare:(c,t)=>{noise(c,t,.5,.7,3000,200);osc(c,'sawtooth',90,40,t,.6,.45);osc(c,'sawtooth',1900,900,t,.35,.2)},
  ghost:(c,t)=>{osc(c,'sine',800,200,t,.45,.24);osc(c,'sine',805,195,t,.45,.2)},
  lose:(c,t)=>{[392,311,262,196].forEach((f,i)=>osc(c,'square',f,f,t+i*.2,.24,.22))},
  sad:(c,t)=>{[311,294,277].forEach((f,i)=>{osc(c,'sawtooth',f,f*.97,t+i*.5,.45,.15);osc(c,'triangle',f/2,f/2*.97,t+i*.5,.45,.14)});osc(c,'sawtooth',262,190,t+1.5,1.5,.17);osc(c,'triangle',131,95,t+1.5,1.5,.16);[220,185].forEach((f,i)=>osc(c,'sine',f,f,t+.1+i*.9,.9,.07))},
  happy:(c,t)=>{[523,659,784,1047].forEach((f,i)=>osc(c,'square',f,f,t+i*.12,.16,.2));[523,659,784,1047,1319].forEach(f=>osc(c,'triangle',f,f,t+.55,.95,.16));[1568,1760,2093,2349,2637].forEach((f,i)=>osc(c,'sine',f,f,t+.75+i*.07,.28,.1));[1047,1319,1568].forEach((f,i)=>osc(c,'square',f,f,t+1.5+i*.12,.14,.14));osc(c,'triangle',1047,1047,t+1.9,.9,.2)}};
 const gap={dmg:60,heal:90,buff:90,click:25,btn:25,summon:120,warn:500,win:1500,lose:1500,sad:2500,happy:2500,atk:70,cast:90,die:120,miss:80,turn:300,shield:100,xform:300,scare:400,ghost:200};
 return{play(n){if(!on)return;const f=S[n];if(!f)return;const now=Date.now();if(now-(last[n]||0)<(gap[n]||40))return;last[n]=now;const c=ctx();if(!c)return;try{f(c,c.currentTime+.005)}catch(e){}},
  unlock(){ctx()},ctx,bus:()=>mg,unlocked:()=>unl,isOn:()=>on,setOn(v){on=!!v;try{localStorage.setItem('uc_sfx',on?'1':'0')}catch(e){}}}})();
const MUSIC=(()=>{let on=true,playing=false,tmr=null,step=0,next=0,bus=null,dist=null;
 try{on=localStorage.getItem('uc_music')!=='0'}catch(e){}
 const hz=m=>440*Math.pow(2,(m-69)/12),SP=60/104/4,ROOT=[33,33,29,31],
  LEAD=[[69,0,0,72,0,74,0,0,76,0,74,0,72,0,0,0],[69,0,0,72,0,74,0,0,79,0,76,0,74,0,72,0],[72,0,0,77,0,76,0,0,72,0,69,0,0,0,0,0],[74,0,0,79,0,77,0,0,74,0,71,0,74,0,0,0]];
 const note=(c,type,f,t,d,v,dest,lp)=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);let n=o;if(lp){const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(lp,t);o.connect(fl);n=fl}n.connect(g);g.connect(dest);o.start(t);o.stop(t+d+.03)};
 const nz=(c,t,d,v,type,f)=>{const n=Math.ceil(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t);const g=c.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(fl);fl.connect(g);g.connect(bus);s.start(t)};
 const sched=(c,s,t)=>{const bar=Math.floor(s/16)%4,k=s%16,r=ROOT[bar];
  if(k===0||k===8||k===10){const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(45,t+.16);g.gain.setValueAtTime(.7,t);g.gain.exponentialRampToValueAtTime(.0001,t+.2);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.22)}
  if(k===4||k===12){nz(c,t,.16,.4,'bandpass',1800);note(c,'triangle',190,t,.08,.3,bus)}
  if(k%2===0){nz(c,t,.04,.12,'highpass',7000);note(c,'sawtooth',hz(r),t,SP*1.8,.3,bus,420)}
  if([0,3,6,8,11,14].includes(k)){const d=SP*((k===0||k===8)?3:1.6);[r+12,r+19].forEach(m=>note(c,'sawtooth',hz(m),t,d,.14,dist,2200))}
  const L=LEAD[bar][k];if(L)note(c,'square',hz(L),t,SP*2.2,.09,bus,2800)};
 function tick(){const c=SFX.ctx();if(!c||!playing)return;while(next<c.currentTime+.25){try{sched(c,step,next)}catch(e){}next+=SP;step=(step+1)%64}}
 function start(){if(playing||!on)return;const c=SFX.ctx();if(!c)return;try{bus=c.createGain();bus.gain.setValueAtTime(.0001,c.currentTime);bus.gain.linearRampToValueAtTime(.4,c.currentTime+1.2);bus.connect(SFX.bus());dist=c.createWaveShaper();const cv=new Float32Array(256);for(let i=0;i<256;i++){cv[i]=Math.tanh((i/128-1)*4)}dist.curve=cv;dist.connect(bus)}catch(e){return}playing=true;step=0;next=c.currentTime+.15;tmr=setInterval(tick,40)}
 function stop(){if(!playing)return;playing=false;clearInterval(tmr);tmr=null;const c=SFX.ctx(),b=bus,d=dist;try{b.gain.cancelScheduledValues(c.currentTime);b.gain.setValueAtTime(b.gain.value,c.currentTime);b.gain.linearRampToValueAtTime(.0001,c.currentTime+.5)}catch(e){}setTimeout(()=>{try{b.disconnect();d.disconnect()}catch(e){}},700)}
 function sync(){const m=document.getElementById('menu');const vis=!!m&&m.style.display==='flex';if(on&&SFX.unlocked()&&vis&&!document.hidden)start();else stop()}
 return{start,stop,sync,tick,isOn:()=>on,playing:()=>playing,setOn(v){on=!!v;try{localStorage.setItem('uc_music',on?'1':'0')}catch(e){}sync()}}})();
function sfx(n){try{SFX.play(n)}catch(e){}}
function sfxAll(n){sfx(n);if(NET.role==='host')NET.fxq.push(['sfx',n])}
function sfxPop(txt,col){try{txt=String(txt);if(/^-[1-9]/.test(txt))sfx('dmg');else if(/^\+[1-9]/.test(txt))sfx('heal');else if(/^(⬆️|✨|🍅|🛡️ Escudo|🕊️)/.test(txt))sfx('buff');else if(txt==='MISS')sfx('miss');else if(/^🛡️ -/.test(txt))sfx('shield');else if(/Soulless/.test(txt))sfx('ghost')}catch(e){}}
let WINPLAYED=0,LASTGAIN=0;
(function(){const mb=document.getElementById('musicb'),sb=document.getElementById('sfxb'),ui=()=>{mb.querySelector('span').textContent='Música: '+(MUSIC.isOn()?'ligada':'desligada');sb.querySelector('span').textContent='Sons: '+(SFX.isOn()?'ligados':'desligados')};
 mb.addEventListener('click',()=>{MUSIC.setOn(!MUSIC.isOn());ui()});sb.addEventListener('click',()=>{SFX.setOn(!SFX.isOn());ui()});ui();
 new MutationObserver(()=>MUSIC.sync()).observe(document.getElementById('menu'),{attributes:true,attributeFilter:['style']});
 document.addEventListener('visibilitychange',()=>MUSIC.sync())})();
document.addEventListener('pointerdown',()=>{SFX.unlock();MUSIC.sync()},{passive:true});
document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest)return;
 if(t.closest('.hc,#menu [data-t],#menu [data-sov],#units .u'))sfx('click');
 else if(t.closest('#menu button,#end button,#netmsg button,#amsg button,#menub'))sfx('btn')},true);
/* ===== MOTOR ===== */
let G,uid=0;
/* ===== TRAVAS ANTI-RECURSAO ===== */
const MAXDEPTH=40;let DEPTH=0,RDR=0,RDIRTY=0,TURNING=0;
function guard(name,fn,fb){if(DEPTH>=MAXDEPTH){console.warn('[guard] cascata interrompida em '+name);return fb}DEPTH++;try{return fn()}finally{DEPTH--}}
function resetGuards(){DEPTH=0;RDR=0;RDIRTY=0;TURNING=0}
window.addEventListener('error',resetGuards);window.addEventListener('unhandledrejection',resetGuards);
const has=(u,k)=>u.fx.some(f=>f.k===k),byId=i=>G.units.find(u=>u.id===i),log=m=>{G.log.unshift(m);render()};
const pm=u=>has(u,'energy')?1.15:1,amp=s=>G.units.some(x=>x.side===s&&C(x).amp&&!has(x,'nullp'))?1.05:1,
 elx=s=>G.units.filter(x=>x.side===s&&(C(x).inc||C(x).elx)&&!has(x,'nullp')).reduce((a,x)=>a+Math.round((C(x).inc||C(x).elx)*pm(x)),0);
function fxAdd(u,k,t,v){u.fx=u.fx.filter(f=>f.k!==k);u.fx.push({k,t,v})}
function spawn(side,id,o={}){
 if(G.mode==='sobrev'&&!G.prep&&side!=='n'&&campoN(side)>=8)return null;
 if(id==='freddy'&&freddyN(side)>=FREDDY_MAX)return null;
 if(id==='bear'&&bearN(side)>=3)return null;if(id==='atrocity'&&(atroN(side)>=1||bearN(side)>=3))return null;
 const c=CARDS[id],o2=side==='p'?'e':'p';
 const u={id:++uid,card:id,side,hp:c.hp,max:c.hp,atk:c.atk,fx:[],cd:{},fresh:true,acted:false,abs:c.abs.slice(),sov:!!c.sov,x:c.sov?50:R(10,90),y:c.sov?(side==='p'?86:14):(side==='p'?R(58,76):R(24,42))};
 const sm=G.units.find(x=>x.sov&&x.side===side&&x.card!=='senpai'),so=G.units.find(x=>x.sov&&x.side===o2&&x.card!=='senpai');
 if(c.uni==='DDLC'&&sm&&so&&!(sm.card==='monika'&&so.card==='monika')){ // Poder da Amizade (prov.)
  const f=sm.card==='monika'?1.2:so.card==='monika'?.85:1;u.atk=Math.round(u.atk*f);u.max=u.hp=Math.round(u.hp*f)}
 if(c.sov)u.fresh=false;
 {const sk=G.skins&&G.skins[side],g=VGRP[id]||id;if(id==='freddy'&&sk&&(sk.puppet==='sec'||sk.nmsec))u.skin='sec';if(sk&&sk.nmsec&&(id==='puppet'||id==='freddy'))u.alt='sec';if(id==='gaster'&&sk&&sk.sans==='fell'&&G.evo[side])u.skin='fell';if(sk&&SKINIDS.includes(g)&&sk[g]){u.skin=sk[g];if(id==='puppet'&&u.skin==='nm'){u.hp=u.max=2500;u.atk=80;if(!u.abs.includes('tentaculos'))u.abs.push('tentaculos')}}}
 G.units.push(u);if(c.onPlay)c.onPlay(u);if(o.timed)fxAdd(u,'timed',o.timed);if(G.realm&&!G.realm.spawning&&!(id==='lilly'&&side===G.realm.side)&&!entraNoVale(id)){G.units=G.units.filter(x=>x!==u);G.realm.hid.push(u)}return u}
const C=u=>{const c=CARDS[u.card];return(u.card==='bear'||u.card==='atrocity')&&G&&G.skins&&G.skins[u.side]&&G.skins[u.side].cybersam?Object.assign({},c,{name:'H.O.L.O.B.O.B '+(u.card==='bear'?'Azul':'Vermelho')}):c},kill=u=>{G.units=G.units.filter(x=>x!==u);if(G.realm&&(u.id===G.realm.cid||u.id===G.realm.tid))endRealm('uma das cartas caiu')};
function pop(t,txt,col){sfxPop(txt,col);if(NET.role==='host')NET.fxq.push(['pop',t.id,txt,col]);const el=document.querySelector('[data-id="'+t.id+'"]'),a=$('#arena').getBoundingClientRect();if(!el)return;const r=el.getBoundingClientRect(),s=document.createElement('div');s.className='pop';s.textContent=txt;s.style.color=col||'#fff';s.style.left=r.left-a.left+r.width/2+'px';s.style.top=r.top-a.top+'px';$('#pops').appendChild(s);setTimeout(()=>s.remove(),1000)}
function proj(a,b,em){if(NET.role==='host')NET.fxq.push(['proj',a.id,b.id,em]);const ea=document.querySelector('[data-id="'+a.id+'"]'),eb=document.querySelector('[data-id="'+b.id+'"]'),r=$('#arena').getBoundingClientRect();if(!ea||!eb)return;const A=ea.getBoundingClientRect(),B=eb.getBoundingClientRect(),s=document.createElement('div');s.className='pop';s.style.animation='none';s.style.fontSize='30px';s.textContent=em;s.style.left=A.left-r.left+A.width/2+'px';s.style.top=A.top-r.top+A.height/2+'px';s.style.transition='all .45s';$('#pops').appendChild(s);requestAnimationFrame(()=>requestAnimationFrame(()=>{s.style.left=B.left-r.left+B.width/2+'px';s.style.top=B.top-r.top+B.height/2+'px'}));setTimeout(()=>s.remove(),600)}
function karma(u,t){if(CARDS[t.card].karma&&t.side!==u.side){fxAdd(u,'mark',3,40);u.fx.find(f=>f.k==='mark').by=t.side;log('Karmic Retribution marcou '+C(u).name)}}
function heal(t,a){return guard('heal',()=>_heal(t,a))}
function _heal(t,a){a=Math.round(a*(G.amp||1)*(G.rhm||1)*(G.mode==='boss'&&t.side==='e'?.5:1));if(a>0&&has(t,'soulless')){t.fx=t.fx.filter(f=>f.k!=='soulless');log(C(t).name+' recuperou a alma!');pop(t,'💫 Alma')}t.hp=Math.min(t.max,t.hp+a);pop(t,'+'+a,'#7f7');render()}
function hit(u,t,a){return guard('hit',()=>_hit(u,t,a))}
function _hit(u,t,a){if(G.fire&&C(t).flam)a=Math.round(a*FLAM);a=Math.round(a*(has(u,'badtime')?1.5:1)*(G.amp||1)*(G.mamp||1)*(G.rmul||1)*(1+.1*(u.dmgB||0))*(has(u,'nullp')?1:1+.1*(u.fg||0)));if(G.mk&&G.mk[u.side]>0&&!u.sov)a=Math.round(a*(G.mk50?.775:.85));const dg=t.fx.find(f=>f.k==='dodge');if(dg&&!has(t,'nullp')){dg.v--;log(C(t).name+' esquivou! ('+Math.max(0,dg.v)+' cargas)');pop(t,'MISS');G.miss=t;if(t.card==='sans'&&dg.v<=5&&!has(t,'badtime')){fxAdd(t,'badtime',99);log('Bad Time! (+50% dano)');pop(t,'👁️')}if(dg.v<=0){t.fx=t.fx.filter(f=>f!==dg);log('A esquiva de '+C(t).name+' acabou!')}return}
 const fm=t.fx.find(f=>f.k==='fmark');if(fm&&u.side!==t.side){t.fx=t.fx.filter(f=>f!==fm);a=Math.round(a*1.15);log('Follow Me: +15% de dano em '+C(t).name);pop(t,'🎯 +15%')}
 const sh=t.fx.find(f=>f.k==='shield');if(sh&&u.side!==t.side&&t.card!=='lbsans'){t.fx=t.fx.filter(f=>f!==sh);a=Math.round(a*(1-sh.v/100));log('Escudo de '+C(t).name+' reduziu o dano em '+sh.v+'%');pop(t,'🛡️ -'+sh.v+'%')}
 {const pk=G.hk;G.hk=u;try{raw(t,a)}finally{G.hk=pk}}}
function raw(t,a){return guard('raw',()=>_raw(t,a))}
const clubeSide=s=>{const has1=f=>G.units.some(x=>x.side===s&&!x.tf&&f(x));return has1(x=>x.sov&&x.card==='monika')&&has1(x=>x.card==='sayori'||x.card==='sayori2')&&has1(x=>x.card==='yuri')&&has1(x=>x.card==='natsuki')},
 clubeOn=t=>G.mode!=='boss'&&!t.tf&&!has(t,'nullp')&&((t.sov&&t.card==='monika')||['sayori','sayori2','yuri','natsuki'].includes(t.card))&&clubeSide(t.side);
function _raw(t,a){if(t.cage){if(G.abUse)danoGaiola(t,a);return}if(t.card==='papyrus'&&G.units.some(x=>x.side===t.side&&x.card==='sans'))a=Math.round(a*.9);if(has(t,'invinc')){pop(t,'IMUNE');return}if((t.card==='lbsans'&&!G.pierce)||(has(t,'dodge')&&!has(t,'nullp'))){pop(t,t.card==='lbsans'?'IMUNE':'MISS');return}if(clubeOn(t))a=Math.round(a*.9);a=henryIn(t,a);t.hp-=a;pop(t,'-'+a,'#f66');if(t.hp>0&&t.card==='monika'&&!t.egoUsed&&!has(t,'nullp')&&t.hp<150)egoMonika(t);if(t.hp<=0&&G.papy===t&&prender(t))return;if(t.hp<=0&&has(t,'immortal')){t.hp=1;log(C(t).name+' está imortal e não pode ser eliminado')}if(t.hp<=0){if(has(t,'ketchup')){t.hp=1;log('Ketchup: '+C(t).name+' continua vivo')}else die(t)}render()}
function die(t){if(!t||t._dying)return;t._dying=1;try{return guard('die',()=>_die(t))}finally{delete t._dying}}
function _die(t){
 if(t.tf){unbug(t);return}
 if(t.card==='sayori'&&!(G.mode==='boss'&&t.boss==='mini')){t.card='sayori2';t.max=t.hp=500;t.atk=80;t.abs=CARDS.sayori2.abs.slice();t.cd={};pop(t,'FASE 2');sfxAll('xform');log('Sayori entrou na Fase 2!');return}
 if(t.card==='sayori2'&&!G.lw[t.side]){G.lw[t.side]=1;const es=G.units.find(x=>x.sov&&x.side!==t.side);log('Últimas Palavras: 350 de dano ao Soberano');if(es)raw(es,350)}
 if(t.card==='william'||t.card==='springtrap'){const nx=t.card==='william'?'springtrap':'scraptrap',n=CARDS[nx];t.card=nx;t.max=t.hp=n.hp;t.atk=n.atk;t.abs=n.abs.slice();t.cd={};t.fx=[];t.acted=false;pop(t,'🔁 '+n.name);log('I Always Come Back: virou '+n.name);sfxAll('xform');return}
 if(t.card==='scraptrap'){const es=G.units.find(x=>x.sov&&x.side!==t.side);log('Rest in Flames: 200 de dano ao Soberano inimigo');if(es)raw(es,200)}
 if(t.sov){G.over=t.side==='e'?'VITÓRIA!':'DERROTA';if(G.mode==='boss'&&t.boss==='boss')achEmit(BOSS==='monika'?'bossMonika':'bossCybsam',{side:'p'});render();return}
 if(t.card==='sans'&&G.evo&&G.evo[t.side]&&!t.evolved){t.evolved=1;t.card='lbsans';t.hp=t.max=1;t.atk=80;t.abs=C(t).abs.slice();t.fx=[];fxAdd(t,'timed',2);sfxAll('xform');if(!G.units.some(x=>x.side===t.side&&x.card==='gaster')){const g=spawn(t.side,'gaster');if(g)g.fresh=false;log('Last Breath Sans! W.D. Gaster foi invocado')}else log('Last Breath Sans! (Gaster já está em campo)');return}
 sonicKill(t);recDead(t);if(!['sans','lbsans','papyrus','dpap4','gaster'].includes(t.card))sfxAll('die');log(C(t).name+' caiu');kill(t);allyDied(t);sacrifice(t)}
function allyDied(u){if(u.counted)return;u.counted=1;G.units.filter(g=>g.card==='gaster'&&g.side===u.side&&g!==u).forEach(g=>{if((g.fg||0)<3){g.fg=(g.fg||0)+1;log('The Forgotten: Gaster +'+g.fg*10+'% de dano');pop(g,'📜')}})}
function gasterTick(u){u.gb=(u.gb||0)+1;if(u.gb<2)return;if(stunned(u)){u.gb=2;return}const ts=G.units.filter(t=>legal(u,'atk',t));if(!ts.length)return;u.gb=0;const t=pick(ts);sfxAll('gblaster');log('Gaster Blaster dispara em '+C(t).name);proj(u,t,'🔷');hit(u,t,LB_BLASTER)}
function unbug(x){const f=x.tf;Object.assign(x,{card:f.card,side:f.side,hp:f.hp,max:f.max,atk:f.atk,abs:f.abs,fx:f.fx,cd:f.cd,acted:false,fresh:false});delete x.tf;delete x.tfT;log(C(x).name+' voltou do Bug');pop(x,'↩️')}
function tick(u){const bo=pm(u);

 for(const f of u.fx.slice()){
  if(!G.units.includes(u))return;
  if(f.k==='poison'){G.dot=f.by;raw(u,f.v);G.dot=null}if(f.k==='burn')raw(u,Math.round(f.v*(C(u).flam?FLAM:1)));
  
  f.t--;
  if(f.t<=0){u.fx=u.fx.filter(x=>x!==f);
   if(f.k==='dodge')u.fx=u.fx.filter(x=>x.k!=='badtime');
   if(f.k==='manip'&&u.o){u.atk=u.o.atk;u.max=u.o.max}
   if(f.k==='atkup')u.atk-=f.v;
   if(f.k==='timed'){const lb=u.card==='lbsans';kill(u);log(lb?'Last Breath Sans morreu definitivamente':C(u).name+' desapareceu');if(lb)allyDied(u)}}}
 if(u.card==='gaster'&&G.units.includes(u))gasterTick(u);
 if(!G.units.includes(u)||has(u,'nullp'))return;const cc=C(u);if(cc.thorn||cc.ants)passiveStrike(u,cc.thorn||cc.ants);if(cc.recup){if(!u.rcv)healX(u,cc.recup);u.rcv=false}if(cc.bond)bondHeal(u,cc.bond);if(cc.cover)coverShot(u);
 if(cc.healA)G.units.filter(x=>x.side===u.side).forEach(x=>heal(x,Math.round(cc.healA*bo+1e-9)));
 if(cc.dmgS){const es=G.units.find(x=>x.sov&&x.side!==u.side);if(es){log(cc.name+' fere o Soberano inimigo');raw(es,Math.round(cc.dmgS*bo*(G.mk&&G.mk[u.side]>0?.85:1)+1e-9))}}}
/* ===== DAVE / VIC / OZZY / MONIKA FASE 2 ===== */
const alive=(u,id)=>G.units.some(x=>x.side===u.side&&x.card===id),
 metal=u=>C(u).gen==='rm'&&!u.sov&&G.units.some(x=>x.side===u.side&&x.card==='ozzy'&&!has(x,'nullp'))?1.1:1;
function healX(t,a){a=a*(G.bp||1);const s=G.amp;G.amp=1;try{heal(t,a)}finally{G.amp=s}}
const LB_BLASTER=260,FLAM=1.5; // LB_BLASTER: dano único do Gaster Blaster (Last Breath Sans ativo e Gaster passivo); FLAM: Inflamável (prov.)
const soulShield=t=>(G.pets&&G.pets[t.side]==='napsta')||G.units.some(x=>x.side===t.side&&x.card==='puppet'&&!has(x,'nullp'));
function soulHeal(p){log('Cura das Almas: Puppet eliminou uma tropa inimiga');G.units.filter(x=>x.side===p.side).forEach(x=>healX(x,100))}
function freddyTurn(s){G.units.filter(x=>x.side===s&&x.card==='freddy').forEach(f=>{if(G.over||!G.units.includes(f)||has(f,'nullp')||stunned(f))return;log('Freddy: Jumpscare!');sfxAll('scare');G.units.filter(x=>x.side!==s).forEach(t=>{if(G.over||!G.units.includes(t))return;hit(f,t,50)})})}
// Megadeth Forever: +20% de vida máxima enquanto o parceiro está vivo (idempotente; roda antes de cada render)
function syncPartners(){if(!G.cl)G.cl={p:0,e:0};for(const s of['p','e']){const on=clubeSide(s)?1:0;if(on!==G.cl[s]){G.cl[s]=on;log('📚 Clube de Literatura '+(on?'ATIVO':'desativado')+' ('+(s==='p'?'Você':'Bot')+')')}}
 for(const u of G.units){const par=u.card==='dave'?'vic':u.card==='vic'?'dave':null;if(!par)continue;const on=G.units.some(x=>x.side===u.side&&x.card===par);
  if(on&&!u.pbv){const b=Math.round(u.max*.2);u.pbv=b;u.max+=b;u.hp+=b;if(u.o)u.o.max+=b}
  else if(!on&&u.pbv){u.max-=u.pbv;if(u.o)u.o.max-=u.pbv;u.pbv=0;u.hp=Math.min(u.hp,u.max)}}}
// Bat Army: nasce 1 morcego por turno de Ozzy (máx. 3); cada morcego vivo ataca o inimigo de menor vida
function ozzyTurn(s){const oz=G.units.find(x=>x.side===s&&x.card==='ozzy');if(!oz||has(oz,'nullp')||G.over)return;
 const bats=()=>G.units.filter(x=>x.side===s&&x.card==='morcego');
 if(!isBot(s)&&bats().length<3){const b=spawn(s,'morcego');b.fresh=false;log('Bat Army: um morcego nasceu');pop(b,'🦇')}
 for(const b of bats()){if(G.over)break;if(!G.units.includes(b))continue;
  const troops=G.units.filter(x=>x.side!==s&&!x.sov&&x.card!=='lbsans');
  const t=troops.length?alvoFraco(troops):G.units.find(x=>x.sov&&x.side!==s);
  if(!t)break;proj(b,t,'🦇');hit(b,t,100)}}
// Garota Egocêntrica (Monika): uma vez por partida, abaixo de 150 HP
const JUMPSCARE_AUDIO_SRC=''; // ⬅ COLOQUE AQUI o áudio do jumpscare (caminho, URL ou data URI). Vazio = sem som (sem áudio provisório).
function playJumpscare(){if(NET.role==='host')NET.fxq.push(['jump']);if(!JUMPSCARE_AUDIO_SRC){console.info('[jumpscare] áudio ainda não fornecido (JUMPSCARE_AUDIO_SRC vazio).');return}try{const a=new Audio(JUMPSCARE_AUDIO_SRC);const pr=a.play();if(pr&&pr.catch)pr.catch(()=>{})}catch(e){}}
function egoMonika(u){if(u.egoUsed)return;u.egoUsed=1;
 const al=G.units.filter(x=>x.side===u.side&&x!==u&&!x.sov&&!x.tf),sum=al.reduce((a,x)=>a+Math.max(0,x.hp),0);
 al.forEach(x=>{kill(x);allyDied(x)});
 healX(u,Math.round(sum/2));u.hp=Math.min(u.hp,2500,u.max);
 u.ph2=1;if(!u.abs.includes('jumpscare'))u.abs.push('jumpscare');G.p2fx=1;
 log('💔 Garota Egocêntrica: '+al.length+' aliado(s) eliminado(s), Monika recuperou '+Math.round(sum/2)+' HP');pop(u,'💔');bigMsg('💔','red');playJumpscare()}
const FR=['falsity','curiosity','lovity','cruelty','lordverity'];
function alarm(){if(NET.role==='host')NET.fxq.push(['alarm']);try{const c=new(window.AudioContext||window.webkitAudioContext)();for(let i=0;i<6;i++){const o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.value=i%2?660:880;g.gain.value=.15;o.connect(g);g.connect(c.destination);o.start(c.currentTime+i*.35);o.stop(c.currentTime+i*.35+.3)}}catch(e){}}
function bigMsg(t,cls){if(NET.role==='host')NET.fxq.push(['big',t,cls]);const d=document.createElement('div');d.className='big '+(cls||'');d.innerHTML=t;document.body.appendChild(d);document.body.classList.add('shake');setTimeout(()=>{d.remove();document.body.classList.remove('shake')},2800)}
function modalOk(s){if(!G.modal)return;G.modal[s]=true;if(G.modal.p&&G.modal.e){const sd=G.modal.side;G.modal=null;G.arr[sd].stage=1;log('O evento começou...')}render()}
function arrMsg(sk){sfx('warn');if(NET.role==='host')NET.fxq.push(['modal',sk||'']);const d=document.createElement('div');d.id='amsg';d.innerHTML='<img src="'+(SKINMSG[sk]||SPR.msg)+'">';const t0=Date.now();d.onclick=()=>{if(Date.now()-t0<600)return;d.remove();modalOk('p')};document.body.appendChild(d)}
function arrive(v){const c=CARDS.arrival;v.card='arrival';v.max=v.hp=c.hp;v.atk=c.atk;v.abs=c.abs.slice();v.cd={};v.creepy=false;log('☠️ THE ARRIVAL chegou! Verity recuperou toda a vida.');bigMsg('AAAAAAAAAAAAH!!!','scream');setTimeout(()=>bigMsg('☠️ THE ARRIVAL<br>CHEGOU ☠️','red'),1900)}
function verityTurn(s){
 const a=G.arr&&G.arr[s]?G.arr[s]:null;
 if(a&&a.stage===1){a.stage=2;alarm();bigMsg('🚨 ALERTA 🚨','red');log('🚨 Algo está prestes a acontecer...')}
 else if(a&&a.stage===2){a.stage=3;const vv=G.units.find(x=>x.sov&&x.side===s&&x.card==='verity');if(vv&&!G.over)arrive(vv);else log('A transformação foi cancelada')}
 const v=G.units.find(x=>x.sov&&x.side===s&&x.card==='verity');
 if(v&&!has(v,'nullp')){for(let i=0;i<5;i++){const id=FR[G.vseq[s]%5];G.vseq[s]++;if(!onField(s,id)){const f=spawn(s,id);f.fresh=false;log('Seus Amigos: '+C(f).name+' apareceu');
  if(id==='lordverity'&&!G.arr[s]){v.creepy=true;G.arr[s]={side:s,stage:0};if(G.modal)G.arr[s].stage=1;else{G.modal={side:s,p:false,e:!NET.role};arrMsg(v.skin)}}break}}}}
function startTurn(s){if(s==='p')sfx('turn');else if(NET.role==='host')NET.fxq.push(['sfx','turn']);if(TURNING)return;TURNING=1;try{_startTurn(s)}finally{TURNING=0}}
function _startTurn(s){
 G.t=s;G.n++;if(G.mk&&G.mk[s]>0)G.mk[s]--;if(G.realm){if(G.realm.n>=(G.realm.dur||4))endRealm('acabou o tempo');else{G.realm.n++;wallRoll()}}if(s==='p')G.view=G.units.find(x=>x.sov&&x.side==='p')||G.units.find(x=>x.side==='p')||G.view;G.sel=s==='p'&&G.view?{u:G.view}:null;G.place=null;G.el[s]=Math.min(10,G.el[s]+3+elx(s));
 G.limbo=G.limbo.filter(l=>{if(l.u.side!==s&&false)return 1;return 1});
 G.units.filter(u=>u.side===s).forEach(u=>{u.fresh=false;u.acted=false;for(const k in u.cd)u.cd[k]=Math.max(0,u.cd[k]-1);tick(u)});G.boost[s]=Math.max(0,G.boost[s]-1);verityTurn(s);ozzyTurn(s);freddyTurn(s);ringTurn(s);if(s==='p')bacteriaRound();
  petTurn(s);
 render();if(G.over)return;if(s==='e'&&!NET.role)setTimeout(()=>bot().catch(e=>{console.error(e);resetGuards();if(G&&!G.over&&G.t==='e')endTurn()}),0)}
function endTurn(){if(G.over||G.prep)return;if(NET.role==='guest'){NET.send({t:'end'});return}startTurn(G.t==='p'?'e':'p')}
/* ações */
const stunned=u=>!!u.cage||has(u,'stun')||has(u,'soulless');
function legal(u,mode,t){const en=t.side!==u.side;if(t.card==='lbsans'&&en)return false;
 if(mode==='atk')return en&&(!t.sov||!G.units.some(x=>x.side===t.side&&!x.sov&&!x.cage));
 const a=AB[mode];return(a.t==='enemy'?en:a.t==='enemyB'?(en||bearsReady(u,t)):a.t==='enemyU'?en&&!t.sov:a.t==='ally'?!en:false)&&(!a.ok||a.ok(u,t))}
const targets=(u,m)=>G.units.filter(t=>legal(u,m,t));
const canAtk=u=>G.mode!=='sobrev'&&micOk(u)&&!G.rap&&!u.fresh&&!u.acted&&!stunned(u)&&u.atk>0;
const BOTNO=['chibi','ajuda','natsukiChr','yuriChr','hangar','giveLife','joinUs','guardia','protetor','despertar'],isBot=s=>s==='e'&&!NET.role;
function canUse(u,k){const a=AB[k];return !(isBot(u.side)&&BOTNO.includes(k))&&!stunned(u)&&!has(u,'silence')&&G.el[u.side]>=abCost(u,k)&&!(u.cd[k]>0)&&(!a.ok||['self','none'].includes(a.t)&&a.ok(u,u)||!['self','none'].includes(a.t))}
function useAb(u,k,t,x){if(NET.role==='guest'){NET.send({t:'ab',u:u.id,k,tg:t&&t.id,x:(x&&typeof x==='object')?{px:x.px,py:100-x.py}:x});return}const a=AB[k];G.el[u.side]-=abCost(u,k);if(a.cd)u.cd[k]=a.cd;log(C(u).name+' usou '+a.n);sfxAll('cast');if(t&&t!==u){proj(u,t,a.e||'✨');karma(u,t)}G.amp=amp(u.side)*pm(u)*(G.bp||1);G.mamp=metal(u);G.rmul=dmgMul(u);G.rhm=healMul(u);G.miss=null;G.fire=a.fire?1:0;try{a.fn(u,t,x)}finally{G.amp=1;G.mamp=1;G.rmul=1;G.rhm=1;G.fire=0}if(a.soulbreaker&&t&&t!==u&&t.side!==u.side&&G.units.includes(t)&&(G.miss!==t||t.card==='sans'||t.card==='dpap1')&&C(t).soulbound&&!has(t,'soulless')){if(soulShield(t)){log('Proteção das Almas protegeu '+C(t).name+' do Demolidor de Almas');pop(t,'🛡️ Protegido')}else{fxAdd(t,'soulless',9999);log(C(t).name+' ficou Soulless!');if(t.card==='sans'||t.card==='lbsans')achEmit('soulless',{side:t.side});achEmit('soullessAny',{side:t.side});pop(t,'👻 Soulless')}}render()}
function attack(u,t){if(NET.role==='guest'){NET.send({t:'atk',u:u.id,tg:t.id});return}u.acted=true;sfxAll('atk');proj(u,t,'⚔️');karma(u,t);log(C(u).name+' ataca '+C(t).name);if(has(u,'mark')){const m=u.fx.find(f=>f.k==='mark');G.dot=m.by;raw(u,m.v);G.dot=null}if(G.units.includes(u)&&G.units.includes(t)){t.rcv=true;if(!sonicDodge(u,t))hit(u,t,u.atk)}if(u.card==='puppet'&&!t.sov&&!G.units.includes(t)&&G.units.includes(u))soulHeal(u);render()}
const own=u=>u.tf?u.tf.side:u.side,ident=u=>CARDS[u.tf?u.tf.card:u.card].base||(u.tf?u.tf.card:u.card),FREDDY_MAX=3,freddyN=s=>(G.realm&&G.realm.hid?G.units.concat(G.realm.hid):G.units).filter(x=>own(x)===s&&ident(x)==='freddy').length,onField=(s,id)=>(G.realm&&G.realm.hid?G.units.concat(G.realm.hid):G.units).some(u=>!u.clone&&own(u)===s&&ident(u)===id&&u.card!=='gaster');
function isTroop(id){return !!CARDS[id]&&!CARDS[id].sov&&ALLT.includes(id)}
const entraNoVale=id=>id==='cordelius'&&!!G.realm&&(G.realm.kind||'mush')==='mush';
const canSummon=(s,id)=>G.mode==='sobrev'?!!(G.prep&&G.bench[s].includes(id)):(!G.realm||entraNoVale(id))&&G.el[s]>=CARDS[id].cost&&!(isTroop(id)&&G.used&&G.used[s]&&G.used[s][id])&&!G.units.some(x=>x.sov&&x.side===s&&x.ph2)&&!onField(s,id)&&!(G.limbo.some(l=>l.u.side!==s&&l.u.card===id));
function summon(s,id,x,y){if(G.mode==='sobrev')return posicionar(s,id,x,y);if(NET.role==='guest'){NET.send({t:'summon',id,x,y:100-y});return}G.el[s]-=CARDS[id].cost;if(isTroop(id)){G.used=G.used||{p:{},e:{}};G.used[s][id]=1}const u=spawn(s,id);sfxAll('summon');if(x!==undefined){u.x=x;u.y=y}log((s==='p'?'Você':'Bot')+' invocou '+C(u).name);render()}
/* bot */
async function bot(){
 await sleep(700);while(G.modal&&!G.over)await sleep(150);const sh=a=>a.slice().sort(()=>Math.random()-.5);
 const sv=G.units.find(x=>x.sov&&x.side==='e');
 for(const k of sh(sv?sv.abs:[])){if(G.over||G.t!=='e')return;const a=AB[k];if(!canUse(sv,k)||Math.random()>.7)continue;
  if(['self','none'].includes(a.t)){if(!a.ok||a.ok(sv,sv)){useAb(sv,k);await sleep(800)}}else{const ts=targets(sv,k);if(ts.length){useAb(sv,k,pick(ts));await sleep(800)}}}
 for(const id of sh(G.deck.e)){if(G.over||G.t!=='e')return;if(canSummon('e',id)&&Math.random()<.8){summon('e',id);await sleep(600)}}
 for(const u of G.units.filter(x=>x.side==='e')){
  if(G.over)return;while(G.rap)await sleep(200);if(!G.units.includes(u))continue;
  for(const k of sh(u.abs)){const a=AB[k];if(Math.random()<.4&&canUse(u,k)){
   if(['self','none'].includes(a.t)){if(!a.ok||a.ok(u,u)){useAb(u,k);await sleep(600);break}}
   else{const ts=targets(u,k);if(ts.length){useAb(u,k,pick(ts));await sleep(600);break}}}}
  if(G.over)return;
  if(G.units.includes(u)&&canAtk(u)){const ts=targets(u,'atk');if(ts.length){attack(u,pick(ts));await sleep(600)}}}
 while(G.rap)await sleep(200);endTurn()}
/* ===== INTERFACE ===== */
/* ===== LOJA / SKINS / BUFFS / MENU DE CARTA ===== */
const PLATE={odin:"066-odin.webp",nm:"067-nm.webp",mog:"068-mog.webp",peace:"069-peace.webp",white:"070-white.webp",flaming:"071-flaming.webp",fellsans:"072-fellsans.webp",neomonika:"073-neomonika.webp",neosayori:"074-neosayori.webp",lb:"075-lb.webp"};
const SKINSPR={odin:{cordelius:{img:"076-img.png"},lilly:{img:"077-img.png"},trunk:{img:"078-img.png"}},nm:{puppet:{img:"079-img.png"},freddy:{img:"080-img.png"}},mog:{verity:{img:"081-img.png",imgAlt:"081-img.png"},arrival:{img:"082-img.png"},falsity:{img:"083-img.png"},curiosity:{img:"084-img.png"},lovity:{img:"085-img.png"},cruelty:{img:"086-img.png"},lordverity:{img:"087-img.png"}},peace:{vic:{img:"088-img.png"}},white:{vic:{img:"089-img.png"}},flaming:{william:{img:"090-img.png"},springtrap:{img:"091-img.png",imgSL:"092-imgsl.png"},scraptrap:{img:"093-img.png",imgSL:"094-imgsl.png"}},fell:{sans:{img:"095-img.png",imgBT:"096-imgbt.png",imgSL:"097-imgsl.png"}},neo:{monika:{img:"098-img.png",imgP2:"099-imgp2.png"},sayori:{img:"100-img.png"},sayori2:{img:"101-img.png"},yuri:{img:"102-img.png"},natsuki:{img:"103-img.png"}}};
PLATE.nm='104-nm.jpg';PLATE.lb='105-lb.jpg';
PLATE.sec='106-sec.webp';PLATE.xmas='107-xmas.webp';Object.assign(SKINSPR,{"sec": {"puppet": {"img": "108-img.webp"}, "freddy": {"img": "109-img.webp", "imgSL": "110-imgsl.webp"}}, "xmas": {"sam": {"img": "111-img.webp"}, "bear": {"img": "112-img.webp"}, "atrocity": {"img": "113-img.webp"}}});
PLATE.xmas='114-xmas.webp';
const ALT={"np": "115-np.webp", "nf": "116-nf.webp", "nfsl": "117-nfsl.webp", "lb": "118-lb.webp", "gs": "119-gs.webp"};
const SKINCARD={odin:{cordelius:PLATE.odin},nm:{puppet:PLATE.nm},mog:{verity:PLATE.mog},peace:{vic:PLATE.peace},white:{vic:PLATE.white},flaming:{william:PLATE.flaming},sec:{puppet:PLATE.sec},xmas:{sam:PLATE.xmas},fell:{sans:PLATE.fellsans},neo:{monika:PLATE.neomonika,sayori:PLATE.neosayori}};
const SKINS={
 fellsans:{n:'Fell Sans',card:'sans',key:'fell',price:500,plate:PLATE.fellsans,d:'Visual Fell de Sans: troca a carta e os sprites (normal, Bad Time e Soulless). Só muda a aparência.'},
 neomonika:{n:'Neo Monika',card:'monika',key:'neo',price:500,plate:PLATE.neomonika,d:'Visual Neo de Monika (normal e Garota Egocêntrica). Yuri e Natsuki invocadas por ela também ganham o visual Neo. Só muda a aparência.'},
 neosayori:{n:'Neo Sayori',card:'sayori',key:'neo',price:500,plate:PLATE.neosayori,d:'Visual Neo de Sayori (fases 1 e 2). Yuri e Natsuki invocadas por ela (fase 2) também ganham o visual Neo. Só muda a aparência.'},
 peacevic:{n:'Peace Sells Vic',card:'vic',key:'peace',price:500,plate:PLATE.peace,d:'Visual Peace Sells de Vic Rattlehead (placa "For Sale"). Só muda a aparência.'},
 whitevic:{n:'White Album Vic',card:'vic',key:'white',price:500,plate:PLATE.white,d:'Visual White Album de Vic Rattlehead (terno branco em chamas). Só muda a aparência.'},
 odincord:{n:'Cordelius: Lança de Odin',card:'cordelius',key:'odin',price:500,plate:PLATE.odin,d:'Visual Lança de Odin para Cordelius, Lilly e Trunk. Só muda a aparência.'},
 moggity:{n:'Moggity',card:'verity',key:'mog',price:500,plate:PLATE.mog,d:'Visual Moggity para Verity: Verity, os cinco amigos, The Arrival e o aviso da Chegada. Só muda a aparência.'},
 flamingwilliam:{n:'Flaming Springtrap',card:'william',key:'flaming',price:500,plate:PLATE.flaming,d:'Visual em chamas para William Afton, Springtrap e Scraptrap, incluindo os sprites Soulless. Só muda a aparência.'}};
Object.assign(SKINS,{secpuppet:{n:'Security Puppet',card:'puppet',key:'sec',price:500,plate:PLATE.sec,d:'Visual Security Puppet: a Puppet muda de sprite e os Freddys aliados viram Rockstar Freddy (inclusive Soulless). Só muda a aparência.'},
xmassam:{n:'Lil Santa Sam',card:'sam',key:'xmas',price:500,plate:PLATE.xmas,d:'Visual de Natal para Sam, Bear e Atrocity. Só muda a aparência.'}});
const SKINIDS=['sans','monika','sayori','vic','william','verity','puppet','cordelius','sam','senpaiT'];
const PAGES={play:'Partida contra o bot',room:'1v1 Online',deck:'Deck',shop:'Loja',conta:'Conta'};
const BUFFS={lb:{n:'Last Breath Sans',card:'sans',price:1000,plate:PLATE.lb,d:'Com este buff equipado, ao morrer o Sans se transforma em Last Breath Sans (imortal por 2 turnos, sem Esquiva) e invoca W.D. Gaster. Sem o buff equipado, o Sans não se transforma.'},
 nm:{n:'Nightmarionne',card:'puppet',price:1500,plate:PLATE.nm,d:'Buff equipável da Puppet: ela vira a Nightmarionne (visual), com 2.500 de vida e ataque 80. O Freddy da Give Life vira Nightmare Freddy (500 HP) e ela ganha Tentáculos do Pesadelo (6 de elixir: 180 de dano em todas as tropas inimigas e no Soberano inimigo). Pode ser equipado e desequipado.'}};
/* ===== CONTA: progresso salvo, backup e modo desenvolvedor ===== */
const ADM_SALT="uc-18eb1680bc54f3ce",ADM_HASH="2d834ad96d3de40d8a941b54274b66a925fc47ea7e08c0691ab524db3894d693",SIG_SALT="ucs-1c31c13ab1062d01";
function sha256b(m){const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];const l=m.length,nb=((l+9+63)>>6)<<6,b=new Uint8Array(nb);b.set(m);b[l]=0x80;const dv=new DataView(b.buffer);dv.setUint32(nb-4,(l*8)>>>0);dv.setUint32(nb-8,Math.floor(l*8/4294967296));
 const w=new Uint32Array(64),R=(x,n)=>(x>>>n)|(x<<(32-n));
 for(let o=0;o<nb;o+=64){for(let i=0;i<16;i++)w[i]=dv.getUint32(o+i*4);for(let i=16;i<64;i++){const s0=R(w[i-15],7)^R(w[i-15],18)^(w[i-15]>>>3),s1=R(w[i-2],17)^R(w[i-2],19)^(w[i-2]>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)|0}
  let[a,c,d,e,f,g,h,k]=H;for(let i=0;i<64;i++){const S1=R(f,6)^R(f,11)^R(f,25),ch=(f&g)^(~f&h),t1=(k+S1+ch+K[i]+w[i])|0,S0=R(a,2)^R(a,13)^R(a,22),mj=(a&c)^(a&d)^(c&d),t2=(S0+mj)|0;k=h;h=g;g=f;f=(e+t1)|0;e=d;d=c;c=a;a=(t1+t2)|0}
  H=[(H[0]+a)|0,(H[1]+c)|0,(H[2]+d)|0,(H[3]+e)|0,(H[4]+f)|0,(H[5]+g)|0,(H[6]+h)|0,(H[7]+k)|0]}
 const out=new Uint8Array(32),ov=new DataView(out.buffer);H.forEach((x,i)=>ov.setUint32(i*4,x>>>0));return out}
const u8=s=>{const a=[];s=unescape(encodeURIComponent(s));for(let i=0;i<s.length;i++)a.push(s.charCodeAt(i));return Uint8Array.from(a)};
const hex=b=>Array.from(b).map(x=>('0'+x.toString(16)).slice(-2)).join('');
function admHash(n){let h=sha256b(u8(ADM_SALT+'|'+n));const s=u8(ADM_SALT);for(let i=0;i<5000;i++){const m=new Uint8Array(h.length+s.length);m.set(h);m.set(s,h.length);h=sha256b(m)}return hex(h)}
const isAdmin=()=>{try{return localStorage.getItem('uc_adm')===ADM_HASH}catch(e){return false}};
function tryAdmin(code){const n=String(code||'').toLowerCase().replace(/[^a-z0-9]/g,'');if(n&&admHash(n)===ADM_HASH){try{localStorage.setItem('uc_adm',ADM_HASH)}catch(e){return false}return true}return false}
function setAdminOff(){try{localStorage.removeItem('uc_adm')}catch(e){}}
const coinsTxt=()=>isAdmin()?'∞':String(coins());
/* cópia extra no IndexedDB (sobrevive se o localStorage for limpo) + pedido de armazenamento persistente */
const IDB={open(){return new Promise((res,rej)=>{try{const r=indexedDB.open('uc_save',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}})},
 put(k,v){return IDB.open().then(db=>new Promise((res,rej)=>{const tx=db.transaction('kv','readwrite');tx.objectStore('kv').put(v,k);tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error)})).catch(()=>{})},
 get(k){return IDB.open().then(db=>new Promise((res,rej)=>{const r=db.transaction('kv').objectStore('kv').get(k);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})).catch(()=>undefined)}};
let _mt=null;const mirrorSave=()=>{clearTimeout(_mt);_mt=setTimeout(()=>{try{IDB.put('save',saveData())}catch(e){}},300)};
function saveData(){return{v:2,c:Math.max(0,Math.floor(+ST.get('uc_coins',0))||0),i:inv(),e:eq()}}
function applySave(s){if(!s||typeof s!=='object')return false;const i=inv(),e=eq();const si=s.i||{};Object.keys(si.skins||{}).forEach(k=>{if(SKINS[k]&&si.skins[k])i.skins[k]=1});Object.keys(si.buffs||{}).forEach(k=>{if(BUFFS[k]&&si.buffs[k])i.buffs[k]=1});if(si.ach)i.ach={...si.ach,...i.ach};for(const k in si.prog||{}){(i.prog=i.prog||{})[k]=Math.max(i.prog[k]||0,si.prog[k])}if(i.rep===undefined&&si.rep!==undefined)i.rep=si.rep;ST.set('uc_inv',i);
 ST.set('uc_coins',Math.max(coinsRaw(),Math.max(0,Math.floor(+s.c||0))));const se=s.e||{};
 for(const id of SKINIDS){const sid=se[id];if(sid&&SKINS[sid]&&SKINS[sid].card===id&&i.skins[sid])e[id]=sid}
 e.lb=!!(se.lb&&i.buffs.lb);e.mvs=!!(se.mvs&&i.buffs.mvs);if(typeof se.nm==='boolean'&&e.nm===undefined)e.nm=se.nm;for(const k in si.pets||{})if(PETS[k]&&si.pets[k]){i.pets=i.pets||{};i.pets[k]=1}ST.set('uc_inv',i);if(typeof se.pet==='string'&&e.pet===undefined&&(se.pet===''||hasPet(se.pet)))e.pet=se.pet;ST.set('uc_eq',e);return true}
const coinsRaw=()=>Math.max(0,Math.floor(+ST.get('uc_coins',0))||0);
function restoreSave(){try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}IDB.get('save').then(s=>{const empty=['uc_coins','uc_inv','uc_eq'].every(k=>{try{return localStorage.getItem(k)==null}catch(e){return true}});if(empty&&s)applySave(s);else if(!empty)mirrorSave()}).catch(()=>{})}
function exportCode(){const p=btoa(JSON.stringify(saveData()));return'UCSAVE2.'+p+'.'+hex(sha256b(u8(SIG_SALT+p))).slice(0,16)}
function importCode(str){try{const m=String(str||'').trim().match(/UCSAVE2\.([A-Za-z0-9+\/=]+)\.([0-9a-f]{16})/);if(!m)return'❌ Código inválido: cole o código completo que começa com UCSAVE2.';
 if(hex(sha256b(u8(SIG_SALT+m[1]))).slice(0,16)!==m[2])return'❌ Código corrompido ou alterado.';const s=JSON.parse(atob(m[1]));if(!applySave(s))return'❌ Não foi possível ler o código.';mirrorSave();return'✅ Progresso importado! Itens somados, moedas = o maior valor, equipamentos restaurados.'}catch(e){return'❌ Código inválido.'}}
function dlSave(){try{const b=new Blob([exportCode()],{type:'text/plain'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='missionverse-progresso.txt';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}catch(e){}}
function copyCode(){const t=$('#svout');let ok=false;try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(exportCode());ok=true}}catch(e){}if(!ok&&t){try{t.select();ok=document.execCommand('copy')}catch(e){}}return ok}
function contaUI(msg){VIEW={t:'conta'};if(!msg)$('#menu').scrollTop=0;$('#mbody').innerHTML='<div class="shop"><h2>👤 Conta</h2><p class="coins">🪙 <b>'+coinsTxt()+'</b> moedas</p>'+(msg?'<p class="msg">'+msg+'</p>':'')+contaHTML()+'</div>'}
function contaHTML(){const adm=isAdmin();
 return`<div class="irow" style="flex-direction:column;align-items:stretch"><b>💾 Progresso da conta</b><small>Moedas, skins, buffs e equipamentos ficam salvos neste aparelho e continuam quando o jogo é atualizado, desde que você abra o jogo no mesmo navegador e no mesmo lugar de antes. Como não existe servidor, um celular não vê o progresso do outro automaticamente: use o código abaixo para passar o progresso para outro celular ou para recuperar depois de limpar os dados do navegador.</small><textarea id="svout" readonly rows="3" style="width:100%;box-sizing:border-box;font-size:11px">${exportCode()}</textarea><div><button data-cpy="1">📋 Copiar código</button> <button data-dl="1">⬇️ Baixar arquivo</button></div><small>Para restaurar: cole o código aqui (ou carregue o arquivo salvo).</small><textarea id="svin" rows="3" style="width:100%;box-sizing:border-box;font-size:11px" placeholder="UCSAVE2...."></textarea><div><button data-imp="1">⬆️ Importar código</button> <label class="filebtn">📂 Carregar arquivo<input id="upl" type="file" accept=".txt,.json" style="display:none"></label></div></div>`+
 `<div class="irow" style="flex-direction:column;align-items:stretch"><b>🛠️ Modo desenvolvedor</b>${adm?'<small>✅ Ativo neste aparelho: moedas infinitas.</small><div><button data-admoff="1">Desativar</button></div>':'<small>Código secreto do desenvolvedor (libera moedas infinitas só neste aparelho).</small><input id="admin" type="password" autocomplete="off" placeholder="código" style="width:100%;box-sizing:border-box;padding:6px"><div><button data-adm="1">Ativar</button></div>'}</div>`}

const MEM={},ST={get(k,df){try{const v=JSON.parse(k in MEM?MEM[k]:localStorage.getItem(k));return v==null?df:v}catch(e){return df}},set(k,v){const j=JSON.stringify(v);try{localStorage.setItem(k,j);delete MEM[k]}catch(e){MEM[k]=j}mirrorSave()}};
const coins=()=>isAdmin()?1e9:coinsRaw(),setCoins=n=>{if(isAdmin())return;ST.set('uc_coins',Math.max(0,Math.floor(n)))},addCoins=n=>{if(isAdmin())return;setCoins(coinsRaw()+n)};
const inv=()=>{const i=ST.get('uc_inv',null)||{};i.skins=i.skins||{};i.buffs=i.buffs||{};return i},eq=()=>ST.get('uc_eq',null)||{};
function loadout(){const i=inv(),e=eq(),o={sans:'',monika:'',sayori:'',vic:'',william:'',verity:'',puppet:'',cordelius:'',sam:'',senpaiT:'',lb:false};for(const id of SKINIDS){const sid=e[id];if(sid&&SKINS[sid]&&SKINS[sid].card===id&&i.skins[sid])o[id]=SKINS[sid].key}o.lb=!!(e.lb&&i.buffs.lb);o.cybersam=!!(e.cybersam&&i.buffs.cybersam);if(i.buffs.nm&&e.nm!==false){o.nmsec=o.puppet==='sec';o.puppet='nm'}return o}
const cleanEq=x=>{x=x&&typeof x==='object'?x:{};return{mvs:!!x.mvs,senpaiT:x.senpaiT==='doki'?'doki':'',sans:x.sans==='fell'||x.sans==='dust'||x.sans==='geno'||x.sans==='paradox'?x.sans:'',monika:x.monika==='neo'?'neo':'',sayori:x.sayori==='neo'?'neo':'',vic:x.vic==='peace'||x.vic==='white'?x.vic:'',william:x.william==='flaming'?'flaming':'',verity:x.verity==='mog'?'mog':'',nmsec:x.nmsec===true,puppet:x.puppet==='nm'||x.puppet==='sec'?x.puppet:'',sam:x.sam==='xmas'?'xmas':'',cordelius:x.cordelius==='odin'?'odin':'',lb:x.lb===true,cybersam:x.cybersam===true,disbelief:x.disbelief===true,dbAch:x.dbAch===true}};
const selKey=id=>id==='papyrus'&&loadout().disbelief?'db':id==='sans'&&loadout().lb?'lbb':id==='puppet'&&eqKey(id)==='nm'?'nm':''; /* skins não mudam o ícone de seleção */
const eqKey=id=>id==='sam'&&loadout().cybersam?'cyb':SKINIDS.includes(id)?loadout()[id]:'';
function buy(kind,id){const it=(kind==='skin'?SKINS:BUFFS)[id],i=inv();if(!it)return'Item inexistente.';const bag=kind==='skin'?i.skins:i.buffs;if(bag[id])return'Você já tem este item.';if(coins()<it.price)return'Moedas insuficientes ('+coins()+'/'+it.price+').';setCoins(coins()-it.price);bag[id]=1;ST.set('uc_inv',i);return''}
function toggleEq(kind,id){const i=inv(),e=eq();if(kind==='skin'){const it=SKINS[id];if(!it||!i.skins[id])return;e[it.card]=e[it.card]===id?'':id}else{if(!BUFFS[id]||!i.buffs[id]||BUFFS[id].perm)return;e[id]=!isEq('buff',id)}ST.set('uc_eq',e)}
const isEq=(kind,id)=>{const e=eq();return kind==='skin'?e[SKINS[id].card]===id:id==='nm'?e.nm!==false:!!e[id]};
const skSpr=(id,key)=>(key&&SKINSPR[key]&&SKINSPR[key][id])||null;
const spriteOf=(id,key)=>{const s=skSpr(id,key);return(s&&s.img)||CARDS[id].img};
function spriteFor(u){if(u.alt==='sec'&&u.skin==='nm'){if(u.card==='puppet')return ALT.np;if(u.card==='freddy')return has(u,'soulless')?ALT.nfsl:ALT.nf}if(u.skin==='fell'&&u.card==='lbsans')return ALT.lb;if(u.skin==='fell'&&u.card==='gaster')return ALT.gs;if(u.card==='henry'&&u.fused)return SPR.ellry;const c=C(u),s=skSpr(u.card,u.skin),k=s?Object.assign({},c,s):c;return(u.ph2&&k.imgP2)||(has(u,'soulless')&&k.imgSL)||(has(u,'badtime')&&k.imgBT)||(u.creepy&&k.imgAlt)||k.img}
function cardHTML(id,w,skin){if(id==='papyrus'&&skin==='db')return`<img class="cimg" src="${CARDS.dpap1.card}" style="width:${w}px">`;const c=CARDS[id],pl=skin&&SKINCARD[skin]&&SKINCARD[skin][id];if(skin==='mvs'&&(id==='monika'||id==='senpai'))return`<img class="cimg" src="${MVS.card}" style="width:${w}px">`;
 
 if(skin==='lbb'&&(id==='sans'||id==='lbsans'))return`<img class="cimg" src="${PLATE.lb}" style="width:${w}px">`;if(skin==='nm'&&id==='puppet')return`<img class="cimg" src="${PLATE.nm}" style="width:${w}px">`;
 if(pl&&(skin==='cyb'||skin==='doki'))return`<img class="cimg" src="${pl}" style="width:${w}px">`;
 if(c.card)return`<img class="cimg" src="${c.card}" style="width:${w}px">`;
 const im=spriteOf(id,skin);
 return`<div class="card" style="width:${w}px;font-size:${w/11}px"><div class="cn">${c.name}</div><div class="art">${im?`<img src="${im}">`:c.emoji}</div><div class="st">❤️${c.hp} ⚔️${c.atk}<br>${c.sov?'Soberano':'Tropa'}</div></div>`}
/* ===== SONIC / NIGHTMARIONNE / MOGGITY ===== */
const VGRP={falsity:'verity',curiosity:'verity',lovity:'verity',cruelty:'verity',lordverity:'verity',lilly:'cordelius',trunk:'cordelius',bear:'sam',atrocity:'sam'};
const SKINMSG={mog:"120-mog.jpg"},RINGIMG="121-ringimg.png",RSEEN={};
const isSon=u=>u.card==='sonic'||u.card==='supersonic';
const uname=u=>u.alt==='sec'&&u.skin==='nm'&&(u.card==='puppet'||u.card==='freddy')?(u.card==='puppet'?'Nightmare Security Puppet':'Nightmare Rockstar Freddy'):u.skin==='sec'&&u.card==='freddy'?'Rockstar Freddy':u.fused&&u.card==='henry'?'Ellry':u.skin==='nm'?(u.card==='puppet'?'Nightmarionne':u.card==='freddy'?'Nightmare Freddy':C(u).name):C(u).name;
function goSuper(u){if(u.card!=='sonic')return;const c=CARDS.supersonic,gain=c.hp-u.max;u.card='supersonic';u.max=c.hp;u.hp=Math.min(u.max,u.hp+gain);u.atk=Math.round(u.atk*1.5);u.abs=c.abs.slice();pop(u,'⭐ SUPER SONIC','#fd0');sfxAll('xform');log('⭐ Sonic virou SUPER SONIC!');bigMsg('⭐ SUPER SONIC ⭐','red')}
function sonicKill(t){const k=G.hk;if(!k||k.card!=='sonic'||!G.units.includes(k)||t.side===k.side||t.max<200)return;k.kc=(k.kc||0)+1;pop(k,'⚡ '+k.kc+'/7');log('Sonic finalizou '+C(t).name+' ('+k.kc+'/7)');if(k.kc>=7)goSuper(k)}
function sonicDodge(u,t){if(!isSon(t)||t.side===u.side||has(t,'nullp'))return false;if(Math.random()<(t.card==='supersonic'?.075:.05)){log('💨 '+C(t).name+' desviou do ataque!');pop(t,'💨 Desviou!');sfx('miss');return true}return false}
function ringTurn(s){G.ring=null;if(!G.units.some(u=>u.side===s&&!u.tf&&isSon(u))||Math.random()>=.25)return;
 if(s==='e'&&!NET.role){G.el.e=Math.min(10,G.el.e+1);log('💍 O bot coletou uma Ring (+1 elixir)');return}
 G.ring={id:Math.random().toString(36).slice(2,10),side:s,x:R(14,84),y:R(22,80)}}
function giveRing(side,id){if(!G||G.over||!G.ring||G.ring.id!==id||G.ring.side!==side)return;G.ring=null;G.el[side]=Math.min(10,G.el[side]+1);if(side==='p')sfx('ring');else if(NET.role==='host')NET.fxq.push(['sfx','ring']);log('💍 Ring coletada: +1 de elixir e +25 moedas');if(side==='p')addCoins(25);else if(NET.role==='host'&&NET.up)NET.send({t:'coins',n:25,rid:id});render()}
function collectRing(id){if(!G||G.over||!id)return;if(NET.role==='guest'){NET.send({t:'ring',id});return}giveRing('p',id)}
function renderRings(){const e=$('#rings');if(!e)return;const r=G&&G.ring&&G.ring.side==='p'&&!G.over?G.ring:null,cur=e.dataset.id||'';if(!r){if(cur){e.innerHTML='';e.dataset.id=''}return}if(cur===r.id)return;e.dataset.id=r.id;e.innerHTML='<img class="ring" data-id="'+r.id+'" src="'+RINGIMG+'" style="left:'+r.x+'%;top:'+r.y+'%">'}
/* ===== CORDELIUS / REINO DOS COGUMELOS ===== */
const allU=()=>G.realm&&G.realm.hid?G.units.concat(G.realm.hid):G.units;
const stacksOf=s=>{let n=0;allU().forEach(x=>{if(x.side===s&&x.card==='trunk')n+=x.stk||0});return n};
const inRealm=u=>!!(G.realm&&G.realm.by!=='henry'&&G.realm.cid===u.id);
const dmgMul=u=>(u.card==='cordelius'?1+(inRealm(u)?.15:0)+.05*stacksOf(u.side):(G.realm&&G.realm.by!=='henry'&&u.id===G.realm.tid?.85:1))*(u.fused?1.1:1);
const healMul=u=>(u.card==='cordelius'?1+(inRealm(u)?.15:0):(G.realm&&G.realm.by!=='henry'&&u.id===G.realm.tid?.85:1))*(u.fused?1.1:1);
function startRealm(u,t){if(G.realm||!G.units.includes(u)||!G.units.includes(t)||t.side===u.side)return;
 const ord=G.units.slice(),hid=G.units.filter(x=>x!==u&&x!==t&&!(x.card==='lilly'&&x.side===u.side&&!x.tf));
 G.units=G.units.filter(x=>!hid.includes(x));G.realm={side:u.side,cid:u.id,tid:t.id,hid,ord,n:0,by:'cordelius',tmp:[]};if(t.card==='henry')henryEnter(t);G.sel=null;G.place=null;
 if(!G.units.includes(G.view))G.view=u;
 log('🍄 Reino dos Cogumelos! Na arena só restam Cordelius'+(G.units.some(x=>x.card==='lilly'&&x.side===u.side)?', Lilly':'')+' e '+C(t).name);
 bigMsg('🍄 REINO DOS COGUMELOS 🍄','');sfxAll('reinoc');render()}
function endRealm(why){const R_=G.realm;if(!R_)return;G.realm=null;const tmp=R_.tmp||[];G.units=G.units.filter(x=>!tmp.includes(x));let keepV=G.units.slice();
 if(R_.trap&&keepV.some(x=>x.id===R_.cid)){const t=keepV.find(x=>x.id===R_.tid);if(t&&t.boss!=='boss'){keepV=keepV.filter(x=>x!==t);log('⛓️ '+C(t).name+' ficou preso para sempre em The Wall');if(t.sov)G.over=t.side==='p'?'DERROTA':'VITÓRIA!'}}
 const all=R_.ord.filter(x=>R_.hid.includes(x)||keepV.includes(x));keepV.concat(R_.hid).forEach(x=>{if(!all.includes(x))all.push(x)});G.units=all;
 if(R_.pos)all.forEach(x=>{if(R_.pos[x.id]){x.x=R_.pos[x.id][0];x.y=R_.pos[x.id][1]}});
 if(!G.units.includes(G.view))G.view=G.units.find(x=>x.sov&&x.side==='p')||G.units.find(x=>x.side==='p')||G.units[0];
 log('🌀 A dimensão terminou ('+why+'). As cartas voltaram à arena');sfxAll('xform');render()}
function alvoFraco(l){const sans=x=>x.card==='sans'||x.card==='lbsans',outras=l.some(x=>!x.sov&&!sans(x));let p=l.filter(x=>outras?!sans(x):!x.sov);if(!p.length)p=l;return p.length?p.reduce((m,x)=>x.hp<m.hp?x:m):undefined}
function passiveStrike(u,a){const es=G.units.filter(x=>x.side!==u.side&&!x.tf);if(!es.length)return;const t=alvoFraco(es);
 log(C(u).name+' atinge '+C(t).name+' (inimigo com menos vida)');G.pierce=1;try{proj(u,t,u.card==='lilly'?'🌵':'🐜');hit(u,t,a)}finally{G.pierce=0}}
/* ===== SAM / BEAR / ATROCITY ===== */
const bearN=s=>allU().filter(x=>own(x)===s&&(x.card==='bear'||x.card==='atrocity')).length,atroN=s=>allU().filter(x=>own(x)===s&&x.card==='atrocity').length,bearsReady=(u,t)=>t.card==='bear'&&t.side===u.side&&(G.mode==='sobrev'||bearN(u.side)===3)&&atroN(u.side)===0;
const deadList=s=>(G.dead&&G.dead[s]||[]).filter(d=>!onField(s,d.card));
function recDead(t){if(!G.dead)return;const id=ident(t);if(!ALLT.includes(id)||id==='sam'||has(t,'timed')||t.tf||t.tmp)return;G.dead[t.side].push({rid:++G.rseq,card:id,name:CARDS[id].name})}
function sacrifice(t){if(t.card!=='bear'&&t.card!=='atrocity')return;G.units.filter(x=>x.side===t.side&&x.card==='sam'&&x.hp>0&&!has(x,'nullp')).forEach(s=>{healX(s,80);log('Sacrifício: Sam recuperou 80 HP');pop(s,'🧸 +80')})}
function toAtrocity(b){if(!G.units.includes(b)||b.card!=='bear')return;const x=b.x,y=b.y,side=b.side;kill(b);const f=spawn(side,'atrocity');if(!f)return;f.x=x;f.y=y;f.fresh=false;log("Who's Gonna Know?: um Bear virou ATROCITY!");pop(f,'🔥 ATROCITY','#f60');bigMsg('🔥 ATROCITY 🔥','red');sfxAll('xform')}
function pickDead(u){const L=deadList(u.side);if(!L.length)return;if(L.length===1){useAb(u,'violaxum',u,L[0].rid);return}
 const d=document.createElement('div');d.id='vio';d.style.cssText='position:fixed;inset:0;z-index:400;background:#000d;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:16px;color:#fff';
 d.innerHTML='<b style="font-size:18px">⚰️ Violaxum: quem volta?</b>'+L.map(r=>'<button data-r="'+r.rid+'" style="width:min(300px,85%);padding:10px">'+(CARDS[r.card].emoji||'')+' '+r.name+'</button>').join('')+'<button data-r="x" style="width:min(300px,85%);padding:10px">Cancelar</button>';
 d.onclick=e=>{const b=e.target.closest('button');if(!b)return;d.remove();if(b.dataset.r!=='x')useAb(u,'violaxum',u,+b.dataset.r)};document.body.appendChild(d)}
function placeAt(f,side,x){if(!f||!x||typeof x!=='object'||!isFinite(x.px)||!isFinite(x.py))return;f.x=Math.min(90,Math.max(10,+x.px));f.y=side==='p'?Math.min(88,Math.max(57,+x.py)):Math.min(43,Math.max(12,+x.py))}
const SUMNAME={natsukiChr:'Natsuki',yuriChr:'Yuri',guardia:'Lilly',protetor:'Trunk',despertar:'Bear',giveLife:'Freddy',chibi:'Chibi Mini Sayori',ajuda:'a invocação aleatória'};
['natsukiChr','yuriChr','guardia','protetor','despertar','giveLife','chibi','ajuda'].forEach(k=>{if(AB[k])AB[k].place=1});
/* ===== INTRODUÇÃO DOS SOBERANOS ===== */
const INTRO={monika:"122-monika.jpg",verity:"123-verity.jpg",ozzy:"124-ozzy.jpg",puppet:"125-puppet.jpg",puppetnm:"126-puppetnm.jpg"};
let INTROT=[],LASTGID='';
const introFor=u=>u?(u.duo?INTRO.mvs:u.card==='puppet'&&u.skin==='nm'?INTRO.puppetnm:INTRO[u.card]):null;
function endIntro(){INTROT.forEach(clearTimeout);INTROT=[];const el=$('#intro');if(el){el.classList.remove('on');$('#introin').innerHTML=''}}
function playIntro(){if(window.UC_NOINTRO||!G)return;endIntro();
 const first=NET.role==='guest'?'e':'p',second=first==='p'?'e':'p',sv=s=>G.units.find(u=>u.sov&&u.side===s),a=introFor(sv(first)),b=introFor(sv(second));if(!a||!b)return;
 const el=$('#intro'),box=$('#introin'),step=(ms,fn)=>INTROT.push(setTimeout(fn,ms));el.classList.add('on');el.onclick=endIntro;
 box.innerHTML='<img class="ic" src="'+a+'">';
 step(2300,()=>{box.innerHTML='<div class="vs">VS</div>';sfx('warn')});
 step(3500,()=>{box.innerHTML='<img class="ic" src="'+b+'">'});
 step(5800,()=>{box.innerHTML='<div class="duo"><img class="l" src="'+a+'"><div class="vs">VS</div><img class="r" src="'+b+'"></div>';sfx('xform')});
 step(8700,endIntro)}
/* ===== HENRY STICKMIN / DIMENSÕES / BACTÉRIA ===== */
const DIMBG={back:"127-back.jpg",wall:"128-wall.jpg",sky:"129-sky.jpg"};
const DIMS={enemy:{n:'CAMPO INIMIGO',dur:2},mush:{n:'REINO DOS COGUMELOS',dur:6},back:{n:'BACKROOMS',dur:6},wall:{n:'THE WALL',dur:6},sky:{n:'CÉU',dur:6},jump:{n:'MONIKA JUMPSCARE!',dur:6}};
const SKYGOOD=['sans','sayori','dave','vic','sonic','cordelius'];
const ARSENAL=[[5,450],[20,200],[45,100],[70,80],[90,50],[100,'heal']]; // limites acumulados (%): 5,15,25,25,20,10
function arsenalRoll(r){for(const e of ARSENAL)if(r*100<e[0])return e[1];return'heal'}
const SUMMONABLES=[{id:'natsuki'},{id:'yuri'},{id:'falsity'},{id:'curiosity'},{id:'lovity'},{id:'cruelty'},{id:'lordverity'},{id:'morcego'},{id:'freddy'},{id:'freddy',nm:1,name:'Nightmare Freddy'},{id:'gaster'},{id:'alien'},{id:'lilly'},{id:'trunk'},{id:'bear'},{id:'atrocity'},{id:'panpa'},{id:'ellie'},{id:'bacteria'}];
function canSum(side,e){const id=e.id;if(id==='freddy')return freddyN(side)<FREDDY_MAX;if(id==='bear')return bearN(side)<3;if(id==='atrocity')return atroN(side)<1&&bearN(side)<3;if(id==='bacteria')return!allU().some(x=>x.card==='bacteria');if(id==='gaster')return!allU().some(x=>x.card==='gaster'&&own(x)===side);if(id==='morcego')return true;return!onField(side,id)}
const availSummons=side=>SUMMONABLES.filter(e=>canSum(side,e));
function makeSummon(side,e,x){let f;if(e.id==='bacteria'){f=spawn('n','bacteria');if(f){f.x=R(30,70);f.y=R(44,56)}}else{f=spawn(side,e.id);if(f){placeAt(f,side,x);if(e.nm){f.skin='nm';f.hp=f.max=500}}}if(f)f.fresh=false;return f}
function henryEnter(h){if(!h||h.card!=='henry')return;h.prof=h.prof||0;if(h.prof>=3)return;h.prof++;if(Math.random()<.5){h.dmgB=(h.dmgB||0)+1;log('🌀 Profissional do Teletransporte: Henry ganhou +10% de dano ('+h.dmgB*10+'% no total)');pop(h,'🌀 +10% dano')}else{h.resB=(h.resB||0)+1;log('🌀 Profissional do Teletransporte: Henry ganhou +10% de resistência ('+h.resB*10+'% no total)');pop(h,'🌀 +10% resist.')}}
function henryIn(t,a){if(t.card!=='henry')return a;if(G.realm&&G.realm.kind==='enemy'&&G.realm.cid===t.id)a=Math.round(a*1.1);if(t.resB)a=Math.round(a*(1-.1*t.resB));if(a>=t.hp&&(t.mf||0)<2&&Math.random()<.5){t.mf=(t.mf||0)+1;a=Math.max(0,t.hp-1);log('🎲 Missão Fracassada...? Henry sobreviveu com 1 HP! ('+t.mf+'/2)');pop(t,'🎲 1 HP!')}return a}
function startHenryRealm(h,t,force){if(G.realm||!G.units.includes(h)||!G.units.includes(t)||t.side===h.side||t.side==='n')return;
 const kind=force||pick(Object.keys(DIMS)),keep=[h,t];
 if(kind==='mush')G.units.forEach(x=>{if((x.card==='cordelius'||x.card==='lilly')&&!keep.includes(x)&&!x.tf)keep.push(x)});
 const ord=G.units.slice(),hid=G.units.filter(x=>!keep.includes(x)),pos={};keep.forEach(x=>{pos[x.id]=[x.x,x.y]});
 G.units=G.units.filter(x=>keep.includes(x));
 const R_=G.realm={side:h.side,cid:h.id,tid:t.id,hid,ord,n:0,dur:DIMS[kind].dur,kind,by:'henry',tmp:[],pos},mine=h.side==='p';
 if(kind==='enemy'){h.x=35;h.y=mine?28:72;t.x=65;t.y=mine?20:80}else if(kind!=='mush'){h.x=32;h.y=mine?72:28;t.x=68;t.y=mine?28:72}
 R_.spawning=1;
 try{
  if(kind==='back'){const b=spawn('n','bacteria');if(b){b.x=50;b.y=50;b.fresh=false;b.tmp=1;R_.tmp.push(b)}}
  if(kind==='wall'){[['ellie',18],['panpa',82]].forEach(a=>{const f=spawn(h.side,a[0]);if(f){f.x=a[1];f.y=mine?80:20;f.fresh=false;f.tmp=1;R_.tmp.push(f)}})}
  if(kind==='sky'){const seen={};const L=[].concat(G.dead.p,G.dead.e).filter(r=>SKYGOOD.includes(r.card)&&!seen[r.card]&&(seen[r.card]=1)&&Math.random()<.5);
   L.forEach((r,i)=>{const f=spawn(h.side,r.card);if(f){f.x=14+(L.length>1?i*72/(L.length-1):36);f.y=mine?R(62,80):R(20,38);f.fresh=false;f.tmp=1;R_.tmp.push(f)}})}
 }finally{R_.spawning=0}
 G.sel=null;G.place=null;if(!G.units.includes(G.view))G.view=h;
 henryEnter(h);log('🌀 Teletransportador! Henry e '+C(t).name+' foram para: '+DIMS[kind].n);bigMsg('🌀 '+DIMS[kind].n+' 🌀','');sfxAll('xform');render()}
function wallRoll(){const R_=G.realm;if(!R_||R_.kind!=='wall'||R_.rolled||R_.n!==R_.dur-1)return;R_.rolled=1;if(Math.random()>=.5)return;const h=G.units.find(x=>x.id===R_.cid),el=G.units.find(x=>x.card==='ellie'&&R_.tmp.includes(x));if(!h||!el)return;
 h.fused=1;h.max=1000;h.hp=Math.min(1000,h.hp+150);kill(el);log('💞 Ellry! Henry e Ellie se fundiram (1000 HP máx., habilidades +10%)');pop(h,'💞 ELLRY');bigMsg('💞 ELLRY 💞','');sfxAll('xform')}
function bacteriaRound(){const bs=G.units.filter(x=>x.card==='bacteria');if(!bs.length||G.over)return;
 bs.forEach(b=>{if(!G.units.includes(b)||G.over)return;log('☣️ Bactéria: Presença Aterrorizante! (250 de dano em todos)');G.units.filter(x=>x!==b&&x.card!=='bacteria').forEach(t=>{if(G.over||!G.units.includes(t))return;raw(t,250)})})}
function coverShot(u){const es=G.units.filter(x=>x.side!==u.side&&x.side!=='n'&&!x.tf);if(!es.length)return;const t=alvoFraco(es);log(C(u).name+' dispara contra '+C(t).name+' (Tiro de Cobertura)');proj(u,t,'🔫');hit(u,t,100);
 const R_=G.realm;if(R_&&R_.kind==='wall'&&R_.tmp.includes(u)&&t.id===R_.tid&&!R_.trap&&G.units.includes(t)&&Math.random()<.10){R_.trap=true;log('⛓️ Algema! '+C(t).name+' está preso para sempre em The Wall');pop(t,'⛓️ PRESO')}}
function bondHeal(u,a){G.units.filter(x=>x.side===u.side&&(x.card==='henry'||x.card==='panpa')).forEach(x=>{healX(x,a);pop(x,'💞 +'+a)})}
/* ===== TELAS DE DERROTA E VITÓRIA ===== */
const DEFEAT={monika:"130-monika.jpg",verity:"131-verity.jpg",ozzy:"132-ozzy.jpg",puppet:"133-puppet.jpg",puppetnm:"134-puppetnm.jpg"},VICT={monika:"135-monika.jpg",verity:"136-verity.jpg",ozzy:"137-ozzy.jpg",puppet:"138-puppet.jpg",puppetnm:"139-puppetnm.jpg"};
let ENDING=false,ENDGID='',ENDT=[];
const endArt=(kind,sv)=>{if(!sv)return null;const k=sv.card==='puppet'&&sv.skin==='nm'?'puppetnm':sv.card;return(kind==='win'?VICT:DEFEAT)[k]||null};
function stopEnding(){ENDT.forEach(clearTimeout);ENDT=[];ENDING=false;const el=$('#ending');if(el){el.classList.remove('on');$('#endingin').innerHTML=''}}
function playEnding(){if(window.UC_NOINTRO||!G||!G.over||!G.sovs)return false;
 const winSide=G.over==='VITÓRIA!'?'p':'e',loseSide=winSide==='p'?'e':'p',lose=endArt('lose',G.sovs[loseSide]),win=endArt('win',G.sovs[winSide]);if(!lose||!win)return false;
 const el=$('#ending'),box=$('#endingin');stopEnding();ENDING=true;el.classList.add('on');
 let stage=0;const show=(src,snd)=>{box.innerHTML='<img class="ic" src="'+src+'">';sfx(snd)},done=()=>{stopEnding();render()},
  next=()=>{ENDT.forEach(clearTimeout);ENDT=[];stage++;if(stage===1)go1();else done()},
  go0=()=>{show(lose,'sad');ENDT.push(setTimeout(next,4400))},go1=()=>{show(win,'happy');ENDT.push(setTimeout(next,4800))};
 el.onclick=next;go0();return true}
/* ===== PETS ===== */
const PETIMG={"pea": "140-pea.webp", "chao": "141-chao.webp", "helpy": "142-helpy.webp", "temmie": "143-temmie.webp", "dog": "144-dog.webp"},PETSPR={"pea": "145-pea.webp", "chao": "146-chao.webp", "helpy": "147-helpy.webp", "temmie": "148-temmie.webp", "dog": "149-dog.webp"};
const PETS={pea:{n:'Disparervilha',r:'Comum',c:'#aaa',price:0,a:'Disparo de Ervilhas',d:'Passiva: a cada turno seu, causa 30 de dano à tropa inimiga com menos vida.'},
chao:{n:'Chao',r:'Incomum',c:'#5d5',price:250,a:'Carinho do Chao',d:'Passiva: a cada turno seu, 30% de chance de curar 60 de vida da tropa aliada com menos vida.'},
helpy:{n:'Helpy',r:'Raro',c:'#59f',price:500,a:'Bônus de Serviço',d:'Passiva: a cada turno seu, 25% de chance de conceder +1 elixir (máx. 10).'},
napsta:{n:'Napstablook',r:'Raro',c:'#59f',price:0,a:'Protetor das Almas',d:'Passiva: suas tropas aliadas Soulbound não sofrem o efeito do Demolidor de Almas (não ficam Soulless).'},
temmie:{n:'Temmie',r:'Épico',c:'#b6f',price:1000,a:'Tem Shop!',d:'Passiva: a cada turno seu, 25% de chance de dar 1 de desconto nas habilidades ativas aliadas no seu próximo turno (custo mínimo 1).'},
dog:{n:'Annoying Dog',r:'Lendário',c:'#fc3',price:2000,a:'Furto Canino',d:'Passiva: a cada turno seu, 20% de chance: o adversário (com 2+ elixires) perde 2 e você ganha 1.'}};
const BOTPET='pea';
const hasPet=id=>id==='pea'||!!(PETS[id]&&(inv().pets||{})[id]);
const myPet=()=>{const p=eq().pet;return p===undefined?'pea':hasPet(p)?p:''};
function buyPet(id){const it=PETS[id],i=inv();if(!it)return'Pet inexistente.';if(hasPet(id))return'Você já tem este pet.';if(exclusive('pet',id))return'Pet exclusivo de conquista.';if(coins()<it.price)return'Moedas insuficientes ('+coins()+'/'+it.price+').';setCoins(coins()-it.price);i.pets=i.pets||{};i.pets[id]=1;ST.set('uc_inv',i);mirrorSave();return''}
function equipPet(id){if(id&&!hasPet(id))return;const e=eq();e.pet=id;ST.set('uc_eq',e);mirrorSave()}
const baseCost=(card,k)=>AB[k].c;
const abCost=(u,k)=>{const c=baseCost(u.card,k);return G.disc&&G.disc[u.side]&&c>1?c-1:c};
function petShot(side,id,em){if(NET.role==='host')NET.fxq.push(['pet',side,id,em]);const a=document.querySelector('[data-pet-side="'+side+'"]'),b=document.querySelector('[data-id="'+id+'"]');if(!a||!b)return;const r=$('#arena').getBoundingClientRect(),A=a.getBoundingClientRect(),B=b.getBoundingClientRect(),s=document.createElement('div');s.className='pop';s.style.cssText='animation:none;font-size:22px;transition:all .45s;left:'+(A.left-r.left+A.width/2)+'px;top:'+(A.top-r.top)+'px';s.textContent=em;$('#pops').appendChild(s);requestAnimationFrame(()=>requestAnimationFrame(()=>{s.style.left=B.left-r.left+B.width/2+'px';s.style.top=B.top-r.top+B.height/2+'px'}));setTimeout(()=>s.remove(),600)}
function petTurn(s){const o=s==='p'?'e':'p';G.disc[o]=0;G.disc[s]=G.discNext[s];G.discNext[s]=0;
 const id=G.pets[s];if(!id||G.over)return;const P=PETS[id],say=t=>log('🐾 '+P.n+(s==='p'?'':' (adversário)')+': '+t);
 const low=side=>G.units.filter(u=>u.side===side&&!u.sov).sort((a,b)=>a.hp-b.hp)[0];
 if(id==='pea'){const t=alvoFraco(G.units.filter(u=>u.side===o&&!u.sov));if(t){say('ervilha em '+C(t).name);petShot(s,t.id,'🟢');G.hk=null;raw(t,30)}}
 else if(id==='chao'){const t=low(s);if(t&&Math.random()<.3){say('carinho em '+C(t).name);petShot(s,t.id,'💛');healX(t,60)}}
 else if(id==='helpy'){if(Math.random()<.25&&G.el[s]<10){G.el[s]++;say('+1 elixir')}}
 else if(id==='temmie'){if(Math.random()<.25){G.discNext[s]=1;say('desconto nas habilidades no próximo turno!')}}
 else if(id==='monichibi'){if(Math.random()<.15)rouboArquivos(s,say)}
 else if(id==='dog'){if(Math.random()<.2&&G.el[o]>=2){G.el[o]-=2;G.el[s]=Math.min(10,G.el[s]+1);say('roubou 2 elixires!')}}}
function petInfo(side){const id=G&&G.pets[side];if(!id)return;const p=PETS[id],o=document.createElement('div');o.id='petinfo';o.style.cssText='position:fixed;inset:0;z-index:9999;background:#000c;display:flex;align-items:center;justify-content:center;padding:16px';o.innerHTML='<div style="background:var(--bg);border:3px solid '+p.c+';border-radius:8px;padding:12px;max-width:320px;max-height:100%;overflow:auto;text-align:center;font-size:14px"><b>'+(side==='p'?'Seu pet':'Pet do adversário')+': '+p.n+'</b><br><span style="color:'+p.c+'">'+p.r+'</span><br>'+petCard(id,200)+'<p><b>'+p.a+'</b><br>'+p.d+'</p><button>Fechar</button></div>';o.onclick=e=>{if(e.target===o||e.target.closest('button'))o.remove()};document.body.appendChild(o)}
document.head.insertAdjacentHTML('beforeend','<style>#pets img{pointer-events:auto;cursor:pointer}#arena.placing #pets img{pointer-events:none}</style>');
function renderPets(){let d=$('#pets');if(!d){d=document.createElement('div');d.id='pets';d.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:40';$('#arena').appendChild(d)}
 const h=['p','e'].map(s=>{const id=G.pets&&G.pets[s];return id?'<img data-pet-side="'+s+'" alt="'+PETS[id].n+'" src="'+PETSPR[id]+'" style="position:absolute;left:4px;width:62px;'+(s==='p'?'bottom:6px':'top:6px')+'">':''}).join('');if(d.dataset.k!==h){d.dataset.k=h;d.innerHTML=h;d.onclick=e=>{const i=e.target.closest('[data-pet-side]');if(i){e.stopPropagation();petInfo(i.dataset.petSide)}}}}
const petCard=(id,w)=>'<img src="'+PETIMG[id]+'" alt="'+PETS[id].n+'" style="width:'+w+'px;max-width:100%">';
function petShopHTML(){return Object.keys(PETS).filter(id=>!locked('pet',id)).map(id=>{const p=PETS[id],own=hasPet(id);return'<div class="irow"><div class="ipl">'+petCard(id,120)+'</div><div class="iinf"><b>'+p.n+'</b><small style="color:'+p.c+'">'+p.r+'</small><small><b>'+p.a+'</b><br>'+p.d+'</small><small>Preço: '+(p.price?p.price+' 🪙':'Grátis')+'</small><div>'+(own?'<span>✅ Desbloqueado</span>':exclusive('pet',id)?'<span>🔒 Conquista: O Fantasma e as Almas</span>':'<button data-petbuy="'+id+'">Comprar · '+p.price+' 🪙</button>')+'</div></div></div>'}).join('')}
function petPickHTML(){const cur=myPet();return'<h3>🐾 Pet: '+(cur?PETS[cur].n:'nenhum')+'</h3><p><small>Toque para equipar; toque no equipado para retirar. O pet não entra no deck. Novos pets são comprados na Loja.</small></p><div class="grid g3">'+Object.keys(PETS).filter(hasPet).map(id=>'<div data-peteq="'+id+'" class="'+(cur===id?'on':'')+'">'+petCard(id,78)+(cur===id?'<br><b>✓ Equipado</b>':'')+'</div>').join('')+'</div>'}
let VIEW={t:''};const CM={id:'',tab:'skins',from:'t'};
function itemRow(kind,id){const it=(kind==='skin'?SKINS:BUFFS)[id],i=inv(),own=!!(kind==='skin'?i.skins[id]:i.buffs[id]),on=own&&isEq(kind,id);
 const act=!own&&id==='disbelief'?'<span>🔒 Desbloqueado por conquista secreta</span>':!own?`<button data-buy="${kind}:${id}">Comprar · ${it.price} 🪙</button>`:it.perm?'<span>✓ Ativo permanentemente</span>':on?`<span>✓ Equipado</span> <button data-eq="${kind}:${id}">Desequipar</button>`:`<button data-eq="${kind}:${id}">Equipar</button>`;
 return`<div class="irow"><div class="ipl"><img src="${it.plate}"></div><div class="iinf"><b>${it.n}</b><small>${it.d}</small>${own?'<small>✅ Adquirido</small>':id==='disbelief'?'':'<small>Preço: '+it.price+' 🪙</small>'}<div>${act}</div></div></div>`}
function shopUI(tab,msg){VIEW={t:'shop',tab};if(!msg)$('#menu').scrollTop=0;let h='<div class="shop"><h2>🛒 Loja</h2><p class="coins">🪙 <b>'+coinsTxt()+'</b> moedas</p><p style="text-align:center"><small>Vença uma partida contra o bot: +100 🪙 · contra um jogador: +200 🪙 · na Boss Fight: +500 🪙</small></p><div class="shtabs" style="text-align:center"><button data-shtab="buffs" class="'+(tab==='buffs'?'on':'')+'">⚡ Buffs</button> <button data-shtab="skins" class="'+(tab==='skins'?'on':'')+'">🎨 Skins</button> <button data-shtab="pets" class="'+(tab==='pets'?'on':'')+'">🐾 Pets</button></div>';
 if(msg)h+='<p class="msg">'+msg+'</p>';
 if(tab==='buffs')h+=Object.keys(BUFFS).map(k=>itemRow('buff',k)).join('');else if(tab==='pets')h+=petShopHTML();else if(tab==='skins')h+=Object.keys(SKINS).map(k=>itemRow('skin',k)).join('');
 $('#mbody').innerHTML=h+'</div>'}
function skinsHTML(id){const list=Object.keys(SKINS).filter(k=>SKINS[k].card===id);if(!list.length)return'<p>Esta carta ainda não tem skins.</p>';const e=eq(),i=inv(),cur=e[id]&&i.skins[e[id]]?e[id]:'';
 return`<div class="irow"><div class="ipl"><b style="font-size:34px">🎴</b></div><div class="iinf"><b>Padrão</b><small>Visual original da carta.</small>${cur?`<div><button data-eq="skin:${cur}">Usar padrão</button></div>`:'<span>✓ Em uso</span>'}</div></div>`+list.map(k=>itemRow('skin',k)).join('')}
function buffsHTML(id){const list=Object.keys(BUFFS).filter(k=>BUFFS[k].card===id);return list.length?list.map(k=>itemRow('buff',k)).join(''):'<p>Esta carta não tem buffs disponíveis.</p>'}
function cardMenu(id,tab,from,msg){VIEW={t:'card'};$('#menu').scrollTop=0;CM.id=id;if(tab)CM.tab=tab;if(from)CM.from=from;const c=CARDS[id],sk=eqKey(id),s=skSpr(id,sk);
 const sp=[{l:'Normal',img:spriteOf(id,sk)}];const add=(l,k)=>{const im=(s&&s[k])||c[k];if(im)sp.push({l,img:im})};add('Fase 2','imgP2');add('Bad Time','imgBT');add('Soulless','imgSL');if(id==='sayori')sp.push({l:'Fase 2',img:spriteOf('sayori2',sk)});
 if(id==='sans'&&sk==='fell'&&loadout().lb)sp.push({l:'Last Breath',img:ALT.lb},{l:'Gaster',img:ALT.gs});if(id==='puppet'&&loadout().nmsec)sp.splice(0,sp.length,{l:'Nightmare Security Puppet',img:ALT.np},{l:'Nightmare Rockstar Freddy',img:ALT.nf},{l:'Soulless',img:ALT.nfsl});else if(id==='puppet'&&sk==='sec'){const r=SKINSPR.sec.freddy;sp.push({l:'Rockstar Freddy',img:r.img},{l:'Soulless',img:r.imgSL})}if(id==='sans'&&(sk==='dust'||sk==='paradox')&&loadout().lb)sp.push({l:'Last Breath',img:SKINSPR[sk].lbsans.img});if(id==='puppet'&&sk==='nm'&&!loadout().nmsec)sp.push({l:'Nightmare Freddy',img:SKINSPR.nm.freddy.img});
 const db=id==='papyrus'&&loadout().disbelief;if(db)sp.splice(0,sp.length,...[1,2,3,4].map(n=>({l:'Fase '+n,img:CARDS['dpap'+n].img})));
 if(id==='henry'){[['panpa','Dave Panpa'],['ellie','Ellie Rose']].forEach(f=>sp.push({l:f[1],img:spriteOf(f[0],sk)}));sp.push({l:'Ellry (fusão)',img:SPR.ellry})}
 if(id==='sam')[['bear','Bear'],['atrocity','Atrocity']].forEach(f=>sp.push({l:f[1],img:spriteOf(f[0],sk)}));
 if(id==='cordelius')[['lilly','Lilly'],['trunk','Trunk']].forEach(f=>sp.push({l:f[1],img:spriteOf(f[0],sk)}));
 if(id==='sonic')sp.push({l:'Super Sonic',img:CARDS.supersonic.img});
 if(id==='verity')[['arrival','The Arrival'],['falsity','Falsity'],['curiosity','Curiosity'],['lovity','Lovity'],['cruelty','Cruelty'],['lordverity','Lord Verity']].forEach(f=>sp.push({l:f[1],img:spriteOf(f[0],sk)}));
 if(id==='william')[['springtrap','Springtrap'],['scraptrap','Scraptrap']].forEach(f=>{sp.push({l:f[1],img:spriteOf(f[0],sk)});const ss=skSpr(f[0],sk),sl=(ss&&ss.imgSL)||CARDS[f[0]].imgSL;if(sl)sp.push({l:f[1]+' (Soulless)',img:sl})});
 const dupla=id==='monika'&&loadout().mvs;if(dupla)sp.splice(0,sp.length,{l:'Disputando o microfone',img:MVS.both},{l:'Monika com o microfone',img:MVS.micM},{l:'Senpai com o microfone',img:MVS.micS});
 const act=c.sov?(BSOV===id?'<p><b>✅ Soberano atual</b></p>':`<p><button data-cmsov="${id}">✅ Usar como Soberano</button></p>`):`<p><button data-cmtog="${id}">${BD.includes(id)?'➖ Remover do deck':'➕ Adicionar ao deck'}</button> <small>(${BD.length}/8)</small></p>`;
 $('#mbody').innerHTML=`<div class="cm"><button data-cmback="1">⬅ Voltar ao deck</button><h2>${c.name}</h2>`+(msg?`<p class="msg">${msg}</p>`:'')+`<div class="cmtop"><div>${cardHTML(id,150,dupla?'mvs':id==='sans'&&loadout().lb?'lbb':id==='papyrus'&&loadout().disbelief?'db':sk)}<small>Carta</small></div><div class="cmspr${db?' db':''}">${sp.map(x=>`<figure>${x.img?`<img src="${x.img}"${dupla?' style="width:170px;height:170px;max-width:none"':''}>`:`<span style="font-size:40px">${c.emoji}</span>`}<figcaption>${x.l}</figcaption></figure>`).join('')}<small style="width:100%;text-align:center">No jogo</small></div></div>${act}<div class="cmdet">${detailHTML(id,sk)}</div><div class="cmtabs"><button data-cmtab="skins" class="${CM.tab==='skins'?'on':''}">🎨 Skins</button><button data-cmtab="buffs" class="${CM.tab==='buffs'?'on':''}">⚡ Buffs</button></div><p class="coins">🪙 ${coinsTxt()}</p><div class="cmbody">${CM.tab==='buffs'?buffsHTML(id):skinsHTML(id)}</div></div>`}
function toggleDeck(id){const i=BD.indexOf(id);let m='';if(i>=0)BD.splice(i,1);else if(BD.length<8)BD.push(id);else m='Deck cheio (8/8): remova uma carta para adicionar outra.';cardMenu(id,null,null,m)}
function refreshView(m){if(VIEW.t==='shop')shopUI(VIEW.tab,m);else cardMenu(CM.id,null,null,m)}

function render(){if(RDR){RDIRTY=1;return}RDR=1;try{if(G&&NET.role!=='guest')syncPartners();let n=0;do{RDIRTY=0;_render()}while(RDIRTY&&++n<3)}finally{RDR=0}}
function _render(){renderRings();
 if(!G)return;renderPets();
 if(NET.role==='host')pushSoon();
 $('#arena').classList.toggle('p2',!!(G.p2fx||(G.realm&&G.realm.kind==='jump')));{const A_=$('#arena'),k=G.realm?(G.realm.kind||'mush'):'',bg=DIMBG[k]||'';A_.classList.toggle('realm',k==='mush');A_.classList.toggle('rm-enemy',k==='enemy');A_.classList.toggle('rm-img',!!bg);const want=bg?'url('+bg+')':'';if((A_.dataset.bg||'')!==want){A_.dataset.bg=want;A_.style.backgroundImage=want;A_.style.backgroundSize=bg?'100% 100%':'';A_.style.backgroundRepeat=bg?'no-repeat':''}}$('#arena').classList.toggle('placing',!!(G.place&&G.t==='p'));$('#hint').textContent=G.place&&G.t==='p'?'📍 Toque na sua metade da arena (abaixo do rio) para posicionar '+(G.place.name||CARDS[G.place.id].name)+' — toque aqui para cancelar':'';
 $('#tn').textContent='Turno '+G.n+(G.t==='p'?' (você)':' (bot)');
 $('#el').style.width=G.el.p*10+'%';$('#elt').textContent='💧'+G.el.p+'/10 (bot '+G.el.e+')';
 $('#endb').disabled=G.t!=='p'||!!G.over;
 const s=G.sel,tg=s&&s.mode?targets(s.u,s.mode):[];
 $('#units').innerHTML=G.units.map(u=>{const c=C(u);return`<div class="u ${u.side} ${u.sov?'sov':''} ${c.cls||(c.small?'small':'')} ${u.skin==='nm'&&u.card==='puppet'?'nmp':''} ${u.fresh&&!u.sov?'fresh':''} ${tg.includes(u)?'tg':''} ${s&&s.u===u?'sel':''}" data-id="${u.id}" style="left:${u.x}%;top:${u.y}%;z-index:${Math.round(u.y)}" ><div class="nm">${uname(u)}</div><div class="hp"><i style="width:${Math.max(0,u.hp/u.max*100)}%"></i><b>${u.hp}</b></div><div class="sp">${c.img?`<img ${u.skin==='paradox'?'class="tpx" ':''}src="${spriteFor(u)}">`:c.emoji}</div><div class="ic">${u.card==='sonic'?'👟'+(u.kc||0)+'/7 ':''}${u.card==='supersonic'?'⭐ ':''}${clubeOn(u)?'📚 ':''}${(G.mk&&G.mk[u.side]>0&&!u.sov&&!u.tf)?'🖼️ ':''}${u.fx.map(f=>fxb(f)).join(' ')}</div></div>`}).join('');
 if(!G.units.includes(G.view))G.view=G.units.find(x=>x.sov&&x.side==='p')||G.units.find(x=>x.side==='p')||G.units[0];
 const v=G.view||{card:G.deck.p[0],side:'p',hp:0,max:1,atk:0,fx:[],abs:[]},mine=!!G.view&&v.side==='p'&&G.t==='p'&&!G.over;let bt='';
 if(mine)bt=(G.mode==='sobrev'?'':`<button data-m="atk" ${canAtk(v)?'':'disabled'}>⚔️ Atacar (${v.atk})</button>`)+v.abs.map(k=>{const a=AB[k];return`<button data-m="${k}" ${canUse(v,k)?'':'disabled'}>${a.e||'✨'} ${a.n} · ${abCost(v,k)}💧${a.prov?' ⚠':''}${v.cd[k]?' ⏳'+v.cd[k]:''}</button>`}).join('')+(G.sel&&G.sel.mode?'<small>Escolha o alvo (contorno amarelo)</small>':'');
 else bt=`<small>${v.side==='e'?'Carta inimiga':'Aguarde seu turno'}</small>`;
 const bv=G.mode==='boss'&&!!v.boss;$('#panel').innerHTML=`<div>${bv?`<img src="${spriteFor(v)}" alt="${uname(v)}" style="display:block;width:110px;height:150px;object-fit:contain">`:cardHTML(v.card,110,(v.card==='sans'||v.card==='lbsans')&&G.evo[v.side]?'lbb':v.card==='sam'&&G.skins[v.side].cybersam?'cyb':v.skin)}<div class="hpb"><i style="width:${Math.max(0,v.hp/v.max*100)}%"></i><b>❤️ ${v.hp}/${v.max}</b></div></div><div class="ab"><b>${uname(v)}</b><span>⚔️ ATK ${v.atk} ${v.fx.map(f=>fxb(f)).join(' ')}</span>${bt}<small>${bv?'':(C(v).pas||[]).join('<br>')}</small></div>`;
 $('#hand').innerHTML=G.deck.p.map(id=>`<div class="hc" data-c="${id}" style="${G.t==='p'&&!G.over&&canSummon('p',id)?'':'opacity:.35'}${G.place&&G.place.id===id?';outline:3px solid #ff0;border-radius:6px':''}">${cardHTML(id,66,selKey(id))}<i class="cost">${CARDS[id].cost}</i>${G.used&&G.used.p&&G.used.p[id]?'<i class="usd">✖ usada</i>':''}</div>`).join('');
 $('#log').innerHTML=G.log.slice(0,8).join('<br>');
 if(!G.over&&ENDING)stopEnding();if(G.over&&ENDGID!==(G.gid||'0')){ENDGID=G.gid||'0';playEnding()}$('#end').style.display=(G.over&&!ENDING)?'flex':'none';if(G.over==='VITÓRIA!'&&!WINPLAYED){LASTGAIN=G.mode==='boss'?500:NET.role?200:100;addCoins(LASTGAIN)}$('#endt').innerHTML=(G.over||'')+(G.over==='VITÓRIA!'&&LASTGAIN?'<div style="font-size:18px;color:#fd6">+'+LASTGAIN+' 🪙 moedas</div>':'');
 if(G.over==='VITÓRIA!'){if(!WINPLAYED){WINPLAYED=1;if(!ENDING)sfx('win')}}else if(G.over){if(!WINPLAYED){WINPLAYED=1;if(!ENDING)sfx('lose')}}else{WINPLAYED=0;LASTGAIN=0}}
$('#units').onclick=e=>{if(G.place&&G.t==='p'&&!G.over){const r=$('#arena').getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;if(!(y>=54)){G.log.unshift('Posicione na sua metade, abaixo do rio.');render();return}const pl=G.place;G.place=null;const px=Math.min(90,Math.max(10,x)),py=Math.min(88,Math.max(57,y));if(pl.ab){const uu=byId(pl.ab.u);if(uu&&G.units.includes(uu)&&canUse(uu,pl.ab.k)&&(!AB[pl.ab.k].ok||AB[pl.ab.k].ok(uu,uu)))useAb(uu,pl.ab.k,uu,{px,py});else render();return}if(canSummon('p',pl.id))summon('p',pl.id,px,py);else render();return}
 const el=e.target.closest('.u');if(!el||G.over)return;const u=byId(+el.dataset.id);
 if(G.t==='p'&&G.sel&&G.sel.mode&&legal(G.sel.u,G.sel.mode,u)){const{u:a,mode:m}=G.sel;G.sel={u:a};if(m==='atk')attack(a,u);else useAb(a,m,u)}
 else{G.view=u;if(u.side==='p'&&G.t==='p')G.sel={u}}render()};
$('#panel').onclick=e=>{const b=e.target.closest('button');if(!b||G.t!=='p')return;const m=b.dataset.m,u=G.view;G.sel={u};if(m==='violaxum'){pickDead(u);render();return}
 if(m!=='atk'&&AB[m]&&AB[m].place&&canUse(u,m)){G.place=G.place&&G.place.ab&&G.place.ab.k===m&&G.place.ab.u===u.id?null:{ab:{u:u.id,k:m},name:SUMNAME[m]||AB[m].n};render();return}
 if(m!=='atk'&&['self','none'].includes(AB[m].t)){useAb(u,m,u)}else G.sel.mode=m;render()};
$('#hand').onclick=e=>{const b=e.target.closest('.hc');if(b&&G.t==='p'&&!G.over&&!G.modal&&canSummon('p',b.dataset.c)){G.place=G.place&&G.place.id===b.dataset.c?null:{id:b.dataset.c};render()}};
$('#hint').onclick=()=>{G.place=null;render()};
$('#endb').onclick=endTurn;
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&G&&G.t==='p'&&!G.over)endTurn()});
/* Just Monika: tempo REAL (20s), janela não-modal que não bloqueia a jogada em andamento */
setInterval(()=>{if(!G||G.over)return;if(G.units.some(u=>u.sov&&u.side==='e'&&u.card==='monika')&&!$('#just')){
 const d=document.createElement('div');d.id='just';d.style.left=R(5,45)+'%';d.style.top=R(15,60)+'%';d.innerHTML='<img src="'+SPR.jm+'" style="display:block;width:260px">';d.style.cssText+=';padding:0;border:0;background:none';d.onclick=()=>d.remove();document.body.appendChild(d)}},20000);
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let LASTDK,LASTSV;function init(dk,sv,edk,esv,eqs){stopEnding();dk=dk||LASTDK||DECK;LASTDK=dk;sv=sv||LASTSV||'monika';LASTSV=sv;document.querySelectorAll('#amsg').forEach(x=>x.remove());uid=0;document.querySelectorAll('#just').forEach(x=>x.remove());
 const L=eqs||{p:loadout(),e:cleanEq(null)};G={pets:{p:eqs?eqs.pet.p:myPet(),e:eqs?eqs.pet.e:BOTPET},disc:{p:0,e:0},discNext:{p:0,e:0},boost:{p:0,e:0},dead:{p:[],e:[]},vio:{p:0,e:0},rseq:0,skins:{p:L.p,e:L.e},evo:{p:!!L.p.lb,e:!!L.e.lb},used:{p:{},e:{}},mk:{p:0,e:0},cl:{p:0,e:0},lw:{},arr:{},place:null,modal:null,vseq:{p:0,e:0},t:'p',n:0,el:{p:5,e:5},units:[],limbo:[],sel:null,over:null,log:[],deck:{p:dk.slice(),e:edk||shuf(ALLT.filter(c=>c!=='senpaiT')).slice(0,8)}};
 if(!eqs&&BOSS)return iniciarBoss();if((eqs?NET.modo:MODO)==='sobrev')return iniciarSobrev();spawn('p',sv);spawn('e',esv||pick(ALLS));G.view=G.units[0];G.log.push('Soberanos: '+G.units.map(u=>C(u).name).join(' × '));G.gid=Math.random().toString(36).slice(2,9);G.sovs=(()=>{const f=s=>{const u=G.units.find(x=>x.sov&&x.side===s);return u?{card:u.duo?'mvs':u.card,skin:u.skin||''}:null};return{p:f('p'),e:f('e')}})();startTurn('p');playIntro()}
document.body.insertAdjacentHTML('beforeend','<div id="intro"><div id="introin"></div><div id="introskip">toque para pular</div></div>');
document.body.insertAdjacentHTML('beforeend','<div id="ending"><div id="endingin"></div><div id="endingskip">toque para continuar</div></div>');
document.body.insertAdjacentHTML('beforeend','<div id="end"><div id="endt"></div><button onclick="again()">Jogar de novo</button> <button onclick="toMenu()">Menu</button></div>');
const MB={leave:()=>{leaveNet(true);$('#end').style.display='none';showMenu()},play:()=>{$('#mbody').innerHTML=(SD.length||BD.length===8?'<p>Escolha o deck:</p>':'<p>Você ainda não tem um deck. Vá em Deck, escolha 8 tropas e o Soberano.</p>')+(BD.length===8?'<button data-pb="1">Deck em montagem ('+CARDS[BSOV].name+')</button>':'')+SD.map((d,i)=>`<button data-pl="${i}">${d.name}</button>`).join('')},resume:()=>{$('#menu').style.display='none'},
 room:()=>{const o=(BD.length===8?'<option value="-1">Deck em montagem ('+CARDS[BSOV].name+')</option>':'')+SD.map((d,i)=>'<option value="'+i+'">'+d.name+' ('+CARDS[d.sov||'monika'].name+')</option>').join('');let t={};try{t=JSON.parse(localStorage.getItem('uc_turn')||'{}')||{}}catch(e){}
  $('#mbody').innerHTML='<p><b>1v1 Online</b>: um cria a sala e o outro entra com o código.</p>'+(o?'<p>Seu deck: <select id="dsel">'+o+'</select></p><p><button data-nc="1">Criar sala</button></p><p><input id="rcode" placeholder="UC-XXXXX" maxlength="9" style="padding:8px;text-transform:uppercase;width:130px"> <button data-nj="1">Entrar em sala</button></p>':'<p>Monte um deck de 8 tropas na aba Deck antes de jogar online.</p>')+'<div id="nstat" style="min-height:44px"></div><button data-ncancel="1" id="ncb" style="display:none">Cancelar sala</button><p><button data-ntest="1">🔎 Testar minha conexão</button></p><p><small>Os dois jogadores precisam abrir o MESMO arquivo HTML (atualizado), de preferência direto no navegador.</small></p><details style="text-align:left;max-width:360px;margin-top:8px"><summary>Avançado: servidor TURN (só se a conexão falhar)</summary><p><small>Algumas redes (celular, escola, empresa) bloqueiam a conexão direta. Use um serviço TURN (ex.: conta grátis em metered.ca ou Open Relay). Opção 1: cole abaixo a URL de credenciais (retorna JSON com iceServers). Opção 2: preencha URL/usuário/senha. Os dados ficam só neste aparelho (não vão no arquivo). Basta um dos dois jogadores configurar.</small></p><input id="tapi" placeholder="https://SEUAPP.metered.live/api/v1/turn/credentials?apiKey=..." value="'+(t.api||'')+'" style="width:100%;margin:2px 0;padding:6px"><input id="tu" placeholder="turn:host:80,turns:host:443" value="'+(t.url||'')+'" style="width:100%;margin:2px 0;padding:6px"><input id="tn" placeholder="usuário" value="'+(t.user||'')+'" style="width:100%;margin:2px 0;padding:6px"><input id="tp" type="password" placeholder="senha" value="'+(t.pass||'')+'" style="width:100%;margin:2px 0;padding:6px"><button data-nturn="1">Salvar TURN</button> <button data-nturnclr="1">Limpar</button></details>'},
 deck:()=>deckUI(),
 shop:()=>shopUI(),conta:()=>contaUI()};
function detailHTML(id,key){const c=CARDS[id],nm=id==='puppet'&&key==='nm',abs=nm?c.abs.concat(['tentaculos']):c.abs;return`<b>${nm?'Nightmarionne':c.name}</b> · ❤️${nm?2500:c.hp} ⚔️${nm?80:c.atk}${c.sov?' · Soberano':' · '+c.cost+'💧'}`+(c.gen?' · 🤘 Rock/Metal':'')+(abs.length?abs.map(k=>{const a=AB[k];return`<p>${a.e||'✨'} <b>${a.n}</b> (${baseCost(id,k)}💧${a.prov?' ⚠ prov.':''})${a.soulbreaker?' · ⚡ Demolidor de Almas':''}<br>${a.d||''}</p>`}).join(''):'<p>Sem habilidades ativas.</p>')+(c.pas||[]).concat(nm?['👁️ Buff Nightmarionne (permanente): vida 2.500, ataque 80, Give Life invoca Nightmare Freddy (500 HP) e libera Tentáculos do Pesadelo.']:[]).map(s=>`<p>${s}</p>`).join('')}
const ALLT=['sans','papyrus','sayori','dave','vic','william','sonic','cordelius','sam','henry','senpaiT'],ALLS=['monika','verity','ozzy','puppet'];let BD=[],BSOV='monika',SD=[];try{SD=JSON.parse(localStorage.getItem('uc_decks')||'[]')}catch(e){}
SD=(Array.isArray(SD)?SD:[]).map(x=>x&&Array.isArray(x.cards)&&x.cards.length===8&&x.cards.every(c=>ALLT.includes(c))?x:Object.assign({},x||{},{name:(x&&x.name)||'Deck',cards:ALLT.filter(c=>c!=='senpaiT'),sov:(x&&x.sov)||'monika'}));
const saveDecks=()=>{try{localStorage.setItem('uc_decks',JSON.stringify(SD))}catch(e){}};
function deckUI(tab,last){let h='<div><button data-tab="t">Tropas</button> <button data-tab="s">Soberano</button> <button data-tab="p">🐾 Pets</button></div>';
 if(tab==='p'){$('#mbody').innerHTML=h+petPickHTML()+'</div>'.slice(6);return}
 if(tab==='s')h+='<p>Toque numa carta para abrir o menu dela (detalhes, skins e buffs) e escolher o Soberano:</p><div class="grid g3">'+ALLS.map(id=>'<div data-sov="'+id+'" class="'+(BSOV===id?'on':'')+'">'+cardHTML(id,78,selKey(id))+'</div>').join('')+'</div><div id="dd" style="max-width:420px;text-align:left;margin-top:8px">'+detailHTML(last||BSOV,eqKey(last||BSOV))+'</div>';
 else h+='<p>Toque numa carta para abrir o menu dela (detalhes, skins e buffs) e adicioná-la ao deck. O deck tem exatamente 8 tropas (sem repetir): <b>'+BD.length+'/8</b> · Soberano: <b>'+CARDS[BSOV].name+'</b></p><div class="grid g3">'+ALLT.filter(id=>!locked('troop',id)).map(id=>'<div data-t="'+id+'" class="'+(BD.includes(id)?'on':'')+'">'+cardHTML(id,78,selKey(id))+'</div>').join('')+'</div><div id="dd" style="max-width:420px;text-align:left;margin-top:8px">'+(last?detailHTML(last,eqKey(last)):'')+'</div><p><button data-sv="1" '+(BD.length===8?'':'disabled')+'>💾 Salvar deck</button> <button data-pb="1" '+(BD.length===8?'':'disabled')+'>▶ Jogar com este deck</button> <button data-clr="1">Limpar</button></p>'+SD.map((d,i)=>`<p>${d.name} (${CARDS[d.sov||'monika'].name}): ${d.cards.map(x=>CARDS[x].name).join(', ')}<br><button data-ld="${i}">Editar</button> <button data-dl="${i}">🗑</button></p>`).join('');
 $('#mbody').innerHTML=h}
$('#menu').onclick=e=>{const PB=e.target.closest('[data-petbuy]'),PE=e.target.closest('[data-peteq]');if(PB){const m=buyPet(PB.dataset.petbuy);shopUI('pets',m||'Pet desbloqueado!');return}if(PE){equipPet(myPet()===PE.dataset.peteq?'':PE.dataset.peteq);deckUI('p');return}
 const S=e.target.closest('[data-sov]'),T=e.target.closest('[data-t]'),b=e.target.closest('button');
 if(S){cardMenu(S.dataset.sov,null,'s');return}
 if(T){cardMenu(T.dataset.t,null,'t');return}
 if(!b)return;const d=b.dataset;
 if(d.nc)createRoom();else if(d.nj)joinRoom();else if(d.ncancel){leaveNet(true);MB.room()}else if(d.nturn){try{localStorage.setItem('uc_turn',JSON.stringify({api:$('#tapi').value.trim(),url:$('#tu').value.trim(),user:$('#tn').value.trim(),pass:$('#tp').value.trim()}))}catch(e){}nst('TURN salvo.')}else if(d.cmback){deckUI(CM.from,CM.id)}else if(d.cmtab){cardMenu(CM.id,d.cmtab)}else if(d.cmtog){toggleDeck(d.cmtog)}else if(d.cmsov){if(senpaiClash(BD,d.cmsov))senpaiAviso();else{BSOV=d.cmsov;cardMenu(CM.id)}}else if(d.shtab){shopUI(d.shtab)}else if(d.cpy){const ok=copyCode();contaUI(ok?'📋 Código copiado!':'Selecione o código acima e copie manualmente.')}else if(d.dl){dlSave();contaUI('⬇️ Arquivo gerado (veja os downloads do navegador).')}else if(d.imp){contaUI(importCode($('#svin').value))}else if(d.adm){const ok=tryAdmin($('#admin').value);contaUI(ok?'✅ Modo desenvolvedor ativado: moedas infinitas neste aparelho.':'❌ Código incorreto.')}else if(d.admoff){setAdminOff();contaUI('Modo desenvolvedor desativado.')}else if(d.buy){const p=d.buy.split(':');refreshView(buy(p[0],p[1])||'✅ Compra realizada! Agora é só equipar.')}else if(d.eq){const p=d.eq.split(':');toggleEq(p[0],p[1]);refreshView('')}else if(d.ntest)netTest();else if(d.nturnclr){try{localStorage.removeItem('uc_turn')}catch(e){}MB.room();nst('TURN removido.')}else if(d.mback){closePage()}else if(d.go){if(PAGES[d.go])openPage(d.go);else MB[d.go]()}else if(d.tab)deckUI(d.tab);else if(d.sv){SD.push({name:'Deck '+(SD.length+1),cards:BD.slice(),sov:BSOV});saveDecks();deckUI('t')}
 else if(d.clr){BD=[];deckUI('t')}else if(d.ld){BD=SD[d.ld].cards.slice();BSOV=SD[d.ld].sov||'monika';if(senpaiClash(BD,BSOV)){BD=BD.filter(c=>c!=='senpaiT');senpaiAviso()}deckUI('t')}else if(d.dl){SD.splice(d.dl,1);saveDecks();deckUI('t')}
 else if(d.pb){if(BD.length===8){if(NET.role)leaveNet(true);$('#menu').style.display='none';init(BD.slice(),BSOV)}}else if(d.pl!==undefined){$('#menu').style.display='none';const k=+d.pl;if(NET.role)leaveNet(true);init(SD[k].cards,SD[k].sov||'monika')}};
function openPage(g){const m=$('#menu');m.classList.add('sub');$('#mhtitle').textContent=PAGES[g]||'';m.scrollTop=0;MB[g]()}
function closePage(){if(NET.role&&!NET.started)leaveNet(true);const m=$('#menu');m.classList.remove('sub');$('#mbody').innerHTML='';m.scrollTop=0}
function showMenu(){stopEnding();$('#menu').style.display='flex';$('#menu').classList.remove('sub');$('#resume').style.display=G&&!G.over?'':'none';$('#leaveb').style.display=NET.started?'':'none';$('#mbody').innerHTML=''}
$('#menub').onclick=showMenu;
/* ===================== MULTIPLAYER ONLINE (PeerJS / WebRTC) =====================
   Funcionamento: quem CRIA a sala é o anfitrião (host): o jogo roda e é validado só no aparelho dele.
   O CONVIDADO não roda regras: envia pedidos (invocar, atacar, habilidade, fim de turno) e mostra o estado recebido.
   Servidor de sinalização: nuvem pública do PeerJS (padrão da biblioteca). STUN: Google e Twilio. TURN: opcional (menu 1v1). */
const NET={role:null,peer:null,conn:null,up:false,started:false,fxq:[],last:0,tok:Math.random().toString(36).slice(2),paused:false,gone:false};
const PV=21; // versão do protocolo: os dois aparelhos precisam abrir o MESMO arquivo
const inFrame=(()=>{try{return window.self!==window.top}catch(e){return true}})(),inClaude=/claude|anthropic/i.test(location.hostname)||(inFrame&&/claude|anthropic/i.test(document.referrer||''));
NET.csp=[];document.addEventListener('securitypolicyviolation',e=>{try{NET.csp.push((e.violatedDirective||'')+' '+(e.blockedURI||''))}catch(x){}});
const hint=()=>(NET.csp.length||inClaude)?'<br><small>Esta página está aberta em um ambiente restrito (como a pré-visualização do Claude.ai) que bloqueia conexões externas. Baixe o arquivo HTML e abra direto no Chrome/Safari, ou hospede o arquivo em um site (GitHub Pages, Netlify).</small>':'';
const hasRTC=()=>!!(window.RTCPeerConnection||window.webkitRTCPeerConnection);
const NORTC='❌ Este navegador (ou aplicativo) não suporta WebRTC, necessário para o 1v1 online. Abra o jogo no Chrome, Edge, Firefox ou Safari atualizados (não dentro do navegador interno de outros apps).';
const P2PMSG='❌ Falha na conexão P2P: os dois aparelhos chegaram a se encontrar, mas a rede não deixou o canal direto abrir (comum em 4G/5G, Wi‑Fi de escola/empresa ou VPN). Tente outra rede em um dos aparelhos ou configure um servidor TURN (1v1 → Avançado) e use "Testar minha conexão".';
function ping(u){return new Promise(res=>{const c=window.AbortController?new AbortController():null,t=setTimeout(()=>{try{c&&c.abort()}catch(e){}res(false)},6000);fetch(u,{mode:'no-cors',cache:'no-store',signal:c?c.signal:undefined}).then(()=>{clearTimeout(t);res(true)}).catch(()=>{clearTimeout(t);res(false)})})}
async function netDiagnose(){
 if(!hasRTC())return{k:'nortc',m:NORTC};
 if(navigator.onLine===false)return{k:'offline',m:'❌ Sem conexão com a internet. Conecte-se à internet e tente de novo.'};
 const [net,sig]=await Promise.all([ping('https://www.gstatic.com/generate_204'),ping('https://0.peerjs.com/')]);
 const csp=NET.csp.some(x=>/connect|script|default/i.test(x));
 if(csp||(!net&&!sig&&inClaude))return{k:'csp',m:'❌ Conexões externas bloqueadas pelo ambiente em que o jogo está aberto (ex.: pré-visualização do Claude.ai).'+hint()};
 if(!net&&!sig)return{k:'offline',m:'❌ Falha de conexão com a internet: nenhum site externo respondeu. Confira o Wi‑Fi/dados móveis e tente de novo.'};
 if(net&&!sig)return{k:'sig',m:'❌ A internet funciona, mas o servidor de sinalização do PeerJS (0.peerjs.com) não está acessível a partir desta rede/aparelho (bloqueio de rede, VPN, DNS ou servidor fora do ar). Tente outra rede ou espere alguns minutos.'};
 return{k:'ok',m:'✅ Internet e servidor de sinalização acessíveis.'}}
function failErr(e){const t=e&&e.type;
 if(t==='peer-unavailable')return fail('❌ Sala não encontrada: o código está incorreto ou a sala já foi fechada. Confira o código (UC-XXXXX) e peça ao amigo para criar a sala de novo.');
 if(t==='webrtc'||t==='negotiation-failed'||t==='connection-failed')return fail(P2PMSG);
 if(t==='browser-incompatible')return fail(NORTC);
 if(t==='invalid-id'||t==='invalid-key'||t==='ssl-unavailable'||t==='unavailable-id')return fail('❌ Erro ao criar a conexão ('+t+'). Tente criar a sala de novo.');
 if(NET.diag)return;NET.diag=true;nst('🔎 Diagnosticando a conexão...');
 netDiagnose().then(r=>{if(!NET.diag)return;fail(r.k==='ok'?'❌ Falha ao falar com o servidor de sinalização'+(t?' ('+t+')':'')+'. Tente de novo em alguns segundos.'+hint():r.m)})}

const nst=h=>{const e=$('#nstat');if(e)e.innerHTML=h};
const errMsg=e=>({'peer-unavailable':'Sala não encontrada. Confira o código ou peça ao amigo para criar a sala de novo.','network':'Sem acesso ao servidor de sinalização.'+hint(),'server-error':'O servidor de sinalização não respondeu.'+hint(),'socket-error':'Erro de conexão com o servidor de sinalização.'+hint(),'socket-closed':'Conexão com o servidor de sinalização fechada.'+hint(),'webrtc':'A rede bloqueou a conexão direta entre os aparelhos. Tente outra rede ou configure um TURN (menu 1v1, Avançado).'}[e&&e.type]||('Erro de rede: '+((e&&e.type)||e)));
const STUN=['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302','stun:stun2.l.google.com:19302','stun:global.stun.twilio.com:3478','stun:stun.cloudflare.com:3478'];
async function getIce(){const s=STUN.map(u=>({urls:u}));let t=null;try{t=JSON.parse(localStorage.getItem('uc_turn')||'null')}catch(e){}NET.turnOn=false;NET.turnErr='';
 if(t&&t.api){try{const c=window.AbortController?new AbortController():null,tm=setTimeout(()=>{try{c&&c.abort()}catch(e){}},7000);const r=await fetch(t.api,{signal:c?c.signal:undefined,cache:'no-store'});clearTimeout(tm);if(!r.ok)throw new Error('HTTP '+r.status);const j=await r.json();const arr=Array.isArray(j)?j:(j&&j.iceServers)||[];arr.filter(x=>x&&x.urls).forEach(x=>s.push(x));NET.turnOn=arr.length>0}catch(e){NET.turnErr='Não foi possível obter as credenciais TURN pela URL informada ('+(e&&e.message||e)+').'}}
 if(t&&t.url&&t.user&&t.pass){s.push({urls:t.url.split(',').map(x=>x.trim()).filter(Boolean),username:t.user,credential:t.pass});NET.turnOn=true}
 return s}
function gather(ice){return new Promise(res=>{const T={host:0,srflx:0,relay:0};let pc;try{pc=new(window.RTCPeerConnection||window.webkitRTCPeerConnection)({iceServers:ice});pc.createDataChannel('t')}catch(e){return res(null)}
 let fin=false;const done=()=>{if(fin)return;fin=true;clearTimeout(tm);try{pc.close()}catch(e){}res(T)},tm=setTimeout(done,8000);
 pc.onicecandidate=e=>{if(!e.candidate)return done();const m=/ typ (host|srflx|prflx|relay)/.exec(e.candidate.candidate);if(m)T[m[1]==='prflx'?'srflx':m[1]]++};
 pc.createOffer().then(o=>pc.setLocalDescription(o)).catch(done)})}
async function netTest(){nst('🔎 Testando a conexão (até 15s)...');const out=[],r=await netDiagnose();out.push(r.m);
 if(r.k==='nortc'){return nst(r.m)}
 const ice=await getIce();if(NET.turnErr)out.push('⚠️ '+NET.turnErr);const g=await gather(ice);
 if(!g)out.push('❌ Não foi possível iniciar o teste WebRTC neste aparelho.');
 else{out.push(g.srflx?'✅ STUN respondeu: a conexão direta entre aparelhos é possível.':'⚠️ STUN não respondeu: sua rede parece bloquear UDP/STUN. A conexão direta pode falhar; configure um TURN.');
  if(NET.turnOn)out.push(g.relay?'✅ TURN funcionando (candidato de retransmissão obtido).':'❌ TURN configurado, mas sem resposta: confira URL, usuário e senha.')}
 nst(out.join('<br>'))}
function netOv(t,menuBtn){let d=$('#netmsg');if(!d){d=document.createElement('div');d.id='netmsg';document.body.appendChild(d)}d.innerHTML='<div>'+t+'</div>'+(menuBtn?'<button onclick="toMenu()">Voltar ao menu</button>':'')}
const netHide=()=>{const d=$('#netmsg');if(d)d.remove()};
NET.send=m=>{try{if(NET.conn&&NET.conn.open){NET.conn.send(m);return true}}catch(e){}return false};
function leaveNet(bye){if(bye)NET.send({t:'bye'});clearInterval(NET.hb);clearTimeout(NET.to);clearTimeout(NET.rt);const c=NET.conn,p=NET.peer;Object.assign(NET,{role:null,peer:null,conn:null,up:false,started:false,fxq:[],paused:false,gone:false,sid:0,ice:null,diag:false});setTimeout(()=>{try{c&&c.close()}catch(e){}try{p&&p.destroy()}catch(e){}},bye?200:0);netHide()}
function fail(msg){leaveNet(false);nst(/^❌/.test(msg)?msg:'❌ '+msg);const b=$('#ncb');if(b)b.style.display='none'}
function toMenu(){$('#end').style.display='none';if(NET.role)leaveNet(true);netHide();showMenu()}
function again(){if(NET.role==='host')hostInit();else if(NET.role==='guest')NET.send({t:'rematch'});else init()}
function startHB(){clearInterval(NET.hb);NET.last=Date.now();NET.hb=setInterval(()=>{NET.send({t:'hb'});if(NET.up&&Date.now()-NET.last>8000&&NET.conn){const c=NET.conn;try{c.close()}catch(e){}onLost(c)}},2000)}
const genCode=()=>Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('');
function selDeck(){const s=$('#dsel');if(!s)return null;const v=+s.value;return v<0?{cards:BD.slice(),sov:BSOV}:{cards:SD[v].cards.slice(),sov:SD[v].sov||'monika'}}
const validDeck=(c,s)=>Array.isArray(c)&&c.length===8&&new Set(c).size===8&&c.every(x=>ALLT.includes(x))&&ALLS.includes(s);
/* --- criar sala (anfitrião) --- */
function createRoom(n){const dk=selDeck();if(!dk)return nst('Monte um deck na aba Deck primeiro.');if(dbClash(dk.cards))return dbAviso();
 if(!window.Peer)return nst('❌ A biblioteca de conexão (PeerJS) não carregou neste aparelho.'+hint());
 if(!hasRTC())return nst(NORTC);
 let sid=NET.sid;if(!n){leaveNet(false);NET.role='host';NET.dk=dk;NET.modo=MODO;if(MODO!=='sobrev'&&senpaiClash(dk.cards,dk.sov)){NET.role=null;return senpaiAviso()}sid=NET.sid=Math.random()}
 nst('Preparando conexão...');
 (n&&NET.ice?Promise.resolve(NET.ice):getIce().then(i=>(NET.ice=i))).then(ice=>{if(NET.sid!==sid||NET.role!=='host')return;
  let p;try{p=NET.peer=new Peer('ucruz-'+genCode().toLowerCase(),{config:{iceServers:ice}})}catch(e){return fail('❌ Não foi possível iniciar a conexão neste aparelho: '+(e&&e.message||e))}
  const code=p.id.slice(6).toUpperCase();NET.code=code;nst('Criando sala...'+(NET.turnErr?'<br><small>⚠️ '+NET.turnErr+'</small>':''));
  clearTimeout(NET.to);NET.to=setTimeout(()=>{if(!p.open)failErr({type:'network'})},25000);
  p.on('open',()=>{clearTimeout(NET.to);nst('Código da sala: <b style="font-size:22px">UC-'+code+'</b><br>⏳ Aguardando amigo...');const b=$('#ncb');if(b)b.style.display=''});
  p.on('connection',c=>{c.on('data',m=>onMsg(c,m));c.on('close',()=>onLost(c));c.on('error',()=>onLost(c))});
  p.on('error',e=>{if(NET.peer!==p)return;if(e.type==='unavailable-id'&&(n||0)<5){try{p.destroy()}catch(x){}createRoom((n||0)+1)}else if(NET.started){nst(errMsg(e))}else failErr(e)});
  p.on('disconnected',()=>{if(NET.peer===p&&!p.destroyed)try{p.reconnect()}catch(e){}})})}
function hostInit(){$('#menu').style.display='none';NET.up=true;init(NET.dk.cards,NET.dk.sov,NET.gd.cards,NET.gd.sov,{p:loadout(),e:NET.gd.eq,pet:{p:myPet(),e:NET.gd.pet}});pushNow()}
/* --- entrar em sala (convidado) --- */
function joinRoom(){const dk=selDeck(),code=($('#rcode').value||'').toUpperCase().replace(/^UC-?/,'').replace(/[^A-Z0-9]/g,'');
 if(!dk)return nst('Monte um deck na aba Deck primeiro.');if(dbClash(dk.cards))return dbAviso();if(senpaiClash(dk.cards,dk.sov))return senpaiAviso();if(code.length!==5)return nst('❌ Código de sala inválido: digite o código completo (UC-XXXXX, 5 letras/números).');
 if(!window.Peer)return nst('❌ A biblioteca de conexão (PeerJS) não carregou neste aparelho.'+hint());
 if(!hasRTC())return nst(NORTC);
 leaveNet(false);NET.role='guest';NET.code=code;NET.dk=dk;const sid=NET.sid=Math.random();nst('Preparando conexão...');
 getIce().then(ice=>{if(NET.sid!==sid||NET.role!=='guest')return;NET.ice=ice;nst('Conectando ao servidor...'+(NET.turnErr?'<br><small>⚠️ '+NET.turnErr+'</small>':''));
  let p;try{p=NET.peer=new Peer({config:{iceServers:ice}})}catch(e){return fail('❌ Não foi possível iniciar a conexão neste aparelho: '+(e&&e.message||e))}
  clearTimeout(NET.to);NET.to=setTimeout(()=>{if(!p.open)failErr({type:'network'})},25000);
  p.on('open',()=>{clearTimeout(NET.to);connectHost(0)});
  p.on('error',e=>{if(NET.peer!==p)return;if(NET.conn)NET.conn._lost=1;if(NET.started)guestRetry((NET.rn||0)+1);else failErr(e)});
  p.on('disconnected',()=>{if(NET.peer===p&&!p.destroyed)try{p.reconnect()}catch(e){}})})}
function connectHost(n){NET.rn=n;nst('Procurando a sala UC-'+NET.code+'...');const c=NET.conn=NET.peer.connect('ucruz-'+NET.code.toLowerCase(),{reliable:true});
 const bad=why=>{if(c._lost)return;c._lost=1;clearTimeout(c._t);try{c.close()}catch(e){}if(NET.started)guestRetry(n+1);else fail(why)};
 c._t=setTimeout(()=>{if(!c.open)bad('❌ Falha ao entrar na sala UC-'+NET.code+': o anfitrião não respondeu a tempo. Ele pode ter fechado a sala, ou a rede de um dos aparelhos bloqueia a conexão direta (P2P). Peça para ele criar a sala de novo; se persistir, configure um TURN (1v1 → Avançado).'+hint())},25000);
 try{const pc=c.peerConnection;if(pc&&pc.addEventListener)pc.addEventListener('iceconnectionstatechange',()=>{if(pc.iceConnectionState==='failed'&&!c.open)bad(P2PMSG)})}catch(e){}
 c.on('open',()=>{clearTimeout(c._t);c.send({t:'hello',rep:repOn(),pet:myPet(),v:PV,tok:NET.tok,cards:NET.dk.cards,sov:NET.dk.sov,eq:loadout()});nst('✅ Conectado! Aguardando o início...')});
 c.on('data',m=>onMsg(c,m));c.on('error',e=>{const s=String(e&&e.message||e);bad(/negotiation|ice|fail/i.test(s)?P2PMSG:'❌ Falha ao entrar na sala já criada: '+s)});c.on('close',()=>onLost(c))}
function guestRetry(n){if(NET.gone||NET.role!=='guest')return;clearTimeout(NET.rt);if(n>6){NET.gone=true;netOv('❌ Falha na conexão: não foi possível reconectar.'+hint(),1);return}
 NET.rt=setTimeout(()=>{if(NET.up||NET.gone)return;try{if(NET.peer.disconnected)NET.peer.reconnect()}catch(e){}connectHost(n)},3000)}
/* --- queda de conexão --- */
function onLost(c){if(c!==NET.conn||c._lost||NET.gone)return;c._lost=1;NET.up=false;
 if(!NET.started){if(NET.role==='guest')fail('❌ A conexão com a sala foi encerrada antes do início da partida (falha ao entrar na sala ou conexão P2P bloqueada).'+hint());else nst('⏳ Aguardando amigo...');return}
 if(NET.role==='host'){NET.paused=true;netOv('⚠️ Conexão perdida.<br>Aguardando o amigo reconectar (30s)...');clearTimeout(NET.to);NET.to=setTimeout(()=>{NET.gone=true;netOv('Partida encerrada: o amigo não reconectou.',1)},30000)}
 else{netOv('⚠️ Reconectando...');guestRetry(1)}}
/* --- mensagens --- */
function onMsg(c,m){if(!m||typeof m!=='object')return;NET.last=Date.now();if(m.t==='hb')return;
 if(NET.role==='host'){
  if(m.t==='bye'){NET.gone=true;NET.paused=true;netOv('O amigo saiu da partida.',1);return}
  if(m.t==='hello'){if(NET.gone){c.send({t:'bye'});return}
   if(m.v!==PV){c.send({t:'badver'});setTimeout(()=>{try{c.close()}catch(e){}},300);return}
   if(NET.conn&&NET.conn!==c&&NET.conn.open&&NET.gtok!==m.tok){c.send({t:'full'});setTimeout(()=>{try{c.close()}catch(e){}},300);return}
   if(!validDeck(m.cards,m.sov)){c.send({t:'bad'});return}
   NET.conn=c;NET.gtok=m.tok;NET.up=true;clearTimeout(NET.to);
   if(!NET.started){NET.started=true;NET.gd={cards:m.cards,sov:m.sov,eq:cleanEq(m.eq),rep:!!m.rep,pet:PETS[m.pet]?m.pet:''};hostInit();startHB()}else{NET.paused=false;netHide();pushNow()}
  }else if(c===NET.conn)hostAct(m)}
 else{
  if(m.t==='s'){NET.up=true;NET.rn=0;netHide();if(!NET.started){NET.started=true;$('#menu').style.display='none';startHB();if(!m.s.pv)setTimeout(()=>{log('⚠️ O anfitrião usa uma versão antiga do jogo. Peça para ele atualizar o arquivo.')},500)}applySnap(m.s);if(m.s.gid&&m.s.gid!==LASTGID){LASTGID=m.s.gid;playIntro()}setTimeout(()=>(m.fx||[]).forEach(playFx),30)}
  else if(m.t==='coins'){if(m.rid&&!RSEEN[m.rid]){RSEEN[m.rid]=1;addCoins(25)}}else if(m.t==='badver')fail('❌ Versões diferentes do jogo: o anfitrião e você precisam abrir exatamente o mesmo arquivo HTML atualizado.');else if(m.t==='full')fail('❌ A sala já está cheia (já há outro jogador conectado).');else if(m.t==='bad')fail('Seu deck é inválido.');
  else if(m.t==='bye'){NET.gone=true;netOv('O amigo saiu da partida.',1)}}}
/* --- anfitrião: valida e executa os pedidos do convidado (lado 'e') --- */
function hostAct(m){
 if(m.t==='ok'){modalOk('e');return}
 if(m.t==='rematch'){if(G.over&&NET.up)hostInit();return}
 if(NET.paused||G.over||G.modal||G.t!=='e')return;
 const u=byId(+m.u),tg=byId(+m.tg);
 if(m.t==='end')endTurn();
 else if(m.t==='ring')giveRing('e',m.id);else if(m.t==='summon'){if(CARDS[m.id]&&G.deck.e.includes(m.id)&&canSummon('e',m.id))summon('e',m.id,Math.min(90,Math.max(10,+m.x||50)),Math.min(43,Math.max(12,+m.y||30)))}
 else if(u&&u.side==='e'){
  if(m.t==='atk'&&tg&&canAtk(u)&&legal(u,'atk',tg))attack(u,tg);
  else if(m.t==='ab'&&AB[m.k]&&u.abs.includes(m.k)&&canUse(u,m.k)){const a=AB[m.k];if(['self','none'].includes(a.t))useAb(u,m.k,u,(m.x&&typeof m.x==='object')?m.x:(+m.x||undefined));else if(tg&&legal(u,m.k,tg))useAb(u,m.k,tg)}}}
/* --- estado: o anfitrião envia o retrato do jogo; o convidado vê espelhado (seu lado embaixo) --- */
function snap(){return JSON.parse(JSON.stringify({t:G.t,n:G.n,el:G.el,units:G.units,limbo:G.limbo.map(l=>({u:l.u,m:l.m,t:l.t})),over:G.over,log:G.log.slice(0,8),deck:G.deck,boost:G.boost,lw:G.lw,arr:G.arr,vseq:G.vseq,modal:!!G.modal,evo:G.evo,p2fx:G.p2fx,used:G.used,mk:G.mk,ring:G.ring||null,dead:G.dead,vio:G.vio,realm:G.realm?{side:G.realm.side,n:G.realm.n,hid:[],kind:G.realm.kind||'mush'}:null,gid:G.gid,skins:G.skins,sovs:G.sovs,pets:G.pets,disc:G.disc,pv:PV}))}
function pushNow(){if(NET.role!=='host'||!G)return;if(NET.fxq.length>200)NET.fxq.splice(0,100);if(NET.up)NET.send({t:'s',s:snap(),fx:NET.fxq.splice(0)})}
let pushT;function pushSoon(){if(NET.role==='host'&&!pushT)pushT=setTimeout(()=>{pushT=null;pushNow()},30)}
function mirror(s){const sw=x=>x==='p'?'e':x==='e'?'p':x,U=u=>{u.side=sw(u.side);u.y=100-u.y;if(u.tf)u.tf.side=sw(u.tf.side)};
 for(const q of['pets','disc'])if(s[q])s[q]={p:s[q].e,e:s[q].p};s.units.forEach(U);s.limbo.forEach(l=>{U(l.u);U(l.m)});s.t=sw(s.t);s.el={p:s.el.e,e:s.el.p};s.boost={p:s.boost.e,e:s.boost.p};s.vseq={p:s.vseq.e,e:s.vseq.p};s.deck={p:s.deck.e,e:s.deck.p};s.used=s.used?{p:s.used.e,e:s.used.p}:{p:{},e:{}};s.mk=s.mk?{p:s.mk.e,e:s.mk.p}:{p:0,e:0};if(s.ring)s.ring.side=s.ring.side==='p'?'e':'p';if(s.realm)s.realm.side=s.realm.side==='p'?'e':'p';if(s.dead)s.dead={p:s.dead.e,e:s.dead.p};if(s.sovs)s.sovs={p:s.sovs.e,e:s.sovs.p};if(s.skins)s.skins={p:s.skins.e,e:s.skins.p};if(s.vio)s.vio={p:s.vio.e,e:s.vio.p};
 s.lw=Object.fromEntries(Object.entries(s.lw).map(([k,v])=>[sw(k),v]));s.arr={p:s.arr.e,e:s.arr.p};for(const k of['p','e'])if(s.arr[k])s.arr[k].side=k;if(s.over)s.over=s.over==='VITÓRIA!'?'DERROTA':'VITÓRIA!';return s}
function applySnap(s){const o=G?{v:G.view&&G.view.id,s:G.sel&&G.sel.u.id,m:G.sel&&G.sel.mode,pl:G.place}:{};
 G=Object.assign(mirror(s),{sel:null,view:null,place:null});
 G.view=byId(o.v)||G.units.find(x=>x.sov&&x.side==='p')||G.units.find(x=>x.side==='p')||G.units[0];if(o.s&&byId(o.s)&&G.t==='p')G.sel={u:byId(o.s),mode:o.m};if(o.pl&&G.t==='p')G.place=o.pl;render()}
function playFx(f){const k=f[0];if(k==='pop'){const u=byId(f[1]);if(u)pop(u,f[2],f[3])}else if(k==='proj'){const a=byId(f[1]),b=byId(f[2]);if(a&&b)proj(a,b,f[3])}else if(k==='big')bigMsg(f[1],f[2]);else if(k==='alarm')alarm();else if(k==='modal')guestModal(f[1]);else if(k==='sfx')sfx(f[1]);else if(k==='jump')playJumpscare();else if(k==='pet')petShot(f[1]==='p'?'e':'p',f[2],f[3])}
function guestModal(sk){sfx('warn');const d=document.createElement('div');d.id='amsg';d.innerHTML='<img src="'+(SKINMSG[sk]||SPR.msg)+'">';const t0=Date.now();d.onclick=()=>{if(Date.now()-t0<600)return;d.remove();NET.send({t:'ok'})};document.body.appendChild(d)}

$('#menu').addEventListener('change',e=>{if(e.target&&e.target.id==='upl'){const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>contaUI(importCode(String(r.result)));r.readAsText(f)}});
const MVS={"both": "150-both.webp", "micM": "151-micm.webp", "micS": "152-mics.webp", "soloM": "153-solom.webp", "soloS": "154-solos.webp", "p2": "155-p2.webp", "soloM2": "156-solom2.webp", "soloS2": "157-solos2.webp", "card": "158-card.webp"};
/* visual da fase 1 com Neo Monika + buff Monika vs Senpai */
const MVSNEO={"both": "159-both.webp", "micM": "160-micm.webp", "micS": "161-mics.webp", "soloM": "162-solom.webp", "soloS": "163-solos.webp"};
/* ===== BUFF MONIKA VS SENPAI ===== */
const RAP={arrows:10,ms:10000,dmg:50,botMiss:.45,netGrace:700};
const MVS_SCREENS={"intro": "164-intro.jpg", "win": "165-win.jpg", "lose": "166-lose.jpg"}; // ⬅ telas prontas (data URI)
if(MVS_SCREENS.intro)INTRO.mvs=MVS_SCREENS.intro;if(MVS_SCREENS.win)VICT.mvs=MVS_SCREENS.win;if(MVS_SCREENS.lose)DEFEAT.mvs=MVS_SCREENS.lose;
BUFFS.mvs={n:'Monika vs Senpai',card:'monika',price:2000,plate:MVS.card,d:'Monika e Senpai viram dois Soberanos (1.300 HP cada). O microfone troca a cada 2 turnos seus e quem está sem ele é imune. Garotos Egocêntricos (<150 HP) elimina as tropas e inicia a fase 2.'};
CARDS.senpai={name:'Senpai',sov:1,img:MVS.soloS,hp:1300,atk:60,cost:0,emoji:'🎤',uni:'FNF',abs:['roses','thorns','rap'],pas:['💔 Garotos Egocêntricos (compartilhada): abaixo de 150 HP, elimina todas as tropas e inicia a fase 2.','😠 Competição de Ego: a cada 2 habilidades de Monika, a próxima de Senpai ganha +15%.','💘 Charme de Ídolo: com o microfone, +1 elixir por turno.']};
const pw=(u,v)=>Math.round(v*(u.boosted?1.15:1));
Object.assign(AB,{
 roses:{n:'Roses',c:3,t:'none',e:'🌹',fn:u=>G.units.filter(x=>x.side===u.side&&!x.sov).forEach(x=>heal(x,pw(u,80)))},
 thorns:{n:'Thorns',c:3,t:'none',e:'🌵',fn:u=>G.units.filter(x=>x.side!==u.side).forEach(x=>{if(G.units.includes(x)&&legal(u,'thorns_t',x))hit(u,x,pw(u,65))})},
 rap:{n:'Batalha de Rap',c:3,t:'enemy',e:'🎶',fn:(u,t)=>rapStart(u,t,pw(u,RAP.dmg))}});
AB.thorns_t={t:'enemy'};
const duoOf=s=>G.units.filter(x=>x.duo&&x.side===s&&!x.tf);
const micOk=u=>!u.duo||!!u.ph2||!!u.holds;
function setMic(s){const d=duoOf(s);if(!d.length)return;const want=Math.floor((Math.max(1,(G.micN&&G.micN[s])||1)-1)/2)%2?'senpai':'monika';
 const h=d.find(x=>x.card===want)||d[0];d.forEach(x=>x.holds=x===h);
 // o dono do microfone vem primeiro: efeitos que miram "o Soberano" acertam ele
 G.units=[h,...G.units.filter(x=>x!==h)]}
const _spawn0=spawn;spawn=function(side,id,o){const u=_spawn0(side,id,o);
 if(u&&id==='monika'&&u.sov&&G.skins&&G.skins[side]&&G.skins[side].mvs){const s=_spawn0(side,'senpai');for(const x of[u,s]){x.duo=1;x.skin='mvs';x.neo=G.skins[side].monika==='neo';x.hp=x.max=1300}u.x=64;s.x=36;s.y=u.y;u.holds=true}return u};
const _st0=_startTurn;_startTurn=function(s){G.micN=G.micN||{p:0,e:0};G.micN[s]++;setMic(s);
 const d=duoOf(s),sp=d.find(x=>x.card==='senpai'&&x.holds&&!has(x,'nullp'));
 _st0(s);if(sp&&G.units.includes(sp)&&!G.over){G.el[s]=Math.min(10,G.el[s]+1);log('💘 Charme de Ídolo: +1 elixir')}
 if(s==='p'){const h=duoOf(s).find(x=>x.holds);if(h){G.view=h;G.sel={u:h}}}render()};
function duoEgo(u){const d=duoOf(u.side);if(d.some(x=>x.egoUsed))return;
 const troops=G.units.filter(x=>!x.sov),sum=troops.filter(x=>x.side===u.side).reduce((a,x)=>a+Math.max(0,x.hp),0);
 d.forEach(x=>{x.egoUsed=1;x.ph2=1});const m=d.find(x=>x.card==='monika');if(m&&!m.abs.includes('jumpscare'))m.abs.push('jumpscare');
 troops.forEach(x=>{if(G.units.includes(x)){kill(x);allyDied(x)}});if(G.limbo)G.limbo=[];
 u.hp=Math.min(u.max,u.hp+Math.round(sum/2));G.p2fx=1;log('💔 Garotos Egocêntricos: fase 2!');sfxAll('xform');bigMsg('💔 GAROTOS<br>EGOCÊNTRICOS 💔','red');playJumpscare()}
const _ego0=egoMonika;egoMonika=function(u){u.duo?duoEgo(u):_ego0(u)};
const _raw0=_raw;_raw=function(t,a){if(t.duo&&!micOk(t)){pop(t,'IMUNE');return}_raw0(t,a);
 if(t.duo&&t.card==='senpai'&&t.hp>0&&t.hp<150&&G.units.includes(t)&&!has(t,'nullp'))duoEgo(t)};
const _die0=_die;_die=function(t){if(t.duo&&!t.tf){const o=duoOf(t.side).find(x=>x!==t);if(o){sfxAll('die');log(C(t).name+' caiu');kill(t);o.holds=true;o.x=50;setMic(t.side);return}}_die0(t)};
const _legal0=legal;legal=function(u,m,t){if(t.duo&&t.side!==u.side&&!micOk(t))return false;return _legal0(u,m,t)};
const _can0=canUse;canUse=function(u,k){return !G.rap&&micOk(u)&&_can0(u,k)};
const _use0=useAb;useAb=function(u,k,t,x){if(G.rap)return;if(NET.role==='guest')return _use0(u,k,t,x);if(!micOk(u))return;
 const d=u.duo?duoOf(u.side):[],sp=d.find(v=>v.card==='senpai');
 if(u.card==='senpai'){u.boosted=!!u.angry;u.angry=false}
 _use0(u,k,t,x);u.boosted=false;
 if(u.duo&&u.card==='monika'&&sp){sp.egoN=(sp.egoN||0)+1;if(sp.egoN>=2){sp.egoN=0;sp.angry=true;log('😠 Competição de Ego: Senpai ficou irritado')}}render()};
const _atk0=attack;attack=function(u,t){if(G.rap||!micOk(u))return;_atk0(u,t)};
const _end0=endTurn;endTurn=function(){if(G.rap)return;_end0()};
/* --- Batalha de Rap --- */
const ARW=['⬆️','⬇️','⬅️','➡️'];let rapPress=null;
function rapUI(dir,ms){let d=$('#rap');if(dir<0){if(d)d.remove();rapPress=null;return}
 if(!d){d=document.createElement('div');d.id='rap';d.innerHTML='<p>🎤 Batalha de Rap! Acerte a seta</p><div id="rapa"></div><div id="rapb">'+[2,0,1,3].map(i=>'<button data-d="'+i+'">'+ARW[i]+'</button>').join('')+'</div>';document.body.appendChild(d);
  d.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b&&rapPress)rapPress(+b.dataset.d)})}
 const a=$('#rapa');a.textContent=ARW[dir];a.style.animation='none';a.offsetWidth;a.style.animation='rapf '+ms+'ms linear forwards'}
document.addEventListener('keydown',e=>{const i=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].indexOf(e.key);if(i>=0&&rapPress){e.preventDefault();rapPress(i)}});
function rapMusic(){if(!SFX.isOn())return;try{const c=new(window.AudioContext||window.webkitAudioContext)(),m=[220,330,262,392,294,440,330,262];for(let i=0;i<RAP.ms/250;i++){const o=c.createOscillator(),g=c.createGain(),at=c.currentTime+i*.25;o.type=i%2?'square':'triangle';o.frequency.value=i%4?m[i%8]:110;g.gain.setValueAtTime(.09,at);g.gain.exponentialRampToValueAtTime(.001,at+.22);o.connect(g);g.connect(c.destination);o.start(at);o.stop(at+.23)}setTimeout(()=>c.close(),RAP.ms+500)}catch(e){}}
function rapStart(u,t,dmg){const game=G,def=t.side,remote=NET.role==='host'&&def==='e',ms=RAP.ms/RAP.arrows;G.rap={i:0};rapMusic();if(NET.role==='host')NET.fxq.push(['rapm']);
 const stop=()=>{if(G!==game)return;G.rap=null;rapUI(-1);if(remote){NET.fxq.push(['rap',-1]);pushSoon()}render();if(def==='p'&&G.t==='e'&&!NET.role)return};
 const next=()=>{if(G!==game)return rapUI(-1);if(G.over||!G.units.includes(t)||G.rap.i>=RAP.arrows)return stop();
  const n=++G.rap.i,dir=Math.random()*4|0;let done=false,timer;
  const end=ok=>{if(done||G!==game)return;done=true;clearTimeout(timer);game.rap&&(game.rap.cb=null);rapPress=null;
   if(!ok&&G.units.includes(t)&&!G.over)hit(u,t,dmg);else if(ok)pop(t,'🎵');};
  const t0=Date.now(),go=ok=>{end(ok);setTimeout(next,Math.max(0,ms-(Date.now()-t0)))};
  if(remote){G.rap.cb=(k,ok)=>{if(k===n)go(ok)};G.rap.dir=dir;NET.fxq.push(['rap',dir,ms,n]);pushSoon();timer=setTimeout(()=>go(false),ms+RAP.netGrace)}
  else if(def==='p'){rapUI(dir,ms);rapPress=k=>go(k===dir);timer=setTimeout(()=>go(false),ms)}
  else timer=setTimeout(()=>go(Math.random()>=RAP.botMiss),ms)};
 setTimeout(next,300)}
const _fx0=playFx;playFx=function(f){if(f[0]==='rapm')return rapMusic();if(f[0]==='rap'){const[,dir,ms,n]=f;rapUI(dir,ms);if(dir>=0){let used=false;const send=ok=>{if(used)return;used=true;NET.send({t:'rap',n,ok})};rapPress=k=>send(k===dir);setTimeout(()=>send(false),ms)}return}_fx0(f)};
const _msg0=onMsg;onMsg=function(c,m){if(m&&m.t==='rap'){if(c===NET.conn&&NET.role==='host'&&G&&G.rap&&G.rap.cb)G.rap.cb(m.n,!!m.ok);return}_msg0(c,m)};
/* --- visual: sprites originais + HP real por cima dos rótulos --- */
const POS={senpai:11.2,monika:51.8},SOLO={senpai:11.2,monika:32};
const _rd0=_render;_render=function(){_rd0();if(!G)return;
 for(const s of['p','e']){const d=duoOf(s);if(!d.length)continue;const two=d.length>1,p2=!!d[0].ph2,h=d.find(x=>x.holds)||d[0];
  const key=!two?(d[0].card==='monika'?'soloM':'soloS')+(p2?'2':''):p2?'p2':G.t!==s?'both':h.card==='monika'?'micM':'micS';
  for(const u of d){const el=document.querySelector('#units [data-id="'+u.id+'"]');if(!el)continue;
   const left=u.card==='senpai',x=two?(left?POS.senpai:POS.monika):(p2&&u.card==='monika'?52:SOLO[u.card]);
   el.classList.add('duo',two?(left?'dl':'dr'):'d1');el.style.left='50%';if(left&&two)el.style.zIndex=Math.round(u.y)-1;
   const off=two&&!left?50:0,sc=two?2:1;
   el.innerHTML=(!two||left?'<img class="dimg" src="'+((d[0].neo&&MVSNEO[key])||MVS[key])+'">':'')+'<div class="dhp" style="left:'+(x-off)*sc+'%;width:'+37*sc+'%"><i style="width:'+Math.max(0,u.hp/u.max*100)+'%"></i><b>❤️ '+u.hp+'</b></div><div class="dic" style="left:'+(x-off)*sc+'%">'+(micOk(u)?(u.holds?'🎤':''):'🛡️')+(u.angry?'😠':'')+u.fx.map(f=>fxb(f)).join(' ')+'</div>'}}};
document.head.insertAdjacentHTML('beforeend',`<style>#units .u.duo{width:calc(var(--dw)/2)!important;height:var(--dw)!important;padding:0!important;margin:0!important;--dw:min(190px,50vw);overflow:visible}
#units .u.duo.dl{transform:translate(-100%,-50%)!important}#units .u.duo.dr{transform:translate(0,-50%)!important}#units .u.duo.d1{width:var(--dw)!important;transform:translate(-50%,-50%)!important}
.duo .dimg{position:absolute;left:0;top:0;width:var(--dw)!important;max-width:none!important;height:var(--dw)!important;pointer-events:none}
.dhp{position:absolute;top:14%;height:10%;background:#14163a;border:2px solid #2a7fff;border-radius:5px;overflow:hidden;box-sizing:border-box;z-index:2}.dhp i{position:absolute;left:0;top:0;bottom:0;background:#a3123f}.dhp b{position:relative;display:block;text-align:center;font-size:11px;line-height:1.3;color:#fff}
.dic{position:absolute;top:25%;z-index:2;font-size:14px}
#rap{position:fixed;left:0;right:0;bottom:0;z-index:9999;background:#2b0718ee;color:#fff;text-align:center;padding:8px 8px 20px}#rapa{font-size:64px}#rapb button{font-size:30px;width:68px;height:60px;margin:4px;touch-action:none}@keyframes rapf{to{opacity:.15;transform:translateY(12px)}}</style>`);
const _lo0=loadout;loadout=function(){const o=_lo0();o.mvs=!!(eq().mvs&&inv().buffs.mvs);return o};
const ACH_ART={"talk": ["167.jpg", "168.jpg", "169.jpg", "170.jpg", "171.jpg", "172.jpg", "173.jpg", "174.jpg", "175.jpg"], "banner": "176-banner.jpg", "card": "177-card.jpg", "sprite": "178-sprite.webp", "spirit": "179-spirit.webp"};
/* ===== TROPA SENPAI (FNF) — valores ajustáveis ===== */
const SENPAI_CFG={cost:4,hp:700,atk:60,abs:['roses','thorns','rap'],charmChance:.25,spirit:{hp:500,atk:60,abs:['thorns','rap'],charm:0}};
{const S=SENPAI_CFG,c={img:ACH_ART.sprite,card:ACH_ART.card,emoji:'🎤',uni:'FNF'},pas=['💔 Garoto Egocêntrico: ao morrer, vira Spirit Senpai no mesmo lugar (uma vez).'];
CARDS.senpaiT={...c,name:'Senpai',hp:S.hp,atk:S.atk,cost:S.cost,abs:S.abs,pas:[...pas,'💘 Charme de Ídolo: '+S.charmChance*100+'% de chance de +1 elixir por turno.']};
CARDS.spiritSenpai={...c,name:'Spirit Senpai',base:'senpaiT',img:ACH_ART.spirit,hp:S.spirit.hp,atk:S.spirit.atk,cost:0,abs:S.spirit.abs,elx:S.spirit.charm,pas}}
AB.roses.d='Cura 80 HP de todas as tropas aliadas (não cura Soberanos).';AB.thorns.d='65 de dano em todos os inimigos.';AB.rap.d='Minijogo de ritmo: 50 de dano no alvo por seta errada.';
function morphFx(id){if(NET.role==='host')NET.fxq.push(['morph',id]);(window.MORPH=window.MORPH||{})[id]=Date.now();sfx('xform');render();setTimeout(render,1300)}
const _die1=_die;_die=function(t){
 if(t.card==='senpaiT'&&!t.tf){const c=CARDS.spiritSenpai;Object.assign(t,{card:'spiritSenpai',hp:c.hp,max:c.hp,atk:c.atk,abs:c.abs.slice(),cd:{},fx:t.fx.filter(f=>f.k==='timed')});delete t.o;log('💔 Garoto Egocêntrico: Senpai virou Spirit Senpai');morphFx(t.id);return}
 if(t.duo&&!t.tf)achEmit('duoDeath',{card:t.card,side:t.side,alive:G.units.some(x=>x.duo&&x.side===t.side&&x!==t)});_die1(t)};
const _st1=_startTurn;_startTurn=function(s){_st1(s);if(G.over)return;const u=G.units.find(x=>x.side===s&&x.card==='senpaiT'&&!has(x,'nullp'));
 if(u&&Math.random()<SENPAI_CFG.charmChance){G.el[s]=Math.min(10,G.el[s]+1);log('💘 Charme de Ídolo (tropa): +1 elixir');pop(u,'💘 +1')}render()};
/* ===== CONQUISTAS =====
   Nova conquista: adicione um objeto em ACHS. reward.type: troop | skin | buff | pet | coins (com amount) | custom (com grant()).
   requires: id de outra conquista (encadeamento). on: evento; check(ev) usa side 'p' = o próprio jogador. */
const ACHS=[{id:'senpai_chr',name:'senpai.chr',desc:'Mate o Senpai adversário com a Monika dele ainda viva, ou deixe o seu Senpai morrer com a sua Monika ainda viva.',
 reward:{type:'troop',id:'senpaiT',label:'Tropa Senpai'},requires:null,banner:ACH_ART.banner,cutscene:ACH_ART.talk,
 on:'duoDeath',check:e=>e.card==='senpai'&&e.alive}];
const hasAch=id=>!!(inv().ach||{})[id],repOn=()=>REP===null?!!inv().rep:REP;let REP=null;
const locked=(type,id)=>ACHS.some(a=>a.reward.type===type&&a.reward.id===id&&!hasAch(a.id));
const exclusive=(type,id)=>ACHS.some(a=>a.reward.type===type&&a.reward.id===id);
function grant(a){const i=inv(),r=a.reward;(i.ach=i.ach||{})[a.id]=1;const bag={skin:'skins',buff:'buffs',pet:'pets'}[r.type];if(bag)(i[bag]=i[bag]||{})[r.id]=1;ST.set('uc_inv',i);if(r.type==='coins')addCoins(r.amount);if(r.grant)r.grant()}
const ACHQ=[],ACHSEEN={};window.ACHBUSY=false;
function achCheck(on,ev,otherRep){for(const a of ACHS){if(a.on!==on||(a.requires&&!hasAch(a.requires))||!a.check(ev))continue;if(a.goal&&!hasAch(a.id)){const i=inv();i.prog=i.prog||{};const n=i.prog[a.id]=(i.prog[a.id]||0)+1;ST.set('uc_inv',i);if(n<a.goal)continue}const k=(G&&G.gid)+a.id;if(ACHSEEN[k])continue;
  if(!hasAch(a.id)){ACHSEEN[k]=1;grant(a);ACHQ.push({a,full:true});achCheck('ach',{id:a.id})}
  else if(a.cutscene&&repOn()&&(!NET.role||otherRep)){ACHSEEN[k]=1;ACHQ.push({a,full:false})}}
 achNext()}
function achEmit(on,ev){if(NET.role==='guest')return;achCheck(on,ev,!!(NET.gd&&NET.gd.rep));
 if(NET.role==='host')NET.fxq.push(['ach',on,{...ev,side:ev.side==='p'?'e':'p'},repOn()])}
function achNext(){if(ACHBUSY||!ACHQ.length)return;ACHBUSY=true;const{a,full,menu}=ACHQ.shift();
 const end=()=>{ACHBUSY=false;if(ACHQ.length)achNext();else if(!menu&&a.cutscene&&G&&G.over){playEnding();render()}},
  banner=()=>{if(!full)return end();const d=document.createElement('div');d.id='achb';d.innerHTML=a.soImg?'<img src="'+a.banner+'" alt="Conquista desbloqueada: '+a.name+'">':(a.banner?'<img src="'+a.banner+'">':'')+'<b>🏆 '+a.name+' — Recompensa: '+a.reward.label+'</b><small>'+a.desc+'</small>';document.body.appendChild(d);sfx('win');
   requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.add('on')));setTimeout(()=>d.classList.remove('on'),4500);setTimeout(()=>{d.remove();end()},5200)};
 if(!a.cutscene)return banner();
 const d=document.createElement('div');d.id='achc';if(a.overlay)d.className='ov';let n=0,t=Date.now();d.innerHTML='<img src="'+a.cutscene[0]+'"><small>toque para continuar ('+1+'/'+a.cutscene.length+')</small>';document.body.appendChild(d);
 d.onclick=()=>{if(Date.now()-t<450)return;t=Date.now();if(++n>=a.cutscene.length){d.remove();if(!menu&&a.aoFim)a.aoFim();return banner()}d.firstChild.src=a.cutscene[n];d.lastChild.textContent='toque para continuar ('+(n+1)+'/'+a.cutscene.length+')';sfx('click')}}
const _fx1=playFx;playFx=function(f){if(f[0]==='ach')return achCheck(f[1],f[2],f[3]);if(f[0]==='morph')return morphFx(f[1]);_fx1(f)};
/* exclusividade: nada disso é comprável */
const _buy0=buy;buy=function(k,id){return exclusive(k,id)?'Exclusivo de conquista.':_buy0(k,id)};
const _bp0=buyPet;buyPet=function(id){return exclusive('pet',id)?'Exclusivo de conquista.':_bp0(id)};
const _row0=itemRow;itemRow=function(k,id){return locked(k,id)?'':_row0(k,id)};
/* lobby */
PAGES.ach='Conquistas';PAGES.cfg='Configurações';
const ACHTABS=[['troop','Personagens'],['skin','Skins'],['buff','Buffs'],['pet','Pets'],['coins','Moedas']];let ACHTAB='troop';
MB.ach=()=>{const l=ACHS.filter(a=>a.reward.type===ACHTAB);$('#mbody').innerHTML='<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;width:100%">'+ACHTABS.map(([k,n])=>'<button class="mb tg'+(k===ACHTAB?' sel':'')+'" data-achtab="'+k+'">'+n+'</button>').join('')+'</div>'+(l.map(a=>'<div class="irow" style="flex-direction:column"><b>'+(hasAch(a.id)?'🏆 ':'🔒 ')+a.name+'</b><small>Recompensa: '+a.reward.label+'</small><small>'+(hasAch(a.id)?a.desc:'Condição secreta')+'</small>'+(a.cutscene&&hasAch(a.id)&&repOn()?'<button class="mb" data-cut="'+a.id+'">▶ Rever cutscene</button>':'')+'</div>').join('')||'<p>Nenhuma conquista aqui ainda.</p>')};
$('#menu').addEventListener('click',e=>{const b=e.target.closest('[data-achtab]');if(b){ACHTAB=b.dataset.achtab;MB.ach()}const c=e.target.closest('[data-cut]');if(c){ACHQ.push({a:ACHS.find(a=>a.id===c.dataset.cut),full:false,menu:true});achNext()}});
MB.cfg=()=>{const b=(v,l)=>{const on=repOn()===!!v;return'<button class="mb tg'+(on?' sel':'')+'" data-rep="'+v+'" aria-pressed="'+on+'">'+(on?'✓ ':'')+l+'</button>'};$('#mbody').innerHTML='<p><b>Cutscenes repetidas</b></p><div style="display:flex;gap:10px;justify-content:center;width:100%">'+b(1,'ON')+b(0,'OFF')+'</div><p><small>Com ON, as cutscenes repetem mesmo para quem já tem a conquista (sem nova recompensa) e podem ser revistas em Conquistas. No 1v1 online, os dois jogadores precisam estar em ON.</small></p>'};
$('#menu').addEventListener('click',e=>{const b=e.target.closest('[data-rep]');if(b){REP=!!+b.dataset.rep;const i=inv();i.rep=+b.dataset.rep;ST.set('uc_inv',i);MB.cfg()}});
/* música e sons ficam dentro de Configurações */
{const AUD=[$('#musicb'),$('#sfxb')];AUD.forEach(x=>x.remove());const cfg=MB.cfg;MB.cfg=()=>{cfg();const d=document.createElement('div');d.style.cssText='display:flex;flex-direction:column;align-items:center;gap:10px;width:100%';d.innerHTML='<p><b>Áudio</b></p>';d.append(...AUD);$('#mbody').prepend(d)}}
/* sprites da tropa com HP real sobre o rótulo desenhado */
const _rd1=_render;_render=function(){_rd1();if(!G)return;for(const u of G.units){if(u.card!=='senpaiT'&&u.card!=='spiritSenpai')continue;const el=document.querySelector('#units [data-id="'+u.id+'"]');if(!el)continue;
 el.classList.add('snp');el.classList.toggle('doki',u.skin==='doki');el.classList.toggle('morph',Date.now()-((window.MORPH||{})[u.id]||0)<1200)}};
document.head.insertAdjacentHTML('beforeend',`<style>#units .u.snp .sp img{display:block;width:160px;max-width:none;height:auto;margin:0 -32px}
#units .u.snp.doki .sp img{width:115px;margin:0 -9.5px}
#units .u.trp{width:130px!important;height:130px!important;padding:0!important}.u.trp .timg{width:130px!important;height:130px!important;max-width:none!important}.u.trp .dhp b{font-size:9px}
.u.snp.morph{animation:morph 1.2s steps(8)}@keyframes morph{0%{filter:brightness(4)}30%{filter:hue-rotate(140deg) saturate(4);margin-left:-8px}60%{filter:invert(1);margin-left:8px}100%{filter:none}}
#menu button.mb.tg{width:130px;padding:12px}#menu button.mb.tg.sel{background:linear-gradient(#8a3dff,#5a14c0);border-color:#d9b6ff}
#achc{position:fixed;inset:0;z-index:1000;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer}#achc img{max-width:100%;max-height:94%;object-fit:contain}#achc small{color:#ccc;padding:4px}
#achc.ov{background:transparent}#achc.ov img{width:min(94vw,640px);height:auto;max-height:45%}#achc.ov small{background:#000c;color:#fff;border-radius:6px;padding:4px 10px;margin-top:6px}
#achb{position:fixed;z-index:1001;top:0;left:50%;width:min(96vw,460px);transform:translate(-50%,-110%);transition:transform .6s ease;background:#1b0b2e;color:#fff;border-radius:0 0 14px 14px;text-align:center;padding-bottom:6px}#achb.on{transform:translate(-50%,0)}#achb img{width:100%;display:block}#achb b,#achb small{display:block;padding:2px 8px}</style>`);
const DUST={"n": "180-n.webp", "bt": "181-bt.webp", "lb": "182-lb.webp", "card": "183-card.webp", "banner": "184-banner.jpg"};
/* ===== SKIN DUST SANS + conquista "A Poeira de uma Mente Perdida" ===== */
SKINSPR.dust={sans:{img:DUST.n,imgBT:DUST.bt,imgSL:DUST.n},lbsans:{img:DUST.lb}};SKINCARD.dust={sans:DUST.card};
SKINS.dustsans={n:'Dust Sans',card:'sans',key:'dust',price:0,plate:DUST.card,d:'Exclusiva de conquista. Muda a aparência de Sans (normal, Bad Time e Last Breath).'};
ACHS.push({id:'dust_sans',name:'A Poeira de Uma Mente Perdida',desc:'Finalize 100 inimigos com Sans.',reward:{type:'skin',id:'dustsans',label:'Skin Dust Sans'},requires:null,banner:DUST.banner,goal:100,on:'sansKill',check:e=>e.side==='p'});
const MCH={"spr": "185-spr.webp", "card": "186-card.webp", "ban": "187-ban.webp"};
/* ===== PET MONIKA CHIBI + conquista Sistema Restaurado ===== */
PETS.monichibi={n:'Monika Chibi',r:'Lendário',c:'#fc3',price:0,a:'Roubo de Arquivos',d:'Passiva: a cada turno seu, 15% de chance de invocar no seu campo uma tropa do deck inimigo, com 50% da vida máxima. É um clone: não bloqueia a mesma carta do seu deck. Não invoca Soberanos.'};PETIMG.monichibi=MCH.card;PETSPR.monichibi=MCH.spr;
ACHS.push({id:'sistema_restaurado',name:'Sistema Restaurado',desc:'Mate o boss da Monika pela primeira vez.',reward:{type:'pet',id:'monichibi',label:'Pet Monika Chibi'},requires:null,banner:MCH.ban,on:'bossMonika',check:e=>e.side==='p'});
function rouboArquivos(s,say){const o=s==='p'?'e':'p';
 /* invoca no seu campo uma tropa do DECK inimigo, com 50% da vida máxima (o deck dele não muda) */
 const pool=G.deck[o].filter(id=>!G.units.concat(G.realm&&G.realm.hid||[]).some(x=>x.clone&&own(x)===s&&ident(x)===id));if(!pool.length)return;
 const u=spawn(s,pick(pool));if(!u)return;u.clone=1;u.hp=Math.max(1,Math.ceil(u.max*.5));say('corrompeu os arquivos e invocou '+C(u).name+' do deck inimigo!');pop(u,'💾');render()}
const NART={"sd": "188-sd.webp", "sp": "189-sp.webp", "gn": "190-gn.webp", "gb": "191-gb.webp", "psd": "192-psd.webp", "pgn": "193-pgn.webp", "bclube": "194-bclube.webp", "bsoul": "195-bsoul.webp"};
/* ===== SKINS SENPAI DOKI e GENO SANS + conquistas ===== */
SKINSPR.doki={senpaiT:{img:NART.sd},spiritSenpai:{img:NART.sp}};SKINCARD.doki={senpaiT:NART.psd,spiritSenpai:NART.psd};
SKINS.senpaidoki={n:'Senpai Doki',card:'senpaiT',key:'doki',price:0,plate:NART.psd,d:'Exclusiva de conquista. Muda a aparência do Senpai e do Spirit Senpai.'};
SKINSPR.geno={sans:{img:NART.gn,imgBT:NART.gb,imgSL:NART.gn},lbsans:{img:NART.gb}};SKINCARD.geno={sans:NART.pgn};
SKINS.genosans={n:'Geno Sans',card:'sans',key:'geno',price:0,plate:NART.pgn,d:'Exclusiva de conquista. Muda a aparência de Sans (normal, Bad Time e Last Breath).'};
ACHS.push({id:'novo_membro',name:'Novo Membro do Clube',desc:'Tenha Senpai, Monika, Sayori, Yuri e Natsuki vivos no seu campo ao mesmo tempo.',reward:{type:'skin',id:'senpaidoki',label:'Skin Senpai Doki'},requires:null,banner:NART.bclube,on:'clube',check:e=>e.side==='p'},
 {id:'fantasma_almas',name:'O Fantasma e as Almas',desc:'Alcance o estado Soulless 15 vezes, com qualquer carta.',reward:{type:'pet',id:'napsta',label:'Pet Napstablook'},requires:null,banner:'196-banner.jpg',goal:15,on:'soullessAny',check:e=>e.side==='p'},
 {id:'resquicios_alma',name:'Resquícios de Uma Alma',desc:'Alcance o estado Soulless no Sans 15 vezes.',reward:{type:'skin',id:'genosans',label:'Skin Geno Sans'},requires:null,banner:NART.bsoul,goal:15,on:'soulless',check:e=>e.side==='p'});
const _rc=render;render=function(){const r=_rc.apply(this,arguments);if(G&&G.units&&!G.over&&NET.role!=='guest')for(const s of['p','e']){const tem=(...c)=>G.units.some(u=>u.side===s&&u.hp>0&&c.includes(u.card));
 if(!(G.clube||(G.clube={}))[s]&&tem('senpai','senpaiT','spiritSenpai')&&tem('monika')&&tem('sayori','sayori2')&&tem('yuri')&&tem('natsuki')){G.clube[s]=1;achEmit('clube',{side:s})}}return r};
const isSans=u=>u&&(u.card==='sans'||u.card==='lbsans');
const _die2=_die;_die=function(t){const by=G.dot||(isSans(G.hk)?G.hk.side:null),side=t.side,over=G.over;_die2(t);
 if(by&&by!==side&&(!G.units.includes(t)||(!over&&G.over)))achEmit('sansKill',{side:by})};
const _use1=useAb;useAb=function(u,k,t,x){const sans=isSans(u),old=t&&t.fx&&t.fx.find(f=>f.k==='poison');_use1(u,k,t,x);
 const p=sans&&t&&t.fx&&t.fx.find(f=>f.k==='poison');if(p&&p!==old)p.by=u.side};
const _rd2=_render;_render=function(){_rd2();if(!G)return;for(const u of G.units){if(u.skin!=='dust'||!isSans(u))continue;const el=document.querySelector('#units [data-id="'+u.id+'"]');if(!el)continue;
 el.classList.add('trp');el.innerHTML='<img class="timg" src="'+spriteFor(u)+'"><div class="dhp" style="left:38.6%;width:36.1%;top:16.4%"><i style="width:'+Math.max(0,u.hp/u.max*100)+'%"></i><b>❤️ '+u.hp+'</b></div><div class="dic" style="left:2%;top:30%">'+u.fx.map(f=>fxb(f)).join(' ')+'</div>'}};
/* ===== conquista Consciência Além da Tela + ícone de perfil ===== */
const ICONS={alem:{n:'Consciência Além da Tela',img:"197-img.webp"}};
ACHS.push({id:'alem_tela',name:'Consciência Além da Tela',desc:'Com todas as outras tropas do seu deck já mortas, fique com apenas Sans e Monika vivos no campo.',reward:{type:'coins',amount:250,label:'Ícone de perfil + 250 moedas',grant:()=>{const i=inv();(i.icons=i.icons||{}).alem=1;ST.set('uc_inv',i)}},requires:null,banner:"198-banner.webp",soImg:1,overlay:1,cutscene:["199.webp","200.webp"],on:'alemTela',check:e=>e.side==='p'});
const _rAT=render;render=function(){const r=_rAT.apply(this,arguments);if(G&&G.units&&G.deck&&!G.over&&NET.role!=='guest')for(const s of['p','e']){
 if((G.alem||(G.alem={}))[s])continue;const v=G.units.filter(u=>u.side===s&&u.hp>0);
 if(v.some(isSans)&&v.some(u=>u.card==='monika')&&v.every(u=>isSans(u)||u.card==='monika')&&!(G.limbo||[]).some(l=>l.u.side===s)&&(G.mode==='sobrev'?!G.prep&&G.bench[s].every(id=>id==='sans'):G.deck[s].every(id=>id==='sans'||(G.used&&G.used[s]&&G.used[s][id])))){G.alem[s]=1;achEmit('alemTela',{side:s})}}return r};
/* ===== conquista Aniquilador de Soberanos ===== */
ACHS.push({id:'aniquilador',name:'Aniquilador de Soberanos',desc:'Elimine o Soberano inimigo, com a vida cheia, em um único golpe.',reward:{type:'coins',amount:1000,label:'1000 moedas'},requires:null,on:'umGolpe',check:e=>e.side==='p'});
const _rawAn=_raw;_raw=function(t,a){const cheio=t.sov&&!t.tf&&t.hp>=t.max,antes=G.over;_rawAn(t,a);if(cheio&&!antes&&G.over&&t.hp<=0)achEmit('umGolpe',{side:t.side==='p'?'e':'p'})};
/* ===== conquista A Chegada ===== */
ACHS.push({id:'a_chegada',name:'A Chegada',desc:'Presencie a fase 2 do Verity (The Arrival).',reward:{type:'coins',amount:100,label:'100 moedas'},requires:null,on:'chegada',check:()=>true});
const _arrive=arrive;arrive=function(v){_arrive(v);achEmit('chegada',{side:'p'})};
/* ===== conquistas Clube de Literatura e Pai e Mascote ===== */
ACHS.push({id:'clube_lit',name:'Clube de Literatura',desc:'Tenha Monika, Sayori, Yuri e Natsuki juntas no seu campo.',reward:{type:'coins',amount:150,label:'150 moedas'},requires:null,on:'clubeLit',check:e=>e.side==='p'},
 {id:'pai_mascote',name:'Pai e Mascote',desc:'Tenha Dave Mustaine e Vic Rattlehead no seu campo ao mesmo tempo.',reward:{type:'coins',amount:100,label:'100 moedas'},requires:null,on:'paiMascote',check:e=>e.side==='p'});
const _rCL=render;render=function(){const r=_rCL.apply(this,arguments);if(G&&G.units&&!G.over&&NET.role!=='guest')for(const s of['p','e']){const tem=(...c)=>G.units.some(u=>u.side===s&&u.hp>0&&c.includes(u.card));
 const marca=(k,ok)=>{const f=G[k]||(G[k]={});if(!f[s]&&ok){f[s]=1;achEmit(k,{side:s})}};
 marca('clubeLit',tem('monika')&&tem('sayori','sayori2')&&tem('yuri')&&tem('natsuki'));marca('paiMascote',tem('dave')&&tem('vic'))}return r};
/* ===== Tropa Senpai não entra com Monika usando o buff Monika vs Senpai ===== */
function senpaiClash(cards,sov,mvs=loadout().mvs){return !!mvs&&sov==='monika'&&(cards||[]).includes('senpaiT')}
function senpaiAviso(){let d=$('#senpaiav');if(!d){d=document.createElement('div');d.id='senpaiav';d.setAttribute('role','alert');d.style.cssText='position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);z-index:10000;width:min(86vw,360px);box-sizing:border-box;padding:18px;text-align:center;font-weight:bold;color:#fff;background:#5a0f2e;border:3px solid #ff6f9f;border-radius:12px;pointer-events:none';document.body.appendChild(d)}d.textContent='Não pode haver 2 Senpais no deck';clearTimeout(d._t);d._t=setTimeout(()=>d.remove(),2800)}
const _tdS=toggleDeck;toggleDeck=function(id){if(id==='senpaiT'&&!BD.includes(id)&&senpaiClash([id],BSOV))return senpaiAviso();_tdS(id)};
const _teS=toggleEq;toggleEq=function(kind,id){if(kind==='buff'&&id==='mvs'&&!isEq('buff',id)&&senpaiClash(BD,BSOV,true))return senpaiAviso();_teS(kind,id)};
const _inS=init;init=function(dk,sv,edk,esv,eqs){if(!eqs&&MODO!=='sobrev'&&senpaiClash(dk||LASTDK||DECK,sv||LASTSV||'monika')){showMenu();return senpaiAviso()}_inS(dk,sv,edk,esv,eqs)};
/* ===== MODOS DE JOGO =====
   Novo modo: adicione em MODOS. */
const MODOS={sob:{n:'Batalha de Soberanos',d:'O modo padrão: derrote o Soberano inimigo.'},sobrev:{n:'Sobrevivência',d:'Sem Soberanos e sem ataque básico: só tropas e pets. Quem está atrás de um aliado não pode ser alvo. Posicione as 8 cartas de graça e elimine todas as tropas inimigas.'}};
var MODO='sob';
const SUMK=['arq','chibi','natsukiChr','yuriChr','hangar','giveLife','joinUs','guardia','protetor','violaxum','despertar','ajuda'];
function campoN(s){return allU().filter(x=>!x.sov&&x.side!=='n'&&own(x)===s).length}
const _cuM=canUse;canUse=function(u,k){if(G.mode==='sobrev'&&SUMK.includes(k)&&(u.invocou||campoN(u.side)>=8))return false;return _cuM(u,k)};
const _uaM=useAb;useAb=function(u,k,t,x){if(G.mode!=='sobrev'||NET.role==='guest'||!SUMK.includes(k))return _uaM(u,k,t,x);if(u.invocou||campoN(u.side)>=8)return;const antes=uid;_uaM(u,k,t,x);if(uid>antes){u.invocou=1;render()}};
AB.incendiar.d+=' Na Sobrevivência basta 1 Bear aliado (sem Atrocity).';
function iniciarSobrev(){Object.assign(G,{mode:'sobrev',prep:true,bench:{p:G.deck.p.slice(),e:G.deck.e.slice()},sovs:null,gid:Math.random().toString(36).slice(2,9)});G.view=null;G.log.push('🏕️ Sobrevivência: posicione todas as suas cartas.');
 if(!NET.role)G.deck.e.forEach((id,i)=>posicionar('e',id,14+(i%4)*24,i<4?17:35));render()}
function posicionar(s,id,x,y){if(!G.prep||!G.bench[s].includes(id))return;
 if(NET.role==='guest'){NET.send({t:'place',id,x,y:100-y});return}
 const u=spawn(s,id);if(!u)return;G.bench[s]=G.bench[s].filter(c=>c!==id);if(isFinite(x)&&isFinite(y)){u.x=Math.min(90,Math.max(10,x));u.y=s==='p'?Math.min(88,Math.max(57,y)):Math.min(43,Math.max(12,y))}
 if(s==='p')G.view=u;sfxAll('summon');
 if(!G.bench.p.length&&!G.bench.e.length){G.prep=false;log('⚔️ Todas as cartas em campo. Começou!');startTurn('p')}render();if(NET.role==='host')pushSoon()}
const _msgM=onMsg;onMsg=function(c,m){if(m&&m.t==='place'){if(NET.role==='host'&&c===NET.conn&&G&&G.prep)posicionar('e',m.id,+m.x,+m.y);return}_msgM(c,m)};
const _snapM=snap;snap=function(){const o=_snapM();if(G.mode)Object.assign(o,{mode:G.mode,prep:G.prep,bench:{p:G.bench.p.slice(),e:G.bench.e.slice()}});return o};
const _apM=applySnap;applySnap=function(o){if(o.mode){o.bench={p:o.bench.e,e:o.bench.p};if(o.prep)o.t='e'}_apM(o)};
function fimSobrev(){if(!G||G.mode!=='sobrev'||G.prep||G.over||NET.role==='guest')return;const vivo=s=>campoN(s)>0||G.limbo.some(l=>own(l.u)===s);const p=vivo('p'),e=vivo('e');if(p&&e)return;G.over=(p||(!e&&G.t==='p'))?'VITÓRIA!':'DERROTA';render();if(NET.role==='host')pushSoon()}
const _rdM=_render;_render=function(){_rdM();if(!G)return;const sb=G.mode==='sobrev',h=$('#hand');$('#endb').style.visibility=sb&&G.prep?'hidden':'';h.style.display=sb&&!G.prep?'none':'';
 if(!sb)return;if(!G.prep){setTimeout(fimSobrev,0);return}
 h.querySelectorAll('.hc').forEach(c=>{if(!G.bench.p.includes(c.dataset.c))return c.remove();c.style.opacity=1;const k=c.querySelector('.cost');if(k)k.textContent='0'});
 $('#panel').innerHTML='<div class="ab"><b>🏕️ Sobrevivência</b><span>'+(G.bench.p.length?'Toque numa carta e depois na sua metade da arena. Faltam '+G.bench.p.length+'.':'Aguardando o adversário posicionar as cartas…')+'</span></div>'};
function modoUI(){const d=document.createElement('div');d.id='modos';d.style.cssText='display:flex;flex-direction:column;align-items:center;gap:8px;width:100%';let aberto=false;
 const draw=()=>{d.innerHTML='<button class="mb" data-mab="1" style="display:block;text-align:center">🎮 Modos de jogo: '+MODOS[MODO].n+'</button>'+(aberto?Object.entries(MODOS).map(([k,m])=>'<button class="mb tg'+(k===MODO?' sel':'')+'" data-modo="'+k+'" style="display:block;text-align:center;width:min(300px,90%)">'+(k===MODO?'✓ ':'')+m.n+'<br><small>'+m.d+'</small></button>').join(''):'')};
 d.onclick=e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();if(b.dataset.modo){MODO=b.dataset.modo;aberto=false}else aberto=!aberto;draw()};draw();$('#mbody').prepend(d)}
for(const k of['play','room']){const f=MB[k];MB[k]=(...a)=>{f(...a);modoUI()}}
/* Sobrevivência: quem está atrás de um aliado não pode ser alvo. Ajuste a largura da "coluna" em COBERTURA (% da arena). */
const COBERTURA={dx:12,dy:5};
function coberto(t){return G.mode==='sobrev'&&!G.prep&&G.units.some(f=>f!==t&&f.side===t.side&&Math.abs(f.x-t.x)<=COBERTURA.dx&&(t.side==='p'?t.y-f.y:f.y-t.y)>=COBERTURA.dy)}
const _lgC=legal;legal=function(u,m,t){if(m!=='thorns_t'&&t.side!==u.side&&coberto(t))return false;return _lgC(u,m,t)};
const _rdC=_render;_render=function(){_rdC();if(!G||G.mode!=='sobrev'||G.prep)return;for(const u of G.units){if(!coberto(u))continue;const el=document.querySelector('#units [data-id="'+u.id+'"]');if(el)el.insertAdjacentHTML('beforeend','<div style="position:absolute;right:0;top:28px;font-size:16px" title="Protegido">🛡️</div>')}};
const BOSSART={"monika": "201-monika.webp", "sayori": "202-sayori.webp", "yuri": "203-yuri.webp", "natsuki": "204-natsuki.webp"};
/* ===== BOSS FIGHT =====
   Novo Boss: adicione em BOSSES (vida, habilidades e mini Bosses). */
const BOSSES={monika:{n:'Monika',d:'2 fases, 3.000 de vida em cada. Luta ao lado de Sayori, Yuri e Natsuki.',card:'monika',hp:3000,abs:['manip','bug','arq'],
 minis:[{card:'sayori',hp:1000,abs:['cura','energia','chibi'],x:17},{card:'natsuki',hp:1000,abs:['cupcakes','glitch'],x:50},{card:'yuri',hp:1000,abs:['markov','facada'],x:83}]}};
var BOSS=null,chamandoBoss=false;
AB.facada={n:'Facada',c:0,t:'enemy',e:'🔪',d:'Causa 100 de dano.',fn:(u,t)=>hit(u,t,100)};
function iniciarBoss(){const B=BOSSES[BOSS];Object.assign(G,{mode:'boss',fase:1,sovs:null,gid:Math.random().toString(36).slice(2,9)});G.pets.e='';G.deck.e=[];
 const m=spawn('e',B.card);Object.assign(m,{boss:'boss',hp:B.hp,max:B.hp,abs:B.abs.slice(),egoUsed:1,x:50,y:16});
 for(const c of B.minis){const u=spawn('e',c.card);Object.assign(u,{boss:'mini',hp:c.hp,max:c.hp,abs:c.abs.slice(),x:c.x,y:37,fresh:false})}
 G.view=m;G.log.push('👑 Boss Fight: '+B.n);startTurn('p')}
function comecarBoss(k,cards){if(NET.role)leaveNet(true);BOSS=k;chamandoBoss=true;$('#menu').style.display='none';try{init(cards.slice(),'monika')}finally{chamandoBoss=false}}
const _inB=init;init=function(dk,sv,edk,esv,eqs){if(eqs||(dk&&!chamandoBoss))BOSS=null;if(BOSS){stopEnding();const m=MODO;MODO='boss';try{_inB(dk,sv,edk,esv,eqs)}finally{MODO=m}return}_inB(dk,sv,edk,esv,eqs)};
const _diB=_die;_die=function(t){if(G.mode==='boss'&&BOSS==='monika'&&t.boss==='boss'&&G.fase===1&&!t.tf){G.fase=2;Object.assign(t,{hp:3000,max:3000,fx:[],cd:{},ph2:1});if(!t.abs.includes('jumpscare'))t.abs.push('jumpscare');G.p2fx=1;log('💔 Fase 2! Monika e suas amigas ficaram 50% mais fortes e Monika ganhou Jumpscare.');sfxAll('xform');bigMsg('💔 FASE 2 💔','red');render();return}_diB(t)};
const _uaB=useAb;useAb=function(u,k,t,x){if(G.mode!=='boss'||!u.boss||G.fase!==2)return _uaB(u,k,t,x);const antes=t&&t.fx&&t.fx.find(f=>f.k==='poison');G.bp=1.5;if(k==='markov')G.mk50=1;try{_uaB(u,k,t,x)}finally{G.bp=1}
 const f=t&&t.fx&&t.fx.find(f=>f.k==='poison');if(f&&f!==antes&&f.v)f.v=Math.round(f.v*1.5);render()};
const _botB=bot;bot=async function(){if(G.mode!=='boss')return _botB();const g=G,vale=()=>G===g&&G.t==='e'&&!G.over;await sleep(700);
 for(const u of G.units.filter(x=>x.side==='e')){if(!vale())return;if(!G.units.includes(u)||stunned(u)||has(u,'silence'))continue;
  const ks=u.abs.filter(k=>{const a=AB[k];if(u.cd[k]>0)return false;return['self','none'].includes(a.t)?(!a.ok||a.ok(u,u)):targets(u,k).length>0});if(!ks.length)continue;
  const k=pick(ks),a=AB[k];G.el.e=99;if(['self','none'].includes(a.t))useAb(u,k,u);else useAb(u,k,pick(targets(u,k)));G.el.e=0;render();await sleep(800)}
 if(vale()){G.el.e=0;endTurn()}};
function fimBoss(){if(!G||G.mode!=='boss'||G.over)return;const boss=allU().some(u=>u.boss==='boss')||G.limbo.some(l=>l.u.boss==='boss');
 const semTropas=!campoN('p')&&!G.limbo.some(l=>own(l.u)==='p')&&G.deck.p.every(id=>G.used&&G.used.p&&G.used.p[id]);
 if(!boss){G.over='VITÓRIA!';achEmit(BOSS==='monika'?'bossMonika':'bossCybsam',{side:'p'})}else if(semTropas)G.over='DERROTA';else return;render()}
/* ===== BOSS CYBERG SAM ===== */
{const SAMI="205-sami.webp",BOBI="206-bobi.webp";
CARDS.cybsam={name:'Cyberg Sam',sov:1,img:SAMI,card:SAMI,hp:5000,atk:0,cost:0,emoji:'🤖',uni:'Bear',abs:[],pas:[]};
CARDS.holobob={name:'H.O.L.O.B.O.B',img:BOBI,card:BOBI,hp:500,atk:0,cost:0,emoji:'👁️',uni:'Bear',abs:[],pas:['A cada turno do boss, causa 100 de dano em uma tropa inimiga aleatória.']};
BOSSART.cybsam=SAMI;
const foes=u=>G.units.filter(t=>t.side!==u.side&&!t.sov&&t.hp>0);
AB.pinkbeam={n:'Pink Beam',c:0,t:'none',e:'🩷',d:'250 de dano em uma tropa inimiga aleatória.',ok:u=>foes(u).length>0,fn:u=>{const t=pick(foes(u));proj(u,t,'🩷');hit(u,t,250)}};
AB.bolasneve={n:'Bolas de Neve',c:0,t:'none',e:'❄️',d:'50 de dano em todas as tropas inimigas.',ok:u=>foes(u).length>0,fn:u=>{for(const t of foes(u)){proj(u,t,'❄️');raw(t,50)}}};
AB.paoalho={n:'Pão de Alho',c:0,t:'none',e:'🥖',d:'Recupera 80 de vida.',ok:u=>u.hp<u.max,fn:u=>{u.hp=Math.min(u.max,u.hp+80);pop(u,'+80','#7f7')}};
AB.holobob={n:'H.O.L.O.B.O.B',c:0,t:'none',e:'👁️',d:'Invoca o H.O.L.O.B.O.B (500 de vida).',ok:u=>!G.units.some(x=>x.side===u.side&&x.card==='holobob'),fn:u=>{const h=spawn(u.side,'holobob');if(h){h.x=18;h.y=37}}};
BOSSES.cybsam={n:'Cyberg Sam',d:'5.000 de vida. Usa Pink Beam, Bolas de Neve, Pão de Alho, Incendiar e invoca o H.O.L.O.B.O.B.',card:'cybsam',hp:5000,abs:['pinkbeam','bolasneve','paoalho','incendiar','holobob'],minis:[]};
const prev=bot;bot=async function(){if(G.mode==='boss'&&G.t==='e'&&!G.over)for(const h of G.units.filter(x=>x.side==='e'&&x.card==='holobob')){const l=foes(h);if(!l.length||stunned(h))continue;const t=pick(l);log('H.O.L.O.B.O.B atacou '+C(t).name);proj(h,t,'🔷');hit(h,t,100);render()}return prev()};}
const _sfB=spriteFor;spriteFor=function(u){return u.boss&&!(u.boss==='boss'&&u.ph2)?BOSSART[u.card]||_sfB(u):_sfB(u)};
/* ===== BUFF CYBERG SAM + conquista Master Blaster ===== */
{const SPRC="207-sprc.webp",AZUL="208-azul.webp",VERM="209-verm.webp",CARTA="210-carta.webp",BAN="211-ban.webp";
const cy=s=>!!(G&&G.skins&&G.skins[s]&&G.skins[s].cybersam);
SKINSPR.cyb={sam:{img:SPRC}};SKINCARD.cyb={sam:CARTA};
BUFFS.cybersam={n:'Cyberg Sam',card:'sam',price:0,plate:CARTA,d:'Exclusivo de conquista. Escudo Cibernético: Sam recebe 10% menos dano. Ganha Pink Bean e Bolas de Neve. Bear e Atrocity viram H.O.L.O.B.O.B (azul e vermelho).'};
AB.pinkbean={n:'Pink Bean',c:5,t:'enemyU',e:'🩷',d:'Causa 250 de dano a uma tropa inimiga.',fn:(u,t)=>hit(u,t,250)};
AB.bolassam={n:'Bolas de Neve',c:4,t:'none',e:'❄️',prov:1,d:'Causa 60 de dano a todas as tropas e soberanos inimigos.',fn:u=>{for(const t of G.units.filter(x=>x.side!==u.side&&x.hp>0)){proj(u,t,'❄️');raw(t,60)}}};
const sp0=spawn;spawn=function(side,id,o){const u=sp0(side,id,o);if(u&&id==='sam'&&cy(side))u.abs.push('pinkbean','bolassam');return u};
const rw0=_raw;_raw=function(t,a){if(t.card==='sam'&&cy(t.side))a=Math.round(a*.9);return rw0(t,a)};
const sf0=spriteFor;spriteFor=function(u){const x={sam:SPRC,bear:AZUL,atrocity:VERM}[u.card];return x&&cy(u.side)?x:sf0(u)};
ACHS.push({id:'master_blaster',name:'Master Blaster',desc:'Mate o boss Cyberg Sam.',reward:{type:'buff',id:'cybersam',label:'Buff Cyberg Sam'},requires:null,banner:BAN,on:'bossCybsam',check:e=>e.side==='p'});}
const _rdB=_render;_render=function(){_rdB();if(!G)return;$('#arena').style.minHeight=G.mode==='boss'?'720px':'';if(G.mode!=='boss')return;
 for(const u of G.units){if(!u.boss)continue;const el=document.querySelector('#units [data-id="'+u.id+'"]');if(el)el.classList.add(u.boss==='boss'?'bboss':'bmini')}setTimeout(fimBoss,0)};
document.head.insertAdjacentHTML('beforeend','<style>#units .u.bmini .sp img{display:block;width:170px;max-width:none;height:auto;margin:0 -37px}#units .u.bboss{width:150px}#units .u.bboss .sp img{display:block;width:230px;max-width:none;height:auto;margin:0 -40px}</style>');
{const r=document.querySelector('[data-go="room"]'),b=r.cloneNode(true);b.dataset.go='boss';b.querySelector('svg').innerHTML='<path fill="url(#pg)" d="M3 7.5l4.6 3.6L12 4.5l4.4 6.6L21 7.5 19.2 17H4.8zM4.8 18.5h14.4V21H4.8z"/>';(b.querySelector('span')||b).textContent='Boss Fight';r.after(b)}
PAGES.boss='Boss Fight';let BOSSESC=null;
const bossDecks=()=>(BD.length===8?[{name:'Deck em montagem',cards:BD}]:[]).concat(SD);
MB.boss=()=>{const d=bossDecks();$('#mbody').innerHTML='<p><b>Escolha o Boss:</b></p>'+Object.entries(BOSSES).map(([k,b])=>'<button class="mb tg'+(BOSSESC===k?' sel':'')+'" data-boss="'+k+'" style="display:block;text-align:center;width:min(300px,90%)"><img src="'+BOSSART[k]+'" alt="" style="width:150px"><br>'+b.n+'<br><small>'+b.d+'</small></button>').join('')+
 (BOSSESC?(d.length?'<p>Escolha o deck (o Soberano não entra):</p>'+d.map((x,i)=>'<button data-bdk="'+i+'">'+x.name+'</button>').join(''):'<p>Monte um deck de 8 tropas na aba Deck primeiro.</p>'):'')};
$('#menu').addEventListener('click',e=>{const b=e.target.closest('[data-boss],[data-bdk]');if(!b)return;if(b.dataset.boss){BOSSESC=b.dataset.boss;MB.boss()}else{const cards=bossDecks()[+b.dataset.bdk].cards;if((BOSSESC==='monika'&&cards.includes('sayori'))||(BOSSESC==='cybsam'&&cards.includes('sam'))){let m=$('#bossmsg');if(!m){$('#mbody').insertAdjacentHTML('beforeend','<p id="bossmsg" role="alert" style="color:#ff6b8a;font-weight:700"></p>');m=$('#bossmsg')}m.textContent=BOSSESC==='cybsam'?'Sam não pode lutar contra Sam':'Sayori não pode lutar contra a Sayori';m.scrollIntoView({block:'nearest'});return}comecarBoss(BOSSESC,cards)}});
/* menu principal: Jogar agrupa os 3 modos; Conquistas antes de Conta */
{const q=k=>document.querySelector('#menu>[data-go="'+k+'"]'),play=q('play'),hub=play.cloneNode(true),modos=[play,q('room'),q('boss')];
hub.dataset.go='jogar';hub.querySelector('span').textContent='Jogar';play.before(hub);
play.querySelector('svg').innerHTML='<path fill="url(#pg)" fill-rule="evenodd" d="M11 2h2v4h5a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5zM8.5 10.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM8 16.5V18h8v-1.5z"/>';
modos.forEach(b=>b.remove());q('conta').before(q('ach'));
PAGES.jogar='Jogar';MB.jogar=()=>{const c=$('#mbody');c.innerHTML='<div style="display:flex;flex-direction:column;align-items:center;gap:14px;width:100%"></div>';c.firstChild.append(...modos)};
let pag=null;const op=openPage,cp=closePage;openPage=function(k){pag=k;return op.apply(this,arguments)};
closePage=function(){const volta={play:'jogar',room:'jogar',boss:'jogar',salvar:'conta',custom:'conta'}[pag];pag=null;cp();if(volta)openPage(volta)};}
/* ===== CONTA: Salvar progresso + Customização ===== */
{const ico={salvar:'<path fill="url(#pg)" fill-rule="evenodd" d="M4 3h13l4 4v14H3V4zM7 5v5h9V5zm5 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>',
custom:'<path fill="url(#pg)" d="M3 17.2V21h3.8L18 9.8 14.2 6zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8 3.7 3.7z"/>'};
const esc=s=>String(s||'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const perfil=()=>ST.get('uc_perfil',{})||{},muda=(k,v)=>{const p=perfil();p[k]=v;ST.set('uc_perfil',p)};
const botao=(k,n)=>'<button class="mb" data-go="'+k+'"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+ico[k]+'</svg><span>'+n+'</span></button>';
PAGES.salvar='Salvar o progresso';PAGES.custom='Customização';
MB.salvar=()=>contaUI();
MB.conta=()=>{$('#mbody').innerHTML='<div style="display:flex;flex-direction:column;align-items:center;gap:14px;width:100%">'+botao('salvar','Salvar o progresso')+botao('custom','Customização')+'</div>'};
const tropas=()=>ALLT.filter(id=>!locked('troop',id)),pets=()=>Object.keys(PETS).filter(hasPet);
function fonte(k){const[c,id]=String(k).split(':'),B={lb:()=>SPR.lb,nm:()=>SKINSPR.nm.puppet.img,mvs:()=>MVS.micM,disbelief:()=>CARDS.dpap1.img};let n,src;
 if(c==='i'&&ICONS[id])return{k,n:ICONS[id].n,src:ICONS[id].img,full:1};
 if(c==='t'&&ALLT.includes(id)||c==='s'&&ALLS.includes(id)){n=CARDS[id].name;src=CARDS[id].img}
 else if(c==='p'&&PETS[id]){n=PETS[id].n;src=PETSPR[id]}
 else if(c==='k'&&SKINS[id]){n=SKINS[id].n;src=spriteOf(SKINS[id].card,SKINS[id].key)}
 else if(c==='b'&&BUFFS[id]&&B[id]){n=BUFFS[id].n;src=B[id]()}
 return src?{k,n,src,pet:c==='p',corte:k==='b:mvs'||(c==='k'&&SKINS[id].key==='dust')?.3:0}:null}
function fotos(){const i=inv();return[...Object.keys(i.icons||{}).map(x=>'i:'+x),...tropas().map(x=>'t:'+x),...ALLS.map(x=>'s:'+x),...pets().map(x=>'p:'+x),...Object.keys(SKINS).filter(k=>i.skins[k]).map(k=>'k:'+k),...Object.keys(BUFFS).filter(k=>i.buffs[k]).map(k=>'b:'+k)].map(fonte).filter(Boolean)}
/* recorte em close: acha a área desenhada do sprite e enquadra rosto e peito */
const cache={};
const recorte=it=>cache[it.k]||(cache[it.k]=new Promise(ok=>{if(it.full)return ok(it.src);const im=new Image();im.onerror=()=>ok(it.src);im.onload=()=>{try{
 const e=Math.min(1,200/Math.max(im.width,im.height)),w=Math.round(im.width*e),h=Math.round(im.height*e),c=document.createElement('canvas');c.width=w;c.height=h;
 const x=c.getContext('2d');x.drawImage(im,0,0,w,h);const d=x.getImageData(0,0,w,h).data,a=(i,j)=>d[(j*w+i)*4+3]>40;
 let x0=w,x1=0,y0=h,y1=0;for(let j=Math.round(h*(it.corte||0));j<h;j++)for(let i=0;i<w;i++)if(a(i,j)){x0=Math.min(x0,i);x1=Math.max(x1,i);y0=Math.min(y0,j);y1=Math.max(y1,j)}
 const bw=x1-x0+1,bh=y1-y0+1,lado=it.pet?Math.max(bw,bh)*1.08:Math.min(bh*.58,Math.max(bw,bh*.45));
 let soma=0,n=0;for(let j=y0;j<y0+bh*.4;j++)for(let i=x0;i<=x1;i++)if(a(i,j)){soma+=i;n++}
 const cx=it.pet||!n?x0+bw/2:soma/n,cy=it.pet?y0+bh/2-lado/2:y0-lado*.04,o=document.createElement('canvas');o.width=o.height=192;
 const g=o.getContext('2d');g.fillStyle='#1b1033';g.fillRect(0,0,192,192);const f=192/lado;g.drawImage(im,(lado/2-cx)*f,-cy*f,im.width*e*f,im.height*e*f);ok(o.toDataURL())}catch(_){ok(it.src)}};im.src=it.src}));
const pinta=(sel,it)=>recorte(it).then(u=>{const el=document.querySelector(sel);if(el)el.src=u});
const redondo=(attr,t)=>'<img '+attr+' alt="'+esc(t)+'" style="width:'+'100%;aspect-ratio:1;border-radius:50%;object-fit:cover;background:#1b1033;display:block">';
let aberto='',salvo=0;
function customUI(){const p=perfil(),L=fotos(),atual=L.find(f=>f.k===p.foto);
 const F={sov:['Soberano',ALLS,id=>CARDS[id].name,(id,w)=>cardHTML(id,w,selKey(id))],tropa:['Tropa',tropas(),id=>CARDS[id].name,(id,w)=>cardHTML(id,w,selKey(id))],pet:['Pet',pets(),id=>PETS[id].n,(id,w)=>petCard(id,w)]};
 const fav=k=>{const[titulo,ids,nome,carta]=F[k],v=ids.includes(p[k])?p[k]:'';return'<div style="min-width:0;text-align:center"><b>'+titulo+'</b><div data-abre="'+k+'" style="height:128px;display:flex;align-items:center;justify-content:center;cursor:pointer;pointer-events:auto">'+(v?carta(v,84):'<span style="font-size:34px;opacity:.5">?</span>')+'</div><button data-abre="'+k+'" style="width:100%;font-size:13px;padding:8px 2px">'+(v?esc(nome(v)):'Escolher')+'</button></div>'};
 const lista=()=>{if(!aberto)return'';const[titulo,ids,,carta]=F[aberto];return'<p>Toque para escolher ('+titulo+'):</p><div id="favlista" class="grid g3">'+ids.map(id=>'<div data-esc="'+id+'" class="'+(p[aberto]===id?'on':'')+'" style="opacity:1;cursor:pointer">'+carta(id,78)+'</div>').join('')+'</div>'};
 $('#mbody').innerHTML='<div style="width:120px;margin:0 auto;border:3px solid #8a3dff;border-radius:50%">'+redondo('id="avatar"','Foto de perfil')+'</div><h2>'+(esc(p.nome)||'Sem nome')+'</h2>'+(hasAch(p.titulo)?'<p style="color:#ffd166">🏆 '+esc(ACHS.find(a=>a.id===p.titulo)?.name)+'</p>':'')+(Object.keys(MEM).length?'<p style="color:#ffd166">⚠️ Este aparelho não está deixando salvar: suas escolhas valem só até fechar o jogo. Abra o arquivo no Chrome ou Safari.</p>':'')
 +'<p><input id="pnome" maxlength="16" placeholder="Nome de usuário" value="'+esc(p.nome)+'" style="padding:8px;width:180px"> <button data-pnome="1">'+(salvo?'✅ Nome salvo':'Salvar nome')+'</button></p><h3>Favoritos</h3><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">'
 +fav('sov')+fav('tropa')+fav('pet')
 +'</div>'+lista()+'<h3>Título</h3><p>'+(ACHS.some(a=>hasAch(a.id))?[{id:'',name:'Sem título'},...ACHS.filter(a=>hasAch(a.id))].map(a=>'<button data-titulo="'+a.id+'">'+((p.titulo||'')===a.id?'✓ ':'')+esc(a.name)+'</button>').join(' '):'<small>Desbloqueie uma conquista para usar como título.</small>')+'</p><h3>Foto de perfil</h3><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px">'+L.map((f,n)=>'<div data-foto="'+f.k+'" title="'+esc(f.n)+'" style="cursor:pointer;border-radius:50%;border:3px solid '+(f.k===p.foto?'#ff0':'transparent')+'">'+redondo('id="f'+n+'"',f.n)+'</div>').join('')+'</div>';
 if(atual)pinta('#avatar',atual);L.forEach((f,n)=>pinta('#f'+n,f))}
MB.custom=customUI;
const refaz=()=>{const m=$('#menu'),y=m.scrollTop;customUI();m.scrollTop=y};
$('#menu').addEventListener('click',e=>{const q=a=>e.target.closest('['+a+']'),f=q('data-foto'),ab=q('data-abre'),es=q('data-esc'),tt=q('data-titulo');
 if(tt){muda('titulo',tt.dataset.titulo);refaz();return}
 if(f){muda('foto',f.dataset.foto);refaz()}
 else if(es&&aberto){muda(aberto,es.dataset.esc);aberto='';refaz()}
 else if(ab){aberto=aberto===ab.dataset.abre?'':ab.dataset.abre;refaz();const l=$('#favlista');if(l)l.scrollIntoView({block:'nearest'})}
 else if(q('data-pnome')){muda('nome',$('#pnome').value.trim().slice(0,16));salvo=1;refaz();salvo=0;online()}});
/* o perfil vai junto no código de progresso */
const sd=saveData,as=applySave;saveData=function(){return Object.assign(sd(),{p:perfil()})};
applySave=function(s){const r=as(s);if(r&&s.p&&typeof s.p==='object')ST.set('uc_perfil',Object.assign({},s.p,perfil()));return r}
/* ===== AMIGOS: busca pelo nome, direto entre os aparelhos (PeerJS) ===== */
const PRE='mv-amigo-',slug=n=>String(n||'').normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,16);
const limpa=p=>{p=p||{};const s=v=>typeof v==='string'?v:'',o={nome:s(p.nome).slice(0,16),foto:/^[tspkbi]:\w+$/.test(s(p.foto))?p.foto:''};
 o.sov=ALLS.includes(p.sov)?p.sov:'';o.tropa=ALLT.includes(p.tropa)?p.tropa:'';o.pet=Object.keys(PETS).includes(p.pet)?p.pet:'';o.titulo=ACHS.some(a=>a.id===p.titulo)?p.titulo:'';return o};
const titulo=id=>(ACHS.find(a=>a.id===id)||{}).name||'';
const dados=()=>{const d=ST.get('uc_amigos',{})||{};d.lista=d.lista||{};d.pedidos=d.pedidos||{};d.enviados=d.enviados||{};return d},grava=d=>{ST.set('uc_amigos',d);selo()};
let SOC=null,SID='',estado='',achado=null,vendo=null,aviso='',busca='',ice=null;const espera={};
const naTela=()=>$('#menu').classList.contains('sub')&&!!$('#amg');
const atualiza=()=>{if(naTela()){const i=$('#abusca');if(i)busca=i.value;amigosUI()}};
async function online(){const s=slug(perfil().nome);if(s.length<3){if(SOC)SOC.destroy();SOC=null;SID='';estado='semnome';return}
 if(SOC&&SID===s&&!SOC.destroyed){if(SOC.disconnected)SOC.reconnect();return}
 if(SOC)SOC.destroy();SOC=null;SID=s;estado='ligando';try{ice=ice||await getIce();if(SID!==s||SOC)return;const p=SOC=new Peer(PRE+s,{config:{iceServers:ice}});
  p.on('open',()=>{estado='on';atualiza()});
  p.on('error',e=>{if(SOC!==p)return;const m=/peer (\S+)/.exec(e.message||'');if(e.type==='peer-unavailable'){if(m&&espera[m[1]])espera[m[1]]();return}estado=e.type==='unavailable-id'?'usado':'erro';p.destroy();atualiza()});
  p.on('connection',c=>{c.on('data',m=>recebe(c,m))})}catch(e){estado='erro'}}
function recebe(c,m){if(!m||!String(c.peer).startsWith(PRE))return;const de=c.peer.slice(PRE.length),d=dados(),p=limpa(m.p),meu=()=>limpa(perfil());
 if(m.t==='ver')return c.send({t:'perfil',p:meu()});
 if(slug(p.nome)!==de)return;
 if(m.t==='pedido'){if(d.lista[de]){c.send({t:'aceito',p:meu()});return}if(Object.keys(d.pedidos).length<30)d.pedidos[de]=p;c.send({t:'ok'})}
 else if(m.t==='aceito'&&d.enviados[de]){d.lista[de]=p;delete d.enviados[de];delete d.pedidos[de];c.send({t:'ok'})}else return;
 grava(d);atualiza()}
const fala=(s,msg)=>new Promise((ok,no)=>{if(!SOC||estado!=='on')return no();const id=PRE+s,c=SOC.connect(id,{reliable:true});let fim=0;
 const sai=(f,v)=>{if(fim)return;fim=1;clearTimeout(t);delete espera[id];setTimeout(()=>c.close(),500);f(v)},t=setTimeout(()=>sai(no),15000);espera[id]=()=>sai(no);
 c.on('open',()=>c.send(msg));c.on('data',m=>sai(ok,m));c.on('error',()=>sai(no))});
const foto=(f,attr,w)=>'<div style="width:'+w+'px;margin:0 auto;flex:none">'+redondo(attr,'Foto de perfil')+'</div>';
const pintaFoto=(sel,k)=>{const it=fonte(k||'t:sans');if(it)pinta(sel,it)};
function amigosUI(){const d=dados(),fotosN=[];let n=0;
 const linha=(s,p,extra)=>{fotosN.push(['#am'+n,p.foto]);return'<div class="irow" style="align-items:center;gap:10px"><div data-ver="'+s+'" style="cursor:pointer">'+foto(p.foto,'id="am'+n+++'"',56)+'</div><b style="flex:1;text-align:left">'+esc(p.nome)+'</b>'+(extra||'')+'</div>'};
 let h='<div id="amg" class="shop">';
 if(vendo){const{s,p}=vendo,carta=(t,id,c)=>'<div style="text-align:center"><b>'+t+'</b><div style="height:128px;display:flex;align-items:center;justify-content:center">'+(id?c(id):'?')+'</div></div>';fotosN.push(['#aver',p.foto]);
  h+='<button data-aberto="1">⬅ Voltar aos amigos</button>'+foto(p.foto,'id="aver"',120)+'<h2>'+esc(p.nome)+'</h2>'+(p.titulo?'<p style="color:#ffd166">🏆 '+esc(titulo(p.titulo))+'</p>':'<p><small>Sem título</small></p>')
  +'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">'+carta('Soberano',p.sov,id=>cardHTML(id,84,''))+carta('Tropa',p.tropa,id=>cardHTML(id,84,''))+carta('Pet',p.pet,id=>petCard(id,84))+'</div><p>'
  +(d.lista[s]?'✅ Vocês são amigos':d.pedidos[s]?'<button data-aceita="'+s+'">Aceitar pedido</button>':d.enviados[s]?'📨 Pedido enviado':'<button data-pede="'+s+'">➕ Enviar pedido de amizade</button>')+'</p>'}
 else{h+='<p><small>'+({semnome:'Crie um nome com 3 letras ou mais em Conta → Customização.',ligando:'⏳ Conectando...',on:'🟢 Online como <b>'+esc(perfil().nome)+'</b>',usado:'❌ Esse nome já está sendo usado por alguém online. Troque o seu na Customização.',erro:'❌ Sem conexão. Toque em Buscar para tentar de novo.'}[estado]||'')+'</small></p>'
  +'<p><input id="abusca" maxlength="16" placeholder="Nome de usuário" value="'+esc(busca)+'" style="padding:8px;width:180px"> <button data-busca="1">🔍 Buscar</button></p>'+(achado?linha(achado.s,achado.p):'');
  const P=Object.entries(d.pedidos),L=Object.entries(d.lista);
  if(P.length)h+='<h3>Pedidos recebidos</h3>'+P.map(([s,p])=>linha(s,limpa(p),'<button data-aceita="'+s+'">Aceitar</button><button data-recusa="'+s+'">Recusar</button>')).join('');
  h+='<h3>Meus amigos</h3>'+(L.length?L.map(([s,p])=>linha(s,limpa(p))).join(''):'<p><small>Nenhum amigo ainda.</small></p>')}
 $('#mbody').innerHTML=h+(aviso?'<p class="msg">'+aviso+'</p>':'')+'</div>';fotosN.forEach(([q,k])=>pintaFoto(q,k))}
const b0=document.querySelector('#menu>[data-go="conta"]'),am=b0.cloneNode(true);am.dataset.go='amigos';am.querySelector('svg').innerHTML='<path fill="url(#pg)" d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm8 1a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM1.5 20c0-4 3.4-6.5 7.5-6.5s7.500 2.500 7.500 6.500zM17.500 20c0-2.300-.9-4.200-2.400-5.500 4-.8 7.400 1.500 7.400 5.500z"/>';b0.after(am);
function selo(){const n=Object.keys(dados().pedidos).length;am.querySelector('span').textContent='Amigos'+(n?' ('+n+')':'')}
PAGES.amigos='Amigos';MB.amigos=()=>{achado=vendo=null;aviso='';online();amigosUI()};
const busque=async()=>{busca=$('#abusca').value.trim();const s=slug(busca);achado=null;await online();
 for(let i=0;i<50&&estado==='ligando';i++)await sleep(200);
 aviso=s.length<3?'Digite pelo menos 3 letras.':s===SID?'Esse é o seu nome 🙂':'';
 if(!aviso&&estado==='on'){aviso='⏳ Procurando...';atualiza();try{const r=await fala(s,{t:'ver'}),p=limpa(r.p);if(slug(p.nome)!==s)throw 0;achado={s,p};aviso=''}catch(e){aviso='❌ Não encontrado. O amigo precisa estar com o jogo aberto.'}}atualiza()};
$('#menu').addEventListener('click',async e=>{const q=a=>{const x=e.target.closest('['+a+']');return x&&x.getAttribute(a)};let s;const d=dados();
 if(q('data-busca'))return busque();
 if(q('data-aberto')){vendo=null;aviso=''}
 else if(s=q('data-ver')){const p=d.lista[s]||d.pedidos[s]||(achado&&achado.s===s&&achado.p);if(!p)return;vendo={s,p:limpa(p)};aviso='';
  if(d.lista[s])fala(s,{t:'ver'}).then(r=>{const n=limpa(r.p),x=dados();if(x.lista[s]&&slug(n.nome)===s){x.lista[s]=n;grava(x);if(vendo&&vendo.s===s){vendo.p=n;atualiza()}}}).catch(()=>{})}
 else if(s=q('data-pede')){d.enviados[s]=1;grava(d);try{const r=await fala(s,{t:'pedido',p:limpa(perfil())});if(r.t==='aceito'){const x=dados();x.lista[s]=limpa(r.p);delete x.enviados[s];grava(x)}aviso=''}catch(_){const x=dados();delete x.enviados[s];grava(x);aviso='❌ Não deu para enviar. O amigo está online?'}}
 else if(s=q('data-aceita')){const p=d.pedidos[s];try{await fala(s,{t:'aceito',p:limpa(perfil())});const x=dados();x.lista[s]=limpa(p);delete x.pedidos[s];grava(x);aviso='✅ Agora vocês são amigos!'}catch(_){aviso='❌ Para aceitar, os dois precisam estar online.'}}
 else if(s=q('data-recusa')){delete d.pedidos[s];grava(d)}else return;
 atualiza()});
selo();setTimeout(online,1500);
}
restoreSave();
$('#rings').onclick=e=>{const r=e.target.closest('.ring');if(r)collectRing(r.dataset.id)};
showMenu();
