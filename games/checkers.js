{
// Board of 64: 1 and 2 are player 0's man and king, 3 and 4 player 1's. Player 0 starts at the bottom.
const own=v=>v?v<3?0:1:-1,king=v=>v==2||v==4,DD=[[-1,-1],[-1,1],[1,-1],[1,1]];
const dirs=v=>king(v)?DD:v==1?DD.slice(0,2):DD.slice(2);
function from(b,i,jump){const r=i>>3,c=i&7,v=b[i],o=[];for(const[y,x]of dirs(v)){const r1=r+y,c1=c+x;if(r1<0||c1<0||r1>7||c1>7)continue;const j=r1*8+c1;if(!jump){if(!b[j])o.push({k:[String(i),String(j)]});continue}const r2=r1+y,c2=c1+x;if(r2<0||c2<0||r2>7||c2>7)continue;const q=r2*8+c2;if(b[j]&&own(b[j])!=own(v)&&!b[q])o.push({k:[String(i),String(q)],x:j})}return o}
function moves(s){if(s.chain!=null)return from(s.b,s.chain,true);const J=[],M=[];for(let i=0;i<64;i++)if(own(s.b[i])==s.t){J.push(...from(s.b,i,true));if(!J.length||!s.f)M.push(...from(s.b,i,false))}return J.length?s.f?J:J.concat(M):M}
const cnt=(s,p)=>s.b.filter(v=>own(v)==p).length;
const F=['#e23b2e','#2b2f45'],E=['#8a1a10','#0d1022'];
const draw=(s,u)=>{const V=125*K;let h=R(0,0,1040,1000*K+40,'#5b2f12',20)+'<g transform="translate(20 20) scale(1)">';for(let i=0;i<64;i++){const r=i>>3,c=i&7,d=(r+c)%2;h+=R(c*125,r*V,125,V,d?'#b9763a':'#ffe9c2')}
if(u.last)for(const k of u.last.k)h+=R((k&7)*125,(k>>3)*V,125,V,'#ffc233',0,'opacity=".55"');
s.b.forEach((v,i)=>{const r=i>>3,c=i&7,x=c*125+62.5,y=r*V+V/2-2.5,p=own(v),k=String(i);if(!v){if(u.sel.length&&u.hot.has(k))h+=`<g ${u.a(k)} aria-label="Move here">${R(c*125,r*V,125,V,'transparent')}${C(x,y+2,22,'#14874a','class="pulse"')}</g>`;return}
let cl='';if(u.anim&&u.last&&u.last.k[1]==k){const f=u.last.k[0];cl=`class="slide" style="--dx:${((f&7)-c)*125}px;--dy:${((f>>3)-r)*V}px"`}
const pick=u.from.has(k),on=u.sel[0]==k;h+=`<g ${cl} ${pick?u.a(k)+' aria-label="Pick up piece"':''}>${R(c*125,r*V,125,V,'transparent')}${disc(x,y,48,F[p],E[p],king(v)?crown(x,y+2,20,'#ffc233'):'')}${on?C(x,y,55,'none','stroke="#fff" stroke-width="9"'):pick?C(x,y,53,'none','stroke="#ffc233" stroke-width="6"'):''}</g>`});return h+'</g>'};
duel({id:'checkers',max:1.25,name:'Checkers',tag:'2 players. Jump, capture, crown a king',cols:F,pickup:true,mid:4,
opts:[{id:'f',label:'Captures',ch:[[1,'You must capture'],[0,'Your choice']],def:1}],
rules:['Move one step diagonally forward on the dark squares.','Jump over a rival piece next to you, into the empty square behind it, to capture it. If you can jump again with the same piece, you keep going.','With "You must capture", a jump has to be taken when there is one.','Reach the far side and your piece becomes a king, which moves both ways.','Win by taking every rival piece or leaving no move. Forty moves each with no capture and no man moved is a draw.'],
cover:()=>{const b=Array(64).fill(0);[1,3,10,19,8].forEach(i=>b[i]=3);[28,37,42,33,44].forEach(i=>b[i]=1);b[21]=2;b[12]=3;return `<svg viewBox="180 40 520 460" preserveAspectRatio="xMidYMid slice"><rect x="-800" y="-800" width="2800" height="2800" fill="#5b2f12"/><g transform="rotate(-12 500 400)">${draw({b},{sel:[],hot:new Set,from:new Set})}</g></svg>`},
init:(o,f)=>({b:Array.from({length:64},(_,i)=>((i>>3)+(i&7))%2?i<24?3:i>39?1:0:0),t:f,f:o.f,q:0,chain:null}),moves,
play(s,m){const b=s.b.slice(),[a,z]=m.k.map(Number),v=b[a];b[a]=0;if(m.x!=null)b[m.x]=0;const cr=!king(v)&&(z<8&&v==1||z>55&&v==3);b[z]=cr?v+1:v;const n={b,t:s.t,f:s.f,q:m.x!=null||!king(v)?0:s.q+1,chain:null};if(m.x!=null&&!cr&&from(b,z,true).length)n.chain=z;else n.t=1-s.t;return n},
end(s){if(!moves(s).length)return{w:1-s.t,why:cnt(s,s.t)?'No moves left for the other side.':'Every rival piece is captured.'};if(s.q>=80)return{w:-1,why:'Forty moves each without a capture.'}},
rate(s){let v=0;for(let i=0;i<64;i++){const p=s.b[i];if(!p)continue;const r=i>>3,c=i&7,ctr=c>1&&c<6?3:0;if(p==1)v+=100+(7-r)*4+ctr+(r==7?7:0);else if(p==3)v-=100+r*4+ctr+(r==0?7:0);else v+=(p==2?1:-1)*(165+ctr+(r>1&&r<6?6:0))}return v},
draw:(s,u)=>svg(1040,1000*K+40,draw(s,u),'role="group" aria-label="Checkers board"'),
info:(s,i)=>cnt(s,i)+' left',hint:(s,sel)=>s.chain!=null?'Jump again with the same piece':sel.length?'Tap a green dot':moves(s)[0]?.x!=null&&s.f?'You must capture':'Pick a piece with a gold ring',sound:(a,m)=>m.x!=null?'take':'place'});
}
