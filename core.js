// The box around the games: home shelf, player setup, saving, turns, sound.
const KEY='board-game-box',GAMES=[],esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),$=q=>document.querySelector(q);
const rnd=n=>{const m=Math.floor(4294967296/n)*n,a=new Uint32Array(1);do crypto.getRandomValues(a);while(a[0]>=m);return a[0]%n};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const clone=o=>JSON.parse(JSON.stringify(o));
let S={mute:false,save:{},set:{},wins:{}};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const reg=g=>GAMES.push(g);
let g=null,st=null,gen=0,setup=false; // current game, its state, and a ticket that cancels old timers
// ---- board size. K stretches a board downwards on tall phones; pieces keep their shape.
const L2=id=>!["snakes","ludo","property","seabattle"].includes(id); // two-player boards also carry a name bar above and below
let K=1,BW=360,WIDE=false,OWN=150;
function measure(){const W=document.documentElement.clientWidth,H=innerHeight,ar=g.ar||1,dock=Math.max(g.dock||100,st.over||st.bd?(L2(g.id)?236:/property|carrom/.test(g.id)?g.id=="carrom"?290:222:158):0);WIDE=W>=900||W>H*1.15;
if(WIDE){K=1;const a=g.wideAr||ar;BW=Math.max(240,Math.min(W-(W>=900?390:300),(H-62)/a,1000));return}
const free=H-50-dock;BW=Math.max(Math.min(W-8,280),Math.min(W-8,free/ar));K=Math.max(1,Math.min(g.max||1,free/(BW*ar)));OWN=Math.max(130,Math.min(W*.5,H-50-BW-104))}
const boardBox=(s,x='')=>`<div class="bd" style="width:${BW}px">${s}${x}</div>`;
const SPEED=()=>window.FAST?0:1;
const later=(f,ms)=>{const n=gen;setTimeout(()=>{if(n==gen)f()},ms*SPEED())};
// Awaitable pause that never resumes once the player has left the game.
const nap=ms=>new Promise(r=>later(r,ms));
const keep=()=>{S.save[g.id]=clone(st);save()};
const solo=()=>st.P.filter(p=>!p.bot).length==1;
const who=i=>solo()&&!st.P[i].bot?'You':st.P[i].n;
const turnText=i=>solo()&&!st.P[i].bot?'Your turn':st.P[i].bot?`${esc(st.P[i].n)} is thinking`:`${esc(st.P[i].n)}'s turn`;
const verb=(i,a,b)=>`${esc(who(i))} ${who(i)=='You'?a:b}`;

// ---- sound
let AC;const tone=(f,t,d,type='triangle',v=.16,to=f)=>{const o=AC.createOscillator(),a=AC.createGain(),n=AC.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+d);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(a).connect(AC.destination);o.start(n);o.stop(n+d)};
const knock=(t,v=.3,hz=1400)=>{const n=AC.sampleRate*.05,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,5);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),a=AC.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=hz;a.gain.value=v;s.connect(f).connect(a).connect(AC.destination);s.start(AC.currentTime+t)};
const SND={dice(){[0,.07,.13,.2,.29,.4].forEach((t,i)=>knock(t,.55-i*.05,900+i*130))},hop(){tone(520,0,.07,'triangle',.1,680)},place(){knock(0,.8,700);tone(190,0,.09,'sine',.25,120)},take(){knock(0,.8,500);tone(420,.03,.16,'square',.06,140)},snake(){tone(700,0,.8,'sawtooth',.06,90)},ladder(){[0,1,2,3,4].forEach(i=>tone(392*Math.pow(1.122,i*2),i*.08,.12))},coin(){tone(1180,0,.08,'square',.05);tone(1570,.08,.2,'square',.05)},pay(){tone(500,0,.1,'square',.05);tone(330,.1,.18,'square',.05)},splash(){knock(0,.7,380);tone(260,0,.25,'sine',.13,90)},boom(){knock(0,1.4,180);knock(.05,1,120);tone(120,0,.5,'sawtooth',.16,35)},no(){tone(200,0,.14,'square',.05,150)},win(){[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,i*.12,.24))},lose(){[392,349,311,262].forEach((f,i)=>tone(f,i*.17,.26))}};
const snd=n=>{if(S.mute)return;try{AC=AC||new(window.AudioContext||webkitAudioContext)();if(AC.state=='suspended')AC.resume();SND[n]()}catch(e){}};

// ---- sheets
const sheet=h=>{$('#sheet').innerHTML=h;$('#veil').hidden=false;$('#sheet').focus({preventScroll:true})},shut=()=>{$('#veil').hidden=true};
const ask=(q,p,yes,a)=>sheet(`<h2>${q}</h2><p>${p}</p><div class="btns"><button class="btn" data-a="${a}">${yes}</button><button class="btn alt" data-a="shut">Cancel</button></div>`);

