{
// n by n boxes. Edges: n*(n+1) across, then (n+1)*n down.
const X={};function geo(n){if(X[n])return X[n];const box=[],of=Array.from({length:2*n*(n+1)},()=>[]),H=n*(n+1);for(let r=0;r<n;r++)for(let c=0;c<n;c++){const e=[r*n+c,(r+1)*n+c,H+r*(n+1)+c,H+r*(n+1)+c+1],i=r*n+c;box.push(e);e.forEach(k=>of[k].push(i))}return X[n]={box,of,H}}
const left=(s,i)=>{let n=0;for(const e of geo(s.n).box[i])if(!s.e[e])n++;return n};
const all=s=>s.e.map((v,i)=>v?-1:i).filter(i=>i>=0);
function sort3(s){const g=geo(s.n),take=[],safe=[],bad=[];for(const e of all(s)){const l=g.of[e].map(b=>left(s,b));(l.includes(1)?take:l.includes(2)?bad:safe).push(e)}return{take,safe,bad}}
// How many boxes the other side wins if edge e is given away.
function gift(s,e){const g=geo(s.n),x=s.e.slice();x[e]=1;let n=0,f=true;while(f){f=false;for(let i=0;i<g.box.length;i++){const o=g.box[i].filter(k=>!x[k]);if(o.length==1){x[o[0]]=1;n++;f=true}}}return n}
const mk=a=>a.map(i=>({k:[String(i)]}));
const F=['#e23b2e','#1f6fe0'],P=['#ffb9b0','#b5d1ff'];
const draw=(s,u)=>{const n=s.n,g=geo(n),q=920/n,p=q*K,o=60;let h=R(0,0,1040,920*K+120,'#fff6e0',26);for(let i=0;i<n*n;i++){const v=s.x[i],x=o+(i%n)*q,y=o+(i/n|0)*p;if(v){const nw=u.anim&&u.last&&g.of[+u.last.k[0]].includes(i);h+=`<g class="${nw?'pop':''}">${R(x+6,y+6,q-12,p-12,P[v-1],10)}${v==1?C(x+q/2,y+p/2,q*.16,F[0]):`<path d="M${x+q/2} ${y+p/2-q*.18}l${q*.18} ${q*.18}l${-q*.18} ${q*.18}l${-q*.18} ${-q*.18}z" fill="${F[1]}"/>`}</g>`}}
s.e.forEach((v,e)=>{const hz=e<g.H,r=hz?e/n|0:(e-g.H)/(n+1)|0,c=hz?e%n:(e-g.H)%(n+1),x=o+c*q,y=o+r*p,x2=hz?x+q:x,y2=hz?y:y+p,l=u.last&&u.last.k[0]==String(e);if(v)h+=`<path d="M${x} ${y}L${x2} ${y2}" stroke="${l?'#14204a':F[v-1]}" stroke-width="15"/>`;else{const mx=(x+x2)/2,my=(y+y2)/2,k=q/2,j=p/2,on=u.hot.has(String(e));h+=`<path d="M${x} ${y}L${x2} ${y2}" stroke="#d9caa4" stroke-width="6" stroke-dasharray="4 12" stroke-linecap="round"/>`;if(on)h+=`<path ${u.a(e)} aria-label="Draw line ${e+1}" d="M${mx-k} ${my}L${mx} ${my-j}L${mx+k} ${my}L${mx} ${my+j}Z" fill="transparent"/>`}});
for(let r=0;r<=n;r++)for(let c=0;c<=n;c++)h+=C(o+c*q,o+r*p,17,'#14204a');return h};
const sc=(s,p)=>s.x.filter(v=>v==p+1).length;
duel({id:'dots',max:1.5,name:'Dots & Boxes',tag:'2 players. Close a box, go again',cols:F,mid:2,
opts:[{id:'n',label:'Board size',ch:[[4,'4 by 4'],[5,'5 by 5'],[6,'6 by 6']],def:5}],
rules:['Tap between two dots to draw a line.','Draw the fourth side of a box and it is yours, and you go again.','When every line is drawn, the player with more boxes wins.','Try not to draw the third side of a box: that hands it to your rival.'],
cover:()=>{const s={n:4,e:Array(40).fill(0),x:Array(16).fill(0)};[[0,1],[1,2],[4,1],[5,1],[20,2],[21,1],[22,2],[9,2],[25,2],[26,1],[27,1],[10,1],[14,2],[13,1],[31,2],[32,1],[6,2],[18,1],[23,1]].forEach(([e,v])=>s.e[e]=v);s.x[0]=1;s.x[1]=2;s.x[5]=1;return `<svg viewBox="0 30 720 640" preserveAspectRatio="xMidYMid slice"><rect x="-800" y="-800" width="2800" height="2800" fill="#fff6e0"/><g transform="rotate(-6 400 400)">${draw(s,{hot:new Set,sel:[]})}</g></svg>`},
init:(o,f)=>({n:o.n,e:Array(2*o.n*(o.n+1)).fill(0),x:Array(o.n*o.n).fill(0),t:f}),moves:s=>mk(all(s)),
root(s){const a=sort3(s);if(a.take.length){if(a.safe.length||all(s).length>18)return mk(a.take.slice(0,1));return mk(all(s))}if(a.safe.length)return mk(a.safe.length>16?shuffle(a.safe).slice(0,16):a.safe);if(all(s).length>18){const v=a.bad.map(e=>[gift(s,e),e]).sort((x,y)=>x[0]-y[0]);return mk([v[0][1]])}return mk(a.bad)},
think(s){const a=sort3(s);if(a.take.length&&(a.safe.length||all(s).length>18))return mk(a.take.slice(0,1));if(a.take.length)return mk(a.take.concat(a.bad));if(a.safe.length)return mk(a.safe.slice(0,8));const seen=new Set,o=[];for(const[v,e]of a.bad.map(e=>[gift(s,e),e]).sort((x,y)=>x[0]-y[0]))if(!seen.has(v)){seen.add(v);o.push(e)}return mk(o)},
play(s,m){const e=s.e.slice(),x=s.x.slice(),i=+m.k[0],n={n:s.n,e,x,t:s.t};e[i]=s.t+1;let got=0;for(const b of geo(s.n).of[i])if(!left(n,b)){x[b]=s.t+1;got++}if(!got)n.t=1-s.t;n.got=got;return n},
end(s){if(s.e.every(Boolean)){const a=sc(s,0),b=sc(s,1);return{w:a==b?-1:a>b?0:1,why:`${Math.max(a,b)} boxes to ${Math.min(a,b)}.`}}},
rate(s){let v=0;for(const x of s.x)v+=x==1?10:x?-10:0;const a=sort3(s);if(a.take.length)v+=(s.t?-1:1)*6*a.take.length;else if(!a.safe.length&&a.bad.length)v-=(s.t?-1:1)*8*Math.min(...a.bad.map(e=>gift(s,e)));return v},
draw:(s,u)=>svg(1040,920*K+120,draw(s,u),'role="group" aria-label="Dots and boxes grid"'),info:(s,i)=>sc(s,i)+(sc(s,i)==1?' box':' boxes'),hint:s=>s.got?'Box closed. Go again!':'Tap between two dots',sound:(a,m,n)=>n.got?'coin':'place'});
}
