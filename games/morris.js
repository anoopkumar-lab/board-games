{
// 24 points: three rings of eight, clockwise from the top left corner.
const ADJ=Array.from({length:24},(_,i)=>{const r=i>>3,k=i&7,a=[r*8+(k+1)%8,r*8+(k+7)%8];if(k%2){if(r)a.push(i-8);if(r<2)a.push(i+8)}return a}),MILL=[];
for(let r=0;r<3;r++)for(const k of[0,2,4,6])MILL.push([r*8+k,r*8+k+1,r*8+(k+2)%8]);for(const k of[1,3,5,7])MILL.push([k,8+k,16+k]);
const MOF=Array.from({length:24},(_,i)=>MILL.filter(m=>m.includes(i))),GX=[0,1,2,2,2,1,0,0],GY=[0,0,0,1,2,2,2,1];
const xy=i=>{const r=i>>3,k=i&7,d=[420,280,140][r];return[520+(GX[k]-1)*d,(520+(GY[k]-1)*d)*K]};
const mill=(b,i)=>MOF[i].some(m=>m.every(j=>b[j]==b[i])),cnt=(b,p)=>b.reduce((a,v)=>a+(v==p+1),0);
function victims(b,t){const o=[];for(let i=0;i<24;i++)if(b[i]==2-t)o.push(i);const f=o.filter(i=>!mill(b,i));return f.length?f:o}
function moves(s){const out=[],b=s.b,me=s.t+1,add=(k,b2,z)=>{if(mill(b2,z))for(const v of victims(b2,s.t))out.push({k:[...k,z,v].map(String),x:v,z});else out.push({k:[...k,z].map(String),z})};
if(s.h[s.t]){for(let i=0;i<24;i++)if(!b[i]){const c=b.slice();c[i]=me;add([],c,i)}return out}
const fly=cnt(b,s.t)==3;for(let i=0;i<24;i++)if(b[i]==me)for(const j of fly?[...Array(24).keys()]:ADJ[i])if(!b[j]){const c=b.slice();c[i]=0;c[j]=me;add([i],c,j)}return out}
const free=(s,p)=>{let n=0;for(let i=0;i<24;i++)if(s.b[i]==p+1)for(const j of ADJ[i])if(!s.b[j])n++;return n};
const F=['#e23b2e','#fffaf0'],E=['#8a1a10','#ab9c72'];
const draw=(s,u)=>{let h=R(0,0,1040,1040*K,'#4a2d5e',26)+R(26,26,988,1040*K-52,'#f1c98b',16)+'<g fill="none" stroke="#4a2d5e" stroke-width="12">'+[420,280,140].map(d=>`<rect x="${520-d}" y="${(520-d)*K}" width="${2*d}" height="${2*d*K}"/>`).join('')+`<path d="M520 ${100*K}V${380*K}M520 ${660*K}V${940*K}M100 ${520*K}H380M660 ${520*K}H940"/></g>`;
let b=s.b;const L=u.last;let pend=null;if(u.sel.length){const m=u.ok[0],placing=s.h[s.t]>0,at=placing?0:1;if(u.sel.length>at&&m&&m.x!=null){b=b.slice();if(!placing)b[u.sel[0]]=0;b[u.sel[at]]=s.t+1;pend=u.sel[at]}}
for(let i=0;i<24;i++){const[x,y]=xy(i),k=String(i),v=b[i],hot=u.hot.has(k)||(!u.sel.length&&u.from.has(k)),kill=hot&&v==2-s.t;let q=C(x,y,20,'#4a2d5e');
if(v){let cl='';if(u.anim&&L&&L.z==i){if(L.k.length-(L.x!=null)==2){const f=xy(+L.k[0]);cl=`class="slide" style="--dx:${f[0]-x}px;--dy:${f[1]-y}px"`}else cl='class="pop"'}q+=`<g ${cl}>${disc(x,y,50,F[v-1],E[v-1])}</g>`;if(!u.sel.length&&L&&L.z==i&&!hot)q+=C(x,y,12,'#1f6fe0')}
if(u.sel[0]==k&&v)q+=C(x,y,58,'none','stroke="#fff" stroke-width="9"');
if(hot)q+=kill?C(x,y,60,'none','class="pulse" stroke="#1f6fe0" stroke-width="12"'):v?C(x,y,56,'none','stroke="#ffc233" stroke-width="7"'):C(x,y,26,'#14874a',u.sel.length?'class="pulse"':'');
h+=hot||u.sel[0]==k?`<g ${u.a(k)} aria-label="${kill?'Remove this piece':v?'Pick up piece':'Point '+(i+1)}">${C(x,y,68,'transparent')}${q}</g>`:q}return h};
duel({id:'morris',max:1.35,name:"Nine Men's Morris",tag:'2 players. Make mills of three',cols:['#e23b2e','#f1e3bd'],mid:2,
rules:['Take turns to place your nine pieces on the points.','Then move one piece at a time along a line to the next free point.','Three of yours in a row along a line is a mill. Each time you make one, take a rival piece. Pieces inside a mill are safe while others can be taken.','Down to three pieces? You can fly to any free point.','You win when your rival has two pieces left or cannot move. Fifty moves each with no mill is a draw.'],
cover:()=>{const b=Array(24).fill(0);[0,1,2,11,20].forEach(i=>b[i]=1);[9,10,17,3,8].forEach(i=>b[i]=2);return `<svg viewBox="330 40 620 555" preserveAspectRatio="xMidYMid slice"><rect x="-800" y="-800" width="2800" height="2800" fill="#4a2d5e"/><g transform="rotate(7 640 300)">${draw({b,t:0,h:[0,0]},{sel:[],hot:new Set,from:new Set,ok:[]})}</g></svg>`},
init:(o,f)=>({b:Array(24).fill(0),h:[9,9],t:f,q:0}),moves,
think:s=>moves(s).sort((a,b)=>(b.x!=null)-(a.x!=null)),
play(s,m){const b=s.b.slice(),h=s.h.slice(),pl=h[s.t]>0;if(pl)h[s.t]--;else b[+m.k[0]]=0;b[m.z]=s.t+1;if(m.x!=null)b[m.x]=0;return{b,h,t:1-s.t,q:pl||m.x!=null?0:s.q+1}},
end(s){for(const p of[0,1])if(!s.h[p]&&cnt(s.b,p)<3)return{w:1-p,why:'Only two pieces left on the other side.'};if(!s.h[s.t]&&cnt(s.b,s.t)>3&&!free(s,s.t))return{w:1-s.t,why:'The other side cannot move.'};if(s.q>=100)return{w:-1,why:'Fifty moves each without a mill.'}},
rate(s){let v=((cnt(s.b,0)+s.h[0])-(cnt(s.b,1)+s.h[1]))*120+(free(s,0)-free(s,1))*4;for(const m of MILL){let a=0,b=0;for(const i of m){if(s.b[i]==1)a++;else if(s.b[i])b++}if(!b)v+=[0,1,14,26][a];else if(!a)v-=[0,1,14,26][b]}return v},
draw:(s,u)=>svg(1040,1040*K,draw(s,u),'role="group" aria-label="Nine men\'s morris board"'),info:(s,i)=>s.h[i]?s.h[i]+' to place':cnt(s.b,i)+' left',
hint:(s,sel)=>{const p=s.h[s.t]>0;if(sel.length==(p?1:2))return'You made a mill! Tap a rival piece to take it';return p?'Tap a point to place a piece':sel.length?'Tap a green point to move there':cnt(s.b,s.t)==3?'Pick a piece. It can fly anywhere':'Pick a piece to move'},sound:(a,m)=>m.x!=null?'take':'place'});
}
