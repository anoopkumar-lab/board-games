// Two-player strategy games share this controller, undo and thinking computer opponent.
// A game supplies: init(opts,first), moves(s), play(s,m), end(s), rate(s) (good for player 0 is positive), draw(s,ui).
// A move is {k:[squares to tap in order], ...}.
const Think=(()=>{let stop=0,n=0;
function dig(L,s,d,a,b,ply){if((++n&127)==0&&Date.now()>stop)throw 0;const e=L.end(s);if(e)return e.w<0?0:(e.w?-1:1)*(1e6-ply*100);if(d<=0)return L.rate(s);
const max=s.t==0;let v=max?-1e9:1e9;for(const m of (L.think||L.moves)(s)){const r=dig(L,L.play(s,m),d-1,a,b,ply+1);if(max){if(r>v)v=r;if(v>a)a=v}else{if(r<v)v=r;if(v<b)b=v}if(a>=b)break}return v}
function best(L,s,lv){let ms=(L.root||L.think||L.moves)(s);if(ms.length<2)return ms[0];if(lv==0&&rnd(100)<30)return ms[rnd(ms.length)];
ms=shuffle(ms.slice());stop=Date.now()+[60,250,650][lv];n=0;const cap=[1,L.mid||3,30][lv],sg=s.t?-1:1;let pick=ms[0];
try{for(let d=1;d<=cap;d++){let a=-1e9,b=1e9;const sc=[];for(const m of ms){const r=dig(L,L.play(s,m),d-1,a,b,1);sc.push([r*sg,m]);if(sg>0)a=Math.max(a,r-1);else b=Math.min(b,r+1)}sc.sort((x,y)=>y[0]-x[0]);ms=sc.map(x=>x[1]);pick=ms[0];if(Math.abs(sc[0][0])>9e5)break}}catch(e){if(e!==0)throw e}
return pick}
return{best}})();
function duel(L){let sel=[],show=null,busy=false,last=null;
const human=()=>!st.P[st.s.t].bot;
const G=Object.assign({seats:[2,2,2],dock:154,undo(){do st.s=st.hist.pop();while(st.hist.length&&st.P[st.s.t].bot);last=null;sel=[];busy=false;gen++;keep();paint();G.tick()},canUndo:()=>!!st.hist&&st.hist.some(h=>!st.P[h.t].bot)&&!st.over,
start(s){s.s=L.init(s.o,s.first);s.hist=[]},enter(){sel=[];show=null;busy=false;last=st.last||null;auto()},
view(){const s=show||st.s,ms=!busy&&!st.over&&human()?L.moves(st.s):[],ok=ms.filter(m=>sel.every((x,i)=>m.k[i]==x));const hot=new Set(ok.map(m=>String(m.k[sel.length]))),from=new Set(ms.map(m=>String(m.k[0])));
const card=i=>`<div class="rail"><div class="pl${i==st.s.t&&!st.over?' now':''}" style="--c:${L.cols[st.P[i].c]}"><b>${esc(who(i))}</b><span>${L.info(s,i)}</span></div></div>`;
return `${WIDE?'':card(1)}${boardBox(L.draw(s,{sel,hot,from,last:busy=='frames'?null:last,ok,anim:busy=='anim',P:st.P,o:st.o,a:k=>`data-k="${k}" tabindex="0" role="button"`}))}${WIDE?'':card(0)}<div class="side">${WIDE?strip(st.s.t,i=>L.info(s,i)):''}${st.over?wonView():`<p class="msg">${turnText(st.s.t)}</p><p class="sub">${human()&&!busy?L.hint(st.s,sel)||'':esc(st.s.note?st.s.note:'')}</p>`}</div>`},
tick(){const e=L.end(st.s);if(e)return later(()=>finish(e.w<0?[0,1]:[e.w],e.why),350);if(!human()){busy='think';later(()=>{const m=Think.best(L,st.s,st.lv);busy=false;go(m)},420)}},
tap(k){if(busy||!human())return;const ms=L.moves(st.s),fit=s=>ms.filter(m=>s.every((x,i)=>m.k[i]==x));k=String(k);let s=[...sel,k];if(sel.length&&sel[sel.length-1]==k&&!fit(s).length){sel=[];auto();return paint()}if(!fit(s).length)s=[k];const f=fit(s);if(!f.length){sel=[];auto();snd('no');return paint()}
if(f.length==1&&f[0].k.length==s.length){sel=[];return go(f[0])}sel=s;snd('hop');paint()},act:{}},L);
// Only one piece can move: pick it up for the player.
function auto(){if(!L.pickup||!human())return;const ms=L.moves(st.s);if(ms.length&&st.s.chain!=null)sel=[ms[0].k[0]]}
async function go(m){const old=st.s;st.hist.push(old);if(st.hist.length>200)st.hist.shift();st.s=L.play(old,m);st.last=last=m;keep();const cap=L.sound?L.sound(old,m,st.s):'place';
if(L.frames){busy='frames';for(const f of L.frames(old,m)){show=f;snd('hop');paint();await nap(230)}show=null}
busy='anim';snd(cap);paint();await nap(260);busy=false;sel=[];auto();paint();G.tick()}
reg(G)}