// ---- screens
const HERO=()=>{const y=370;return `<svg viewBox="0 0 1200 480" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><path d="M0 385L1200 235V480H0Z" fill="#1d43a8"/><g transform="translate(560 130) skewX(-24) rotate(6) scale(.62 .4)">${R(-22,-4,1044,1060,'#0c225f',20)}${R(-22,-22,1044,1044,'#fff6e0',20)}${GAMES[0].tiles()}${GAMES[0].things(0)}</g>${snake(840,120,1120,420,54,'#28b463','#0a5730','#ffe08a')}${pawn(640,400,150,COL[0],EDGE[0])}${pawn(745,455,165,COL[1],EDGE[1])}${pawn(1010,330,110,COL[3],EDGE[3])}${cube(905,390,62,-8)}${cube(520,425,44,12)}</svg>`};
function home(){gen++;K=1;g=st=null;setup=false;shut();document.title='Board Game Box';
$('#app').innerHTML=`<header class="hero"><h1>Board Game Box</h1>${HERO()}</header><div class="wrap"><div class="bar"><h2>Pick a game</h2>${muteBtn()}</div><div class="grid">${GAMES.map(x=>{const v=S.save[x.id],on=v&&!v.over;return `<button class="box" data-a="open" data-v="${x.id}"><span class="art">${x.cover()}</span><span class="tx"><b>${x.name}</b><small${on?' class="on">Continue your game':`>${x.tag}`}</small></span></button>`}).join('')}</div></div>`}
const muteBtn=()=>`<button class="ic" data-a="mute" aria-label="${S.mute?'Turn sound on':'Turn sound off'}">${icon(S.mute?'mute':'snd')}</button>`;
const topBar=x=>`<header class="top"><button class="ic" data-a="home" aria-label="Back to all games">${icon('back')}</button><h3>${g.name}</h3>${x||''}<button class="ic" data-a="rules" aria-label="How to play">${icon('help')}</button>${muteBtn()}</header>`;
const BOTS=['Meera','Kabir','Zoya','Arjun'];
function cfg(){let c=S.set[g.id];if(!c){c=S.set[g.id]={seats:[0,1,2,3].map(i=>({k:i==0?'p':i<g.seats[2]?'c':'x',n:'Player '+(i+1)})),lv:1,o:{}}}for(const o of g.opts||[])if(!(o.id in c.o))c.o[o.id]=o.def;return c}
function setupView(){gen++;K=1;setup=true;const c=cfg(),max=g.seats[1],n=c.seats.slice(0,max).filter(s=>s.k!='x').length,no=g.cannot?g.cannot(c,n):'';
$('#app').innerHTML=topBar()+`<div class="setup"><div class="pic">${g.cover()}</div><div class="panel"><div><h3>Who is playing?</h3>${c.seats.slice(0,max).map((s,i)=>`<div class="seat"><i style="background:${g.cols?g.cols[i]:COL[i]}"></i><input id="n${i}" data-n="${i}" maxlength="14" aria-label="Name of player ${i+1}" value="${s.k=='p'?esc(s.n):s.k=='c'?BOTS[i]:'Empty'}" ${s.k=='p'?'':'disabled'}><div class="seg">${[['p','Person'],['c','Computer'],...(max>2?[['x','None']]:[])].map(([k,l])=>`<button data-a="seat" data-v="${i}${k}" aria-pressed="${s.k==k}">${l}</button>`).join('')}</div></div>`).join('')}<p class="note" style="margin-top:8px">Two or more people take turns on this one screen.</p></div>
${c.seats.slice(0,max).some(s=>s.k=='c')&&g.levels!==false?`<div><h3>Computer level</h3><div class="chips">${['Easy','Medium','Hard'].map((l,i)=>`<button class="chip" data-a="lv" data-v="${i}" aria-pressed="${c.lv==i}">${l}</button>`).join('')}</div></div>`:''}
${(g.opts||[]).map(o=>`<div><h3>${o.label}</h3><div class="chips">${o.ch.map(([v,l])=>`<button class="chip" data-a="opt" data-v="${o.id}:${v}" aria-pressed="${c.o[o.id]==v}">${l}</button>`).join('')}</div></div>`).join('')}
${no?`<p role="alert" style="color:#a3271c;font-weight:700">${no}</p>`:''}<div class="btns"><button class="btn" data-a="begin" ${n<2||no?'disabled':''}>Start game</button><button class="btn alt" data-a="rules">How to play</button></div></div></div>`}
function begin(first=0){const c=cfg(),P=c.seats.slice(0,g.seats[1]).map((s,i)=>({bot:s.k=='c',x:s.k=='x',n:s.k=='c'?BOTS[i]:s.n.trim()||'Player '+(i+1),c:i})).filter(p=>!p.x);
st={P,o:clone(c.o),lv:c.lv,t:first%P.length,first:first%P.length,over:null};g.start(st);keep();run()}
function run(){gen++;setup=false;g.enter&&g.enter();paint();if(!st.over)g.tick()}
function open(id){const x=GAMES.find(a=>a.id==id);if(!x)return home();shut();g=x;document.title=x.name+' | Board Game Box';st=S.save[id]?clone(S.save[id]):null;if(st&&!st.over)run();else{st=null;setupView()}scrollTo(0,0)}
const strip=(t,info,off=()=>0,x='')=>`<div class="strip ${x}">${st.P.map((p,i)=>`<div class="pl${i==t&&!st.over?' now':''}${off(i)?' off':''}" style="--c:${(g.cols||COL)[p.c]}"><b>${esc(who(i))}</b><span>${info(i)}</span></div>`).join('')}</div>`;
function paint(){if(!st||setup)return;measure();const f=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.k,sc=$('.log')?.scrollTop;
$('#app').innerHTML=topBar((g.undo?`<button class="ic" data-a="undo" aria-label="Undo" ${g.canUndo()?'':'disabled'}>${icon('undo')}</button>`:'')+`<button class="ic" data-a="again" aria-label="New game">${icon('new')}</button>`)+`<div class="play ${WIDE?"wide":"tall"}">${g.view()}</div>`;
if(f)$(`[data-k="${f}"]`)?.focus({preventScroll:true});if(sc)$('.log').scrollTop=sc;g.after&&g.after()}
const wonView=()=>{const o=st.over;return `<div class="won"><h2>${o.title?o.title:o.w.length==1?verb(o.w[0],'win!','wins!'):"It's a draw"}</h2><p>${o.msg||''}</p><div class="btns"><button class="btn" data-a="rematch">Play again</button><button class="btn alt" data-a="change">Change players</button></div></div>`};
function finish(w,msg,title){st.over={w,msg,title};if(w.length==1&&!st.P[w[0]].bot)S.wins[g.id]=(S.wins[g.id]||0)+1;keep();const human=w.some(i=>!st.P[i].bot);snd(human?'win':'lose');paint();$('#say').textContent=w.length==1?who(w[0])+' won':'Draw';
if(human&&w.length==1){const d=document.createElement('div');d.className='conf';d.innerHTML=Array.from({length:36},(_,i)=>`<i style="left:${(i*37)%100}%;background:${COL[i%4]};animation-delay:${(i%9)*.09}s"></i>`).join('');$('#app').append(d)}}
const ACT={home(){history.length>1&&location.hash?(location.hash=''):home()},open(v){location.hash=v},shut,
mute(){S.mute=!S.mute;save();document.querySelectorAll('[data-a=mute]').forEach(b=>b.outerHTML=muteBtn());snd('place')},
rules(){sheet(`<div class="bar" style="margin:0"><h2>${g.name}</h2><button class="ic" data-a="shut" aria-label="Close" style="color:var(--ink)">${icon('close')}</button></div><ul>${g.rules.map(r=>`<li>${r}</li>`).join('')}</ul>${S.wins[g.id]?`<p class="note">Games won by people on this device: ${S.wins[g.id]}</p>`:''}`)},
seat(v){const c=cfg();c.seats[v[0]].k=v[1];save();setupView()},lv(v){cfg().lv=+v;save();setupView()},opt(v){const[a,b]=v.split(':');cfg().o[a]=isNaN(b)?b:+b;save();setupView()},
begin(){snd('place');begin()},rematch(){begin(st.first+1)},change(){delete S.save[g.id];save();st=null;setupView()},
again(){st.over?ACT.change():ask('Start a new game?','This game will be lost.','New game','renew')},renew(){shut();ACT.change()},
undo(){if(g.canUndo()){g.undo();snd('hop')}}};
function boot(){document.addEventListener('click',e=>{if(e.target.id=='veil')return g&&g.lock&&g.lock()?0:shut();const k=e.target.closest('[data-k]');if(k&&st&&!st.over)return g.tap(k.dataset.k);const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,v=b.dataset.v;ACT[a]?ACT[a](v):g&&g.act[a]&&g.act[a](v)});
document.addEventListener('keydown',e=>{const k=e.target.dataset&&e.target.dataset.k;if(k&&(e.key=='Enter'||e.key==' ')){e.preventDefault();if(st&&!st.over)g.tap(k)}if(e.key=='Escape'&&!(g&&g.lock&&g.lock()))shut()});
document.addEventListener('input',e=>{const n=e.target.dataset.n;if(n){cfg().seats[n].n=e.target.value;save()}});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(paint,150)});
const go=()=>{const h=location.hash.slice(1);h?open(h):home()};addEventListener('hashchange',go);go()}
