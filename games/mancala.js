{
// Pits 0-5 and store 6 belong to player 0 (bottom), 7-12 and store 13 to player 1.
const SEED=['#e23b2e','#1f6fe0','#ffc233','#14874a','#fffaf0','#d64b9b'];
const mine=(i,t)=>t?i>6&&i<13:i<6,store=t=>t?13:6;
function sow(s,m,each){const b=s.b.slice();let i=+m.k[0],n=b[i];const t=s.t;b[i]=0;each&&each(b);while(n){i=(i+1)%14;if(i==store(1-t))continue;b[i]++;n--;each&&each(b)}
let cap=0;if(mine(i,t)&&b[i]==1&&b[12-i]){cap=b[12-i]+1;b[store(t)]+=cap;b[i]=b[12-i]=0}
const e0=b.slice(0,6).every(x=>!x),e1=b.slice(7,13).every(x=>!x);let o=0;if(e0||e1){for(let j=0;j<6;j++){b[6]+=b[j];b[13]+=b[7+j];b[j]=b[7+j]=0}o=1}
return{b,t:i==store(t)&&!o?t:1-t,o,cap,again:i==store(t)&&!o}}
const pos=i=>i==6?[930,310]:i==13?[110,310]:i<6?[242+i*111,425]:[242+(12-i)*111,195];
const seeds=(x,y,n,i,tall)=>{let h='';for(let k=0;k<Math.min(n,tall?26:14);k++){const a=k*2.4+i,r=k?Math.sqrt(k)*(tall?15:12.5):0;h+=C((x+Math.cos(a)*r*(tall?.72:.82)).toFixed(1),(y+Math.sin(a)*r*(tall?1.7:1.3)+2).toFixed(1),12,'#3f1d08','opacity=".4"')+C((x+Math.cos(a)*r*(tall?.72:.82)-1).toFixed(1),(y+Math.sin(a)*r*(tall?1.7:1.3)-2).toFixed(1),12,SEED[(k+i)%6],'stroke="#3f1d08" stroke-width="2"')}return h};
// Upright phones get the board turned on end: first player on the left, own store at the bottom.
const tall=(s,u)=>{const H=1000*K,rh=(H-440)/6;let h=R(6,16,1028,H-16,'#3f1d08',110)+R(0,0,1040,H-14,'#a85f28',110)+R(14,12,1012,H-48,'#c67a3a',100);
s.b.forEach((n,i)=>{const k=String(i),on=u.hot.has(k),l=u.last&&u.last.k[0]==k;if(i==6||i==13){const y=i==6?H-128:116;h+=R(110,y-82,820,164,'#5b2f12',82)+R(118,y-70,804,152,'#7d4419',76);for(let j=0;j<Math.min(n,39);j++){const c=j%13,r=j/13|0;h+=C(190+c*43+(r%2)*18,y-42+r*42+(j*7%5)*3,17,'#3f1d08','opacity=".4"')+C(188+c*43+(r%2)*18,y-46+r*42+(j*7%5)*3,17,SEED[(j+i)%6],'stroke="#3f1d08" stroke-width="2"')}h+=T(840,y+2,82,n,'#fff');return}
const x=i<6?245:795,row=i<6?i:12-i,y=220+rh*(row+.5)-6,ph=rh-18,b=Math.min(ph,150)/2-24;h+=`<g ${on?u.a(k)+` aria-label="Sow ${n} seeds"`:''}>${R(x-150,y-ph/2,300,ph,'#5b2f12',Math.min(ph/2,70))}${R(x-142,y-ph/2+9,284,ph-9,'#7d4419',Math.min(ph/2,66))}`;
for(let j=0;j<Math.min(n,18);j++){const a=j*2.4+i,r=j?Math.sqrt(j)*.235:0,sx=x+Math.cos(a)*r*115,sy=y+Math.sin(a)*r*b;h+=C(sx+2,sy+4,18,'#3f1d08','opacity=".4"')+C(sx,sy,18,SEED[(j+i)%6],'stroke="#3f1d08" stroke-width="2"')}
h+=(on||l?R(x-152,y-ph/2-2,304,ph+4,'none',Math.min(ph/2,70),on?'stroke="#ffc233" stroke-width="9"':'stroke="#fff" stroke-width="5" opacity=".6"'):'')+(on?R(x-155,y-rh/2,350,rh,'transparent'):'')+'</g>'+T(i<6?445:595,y,64,n,'#fff')});return h};
const draw=(s,u)=>{let h=R(6,18,1028,602,'#3f1d08',90)+R(0,0,1028,606,'#a85f28',90)+R(14,12,1000,570,'#c67a3a',80);
s.b.forEach((n,i)=>{const[x,y]=pos(i),big=i==6||i==13,k=String(i),on=u.hot.has(k),l=u.last&&u.last.k[0]==k;const hole=big?R(x-58,y-200,116,400,'#5b2f12',58)+R(x-52,y-188,104,388,'#7d4419',52):R(x-51,y-80,102,160,'#5b2f12',51)+R(x-46,y-71,92,151,'#7d4419',46);
h+=`<g ${on?u.a(k)+` aria-label="Sow ${n} seeds"`:''}>${hole}${seeds(x,y,n,i,big)}${on?R(x-52,y-81,104,162,'none',52,'stroke="#ffc233" stroke-width="7"')+R(x-55,y-115,110,230,'transparent'):l?R(x-52,y-81,104,162,'none',52,'stroke="#fff" stroke-width="4" opacity=".6"'):''}</g>`+(big?T(x,i==6?545:75,46,n,'#fff'):T(x,i<6?545:75,42,n,'#fff'))});return h};
duel({id:'mancala',wideAr:.61,max:1.8,name:'Mancala',tag:'2 players. Sow seeds, fill your store',cols:['#e23b2e','#1f6fe0'],mid:5,
opts:[{id:'n',label:'Seeds in each pit',ch:[[3,'3'],[4,'4'],[5,'5'],[6,'6']],def:4}],
rules:['On an upright phone, the left column and the bottom store belong to the first player, the right column and the top store to the second. On a wide screen it is the bottom row and right store, then the top row and left store.','Pick one of your pits. Its seeds are sown one by one, anticlockwise, into your store too but never the rival\'s.','Last seed in your store? Go again.','Last seed in an empty pit of yours? You take it and all the seeds opposite.','When one row is empty the rest go to their owner. Most seeds wins.'],
cover:()=>`<svg viewBox="340 60 560 500" preserveAspectRatio="xMidYMid slice"><rect x="-800" y="-800" width="2800" height="2800" fill="#c67a3a"/><g transform="rotate(-10 600 310)">${R(-600,40,2400,540,'#b56b2d')}${draw({b:[4,2,5,0,6,3,12,5,4,1,7,3,4,9]},{hot:new Set,sel:[]}).replace(/<text.*?<\/text>/g,'')}</g></svg>`,
init(o,f){const b=Array(14).fill(o.n);b[6]=b[13]=0;return{b,t:f,o:0,tot:o.n*12}},
moves:s=>s.o?[]:(s.t?[12,11,10,9,8,7]:[5,4,3,2,1,0]).filter(i=>s.b[i]).map(i=>({k:[String(i)]})),
play(s,m){const n=sow(s,m);n.tot=s.tot;return n},frames(s,m){const f=[];sow(s,m,b=>f.push({b:b.slice(),t:s.t}));return f},
end(s){const[a,b]=[s.b[6],s.b[13]];if(s.o)return{w:a==b?-1:a>b?0:1,why:`${Math.max(a,b)} seeds to ${Math.min(a,b)}.`}},
rate:s=>(s.b[6]-s.b[13])*10+s.b.slice(0,6).reduce((a,b)=>a+b)-s.b.slice(7,13).reduce((a,b)=>a+b),
draw:(s,u)=>svg(1040,WIDE?625:1000*K,(WIDE?draw:tall)(s,u),'role="group" aria-label="Mancala board"'),info:(s,i)=>s.b[store(i)]+(s.b[store(i)]==1?' seed':' seeds'),hint:s=>s.again?'Last seed in your store. Go again!':'Pick a pit in the '+(WIDE?s.t?'top row':'bottom row':s.t?'right column':'left column'),sound:(a,m,n)=>n.cap?'take':n.again?'coin':'place'});
}
