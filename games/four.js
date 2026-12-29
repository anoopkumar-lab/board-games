{
const LN=[];for(let r=0;r<6;r++)for(let c=0;c<7;c++)for(const[y,x]of[[0,1],[1,0],[1,1],[1,-1]]){const l=[0,1,2,3].map(k=>[r+y*k,c+x*k]);if(l.every(([a,b])=>a<6&&b>=0&&b<7))LN.push(l.map(([a,b])=>a*7+b))}
const win=b=>LN.find(l=>b[l[0]]&&l.every(i=>b[i]==b[l[0]])),F=['#e23b2e','#ffc233'],E=['#96190f','#b77d00'],row=(b,c)=>{for(let r=5;r>=0;r--)if(!b[r*7+c])return r;return -1};
const mask=()=>{const V=142*K;let d=`M0 30Q0 0 30 0H1010Q1040 0 1040 30V${V*6+48}H0Z`;for(let r=0;r<6;r++)for(let c=0;c<7;c++){const x=c*142+94,y=(r+.5)*V+24;d+=`M${x-56} ${y}a56 56 0 1 0 112 0a56 56 0 1 0 -112 0Z`}return d};
const draw=(s,u)=>{const V=142*K,B=V*6+48,M=mask();let h=R(0,0,1040,B,'#dfeaff',30);const w=win(s.b);s.b.forEach((v,i)=>{if(!v)return;const r=i/7|0,c=i%7,x=c*142+94,y=(r+.5)*V+24,l=u.last&&+u.last.k[0]==c&&row(s.b,c)==r-1;h+=`<g ${l&&u.anim?`class="slide" style="--dx:0px;--dy:${-(r+1)*V}px;--d:.26s"`:''}>${disc(x,y,60,F[v-1],E[v-1],w&&w.includes(i)?C(x,y,22,'#fff'):'')}</g>`});
h+=`<path d="${M}" fill="#1d43a8" fill-rule="evenodd" transform="translate(4 8)" opacity=".5"/><path d="${M}" fill="#3d6be8" fill-rule="evenodd"/>`;for(let r=0;r<6;r++)for(let c=0;c<7;c++)h+=C(c*142+94,(r+.5)*V+24,60,'none','stroke="#1d43a8" stroke-width="7"');h+=R(-10,B-20,1060,46,'#132f7c',10);
for(let c=0;c<7;c++)if(u.hot.has(String(c)))h+=`<g ${u.a(c)} aria-label="Drop in column ${c+1}">${R(c*142+23,0,142,B-20,'transparent')}</g>`;return h};
duel({id:'four',ar:.9,max:1.35,name:'Four in a Row',tag:'2 players. Drop discs, line up four',cols:F,mid:4,
rules:['Tap a column to drop your disc. It falls to the lowest free space.','First to line up four discs across, down or diagonally wins.','If the board fills up first, it is a draw.'],
cover:()=>{const b=Array(42).fill(0);[[35,1],[36,2],[37,1],[38,1],[39,2],[40,2],[29,2],[30,2],[31,1],[32,1],[23,1],[24,2],[25,2],[16,2],[17,1],[33,1],[18,1]].forEach(([i,v])=>b[i]=v);return `<svg viewBox="130 250 660 590" preserveAspectRatio="xMidYMid slice"><rect x="-800" y="-800" width="2800" height="2800" fill="#dfeaff"/>${draw({b},{hot:new Set,sel:[]})}</svg>`},
init:(o,f)=>({b:Array(42).fill(0),t:f,n:0}),moves:s=>[3,2,4,1,5,0,6].filter(c=>!s.b[c]).map(c=>({k:[String(c)]})),
play(s,m){const b=s.b.slice(),c=+m.k[0];b[row(b,c)*7+c]=s.t+1;return{b,t:1-s.t,n:s.n+1}},
end(s){if(s.n>6&&win(s.b))return{w:1-s.t,why:'Four in a row.'};if(s.n==42)return{w:-1,why:'The board is full.'}},
rate(s){let v=0;for(const l of LN){let a=0,b=0;for(const i of l){if(s.b[i]==1)a++;else if(s.b[i])b++}if(!b)v+=[0,1,6,30,0][a];else if(!a)v-=[0,1,6,30,0][b]}return v},
draw:(s,u)=>svg(1040,142*K*6+78,draw(s,u),'role="group" aria-label="Four in a row board"'),info:(s,i)=>['Red','Yellow'][i],hint:()=>'Tap a column to drop a disc'});
}
