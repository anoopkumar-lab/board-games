{
// n by n board; 3 in a row wins on 3 by 3, 4 in a row on 5 by 5.
const LX={};function lines(n){if(LX[n])return LX[n];const w=n==3?3:4,o=[];for(let r=0;r<n;r++)for(let c=0;c<n;c++)for(const[y,x]of[[0,1],[1,0],[1,1],[1,-1]]){const l=Array.from({length:w},(_,k)=>[r+y*k,c+x*k]);if(l.every(([a,b])=>a<n&&b>=0&&b<n))o.push(l.map(([a,b])=>a*n+b))}return LX[n]=o}
const win=s=>lines(s.n).find(l=>s.b[l[0]]&&l.every(i=>s.b[i]==s.b[l[0]]));
const moves=s=>s.b.map((v,i)=>v?-1:i).filter(i=>i>=0).map(i=>({k:[String(i)]}));
const F=['#e23b2e','#1f6fe0'];
const mark=(v,x,y,r)=>{const d=v==1?`<path d="M${x-r} ${y-r}L${x+r} ${y+r}M${x+r} ${y-r}L${x-r} ${y+r}" `:`<circle cx="${x}" cy="${y}" r="${r*1.08}" `,w=r*.48,z=`fill="none" stroke-linecap="round" stroke-width="${w}"`;return `<g transform="translate(6 10)" opacity=".2">${d}${z} stroke="#000"/></g>${d}${z} stroke="${F[v-1]}"/>`};
const draw=(s,u)=>{const n=s.n,q=1000/n,v2=q*K,w=win(s);let h=R(0,0,1040,1000*K+40,'#d9952b',30)+R(0,0,1040,1000*K+24,'#ffc233',30);
for(let i=0;i<n*n;i++){const x=20+(i%n)*q,y=16+(i/n|0)*v2,v=s.b[i],k=String(i),l=u.last&&u.last.k[0]==k;h+=R(x+9,y+9,q-18,v2-18,w&&w.includes(i)?'#cdeed9':'#fff6e0',q*.09);if(v)h+=`<g class="${l&&u.anim?'pop':''}">${mark(v,x+q/2,y+v2/2,q*.24)}</g>`;else if(u.hot.has(k))h+=`<g ${u.a(k)} aria-label="Row ${(i/n|0)+1}, column ${i%n+1}">${R(x+9,y+9,q-18,v2-18,'transparent',q*.09)}</g>`}
if(w){const at=i=>[20+(i%n+.5)*q,16+((i/n|0)+.5)*v2],[a,b]=at(w[0]),[c,d]=at(w[w.length-1]);h+=`<path d="M${a} ${b}L${c} ${d}" stroke="#14204a" stroke-width="16" stroke-linecap="round"/>`}return h};
duel({id:'tictactoe',max:1.4,name:'Tic Tac Toe',tag:'2 players. Noughts and crosses',cols:F,mid:2,
opts:[{id:'n',label:'Board',ch:[[3,'3 by 3, three in a row'],[5,'5 by 5, four in a row']],def:3}],
rules:['Take turns to put your mark in an empty square. The first player is X, the second is O.','On the 3 by 3 board, three in a row wins: across, down or diagonally.','On the 5 by 5 board you need four in a row.','If the board fills up first, it is a draw. On 3 by 3, the Hard computer never loses.'],
cover:()=>`<svg viewBox="150 130 780 690" preserveAspectRatio="xMidYMid slice"><rect x="-800" y="-800" width="2800" height="2800" fill="#ffc233"/><g transform="rotate(-8 520 520)">${draw({n:3,b:[1,2,0,0,1,2,2,0,1]},{hot:new Set,sel:[]})}</g></svg>`,
init:(o,f)=>({n:o.n,b:Array(o.n*o.n).fill(0),t:f,c:0}),
moves,
think(s){const n=s.n,m=(n-1)/2,d=k=>Math.max(Math.abs(k%n-m),Math.abs((k/n|0)-m));return moves(s).sort((a,b)=>d(a.k[0])-d(b.k[0]))},
play(s,m){const b=s.b.slice();b[+m.k[0]]=s.t+1;return{n:s.n,b,t:1-s.t,c:s.c+1}},
end(s){if(win(s))return{w:1-s.t,why:s.n==3?'Three in a row.':'Four in a row.'};if(s.c==s.n*s.n)return{w:-1,why:'The board is full.'}},
rate(s){let v=0;for(const l of lines(s.n)){let a=0,b=0;for(const i of l){if(s.b[i]==1)a++;else if(s.b[i])b++}if(!b)v+=[0,1,7,40,0][a];else if(!a)v-=[0,1,7,40,0][b]}return v},
draw:(s,u)=>svg(1040,1000*K+40,draw(s,u),'role="group" aria-label="Tic tac toe board"'),info:(s,i)=>'XO'[i],hint:()=>'Tap an empty square'});
}
