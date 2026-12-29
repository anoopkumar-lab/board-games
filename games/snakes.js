{
const BD=[{n:'Classic',L:{3:24,9:33,21:59,34:55,50:69,65:84,71:92},S:{26:7,45:17,51:11,63:41,88:54,99:62,95:75}},
{n:'Snake pit',L:{4:35,20:43,29:50,47:73,59:80,64:85},S:{33:7,40:2,31:11,56:24,69:49,82:58,87:66,92:72,98:77}},
{n:'Quick climb',L:{2:38,6:25,12:49,35:67,41:79,56:84,70:90},S:{27:8,64:44,72:53,94:75,99:61}}];
const xy=n=>{if(n<1)return[-50,950*K];const r=Math.floor((n-1)/10),c=(n-1)%10;return[(r%2?9-c:c)*100+50,(950-r*100)*K]};
const SK=[['#28b463','#0a5730','#ffe08a'],['#9b59d0','#4d1f7a','#ffd1f0'],['#ff7a45','#99330c','#ffe9b0'],['#2aa7c9','#0c5468','#e8fbff'],['#e2487e','#7d1239','#ffe0a3']];
let vw={},roll=0,busy=false,note='';
const G={id:'snakes',max:1.55,dock:138,name:'Snakes & Ladders',tag:'2 to 4 players. Race to 100',seats:[2,4,2],levels:false,
opts:[{id:'b',label:'Board',ch:BD.map((b,i)=>[i,b.n]),def:0},{id:'ex',label:'To finish',ch:[[1,'Exact roll'],[0,'Any roll']],def:1}],
rules:['Everyone starts off the board. Roll the dice and move that many squares.','Land at the foot of a ladder and you climb it. Land on a snake\'s head and you slide down to its tail.','Roll a six and you go again.','First to reach square 100 wins. With "Exact roll" you must land on it exactly, or you stay where you are.'],
tiles(){let h='';const F=['#ffd9a0','#fffaf0','#bfe0ff','#fffaf0','#ffc7bd','#fffaf0'];for(let n=1;n<=100;n++){const[x,y]=xy(n);h+=R(x-50,y-50*K,100,100*K,(n%2)?F[(Math.floor((n-1)/10)%3)*2]:'#fffaf0')+`<text x="${x-42}" y="${y-50*K+28}" font-size="27" fill="#14204a">${n}</text>`}return h},
things(b){const B=BD[b];return Object.entries(B.L).map(([a,z])=>ladder(...xy(+a),...xy(z),46)).join('')+Object.entries(B.S).map(([a,z],i)=>snake(...xy(+a),...xy(z),30,...SK[i%5])).join('')},
cover(){return `<svg viewBox="60 100 560 500" preserveAspectRatio="xMidYMid slice"><rect x="-500" y="-500" width="2000" height="2000" fill="#fffaf0"/><g transform="rotate(-9 400 400)">${G.tiles()}${G.things(0)}${pawn(350,590,110,COL[0],EDGE[0])}${pawn(260,340,110,COL[1],EDGE[1])}</g></svg>`},
start(s){s.pos=s.P.map(()=>0);s.log=''},enter(){vw={};roll=st.d||6;busy=false;note=''},
view(){const at=i=>i in vw?vw[i].n:st.pos[i],grp={};st.P.forEach((p,i)=>(grp[at(i)]=grp[at(i)]||[]).push(i));
const pcs=st.P.map((p,i)=>{const n=at(i);if(n<1)return'';const a=grp[n],k=a.indexOf(i),[x,y]=xy(n),ox=a.length>1?(k%2?20:-20):0,oy=a.length>2?(k>1?14:-14):0;let cl='';if(i in vw&&vw[i].f>0){const[fx,fy]=xy(vw[i].f);cl=`class="${vw[i].s?'slide':'hop'}" style="--dx:${fx-x}px;--dy:${fy-y}px;--d:.5s"`}return{y,h:`<g ${cl}>${pawn(x+ox,y+34+(K-1)*30+oy,a.length>1?76:88,COL[p.c],EDGE[p.c])}</g>`}}).filter(Boolean).sort((a,b)=>a.y-b.y).map(a=>a.h).join('');
return `${boardBox(svg(1024,1000*K+24,R(0,0,1024,1000*K+24,'#132f7c',22)+`<g transform="translate(12 12)">${G.tiles()+G.things(st.o.b)+pcs}</g>`,'role="img" aria-label="Snakes and ladders board"'))}<div class="side">${strip(st.t,i=>st.pos[i])}
${st.over?wonView():`<div class="roll"><button class="die ${busy=='roll'?'rolling':''}" data-a="roll" aria-label="Roll the dice">${die(roll)}</button><div><p class="msg">${busy||st.P[st.t].bot?note||turnText(st.t):turnText(st.t)}</p><p class="sub">${esc(st.log)}</p></div><button class="btn" data-a="roll" ${busy||st.P[st.t].bot?'disabled':''}>Roll</button></div>`}</div>`},
tick(){if(st.P[st.t].bot)later(go,700)},act:{roll(){if(!busy&&!st.over&&!st.P[st.t].bot)go()}},tap(){}};
async function go(){const i=st.t,B=BD[st.o.b],d=rnd(6)+1,from=st.pos[i];let land=from+d;if(land>100)land=st.o.ex?from:100;const jump=B.L[land]||B.S[land]||land;
busy='roll';note='Rolling';snd('dice');paint();
st.pos[i]=jump;st.d=d;const win=jump==100;st.log=`${who(i)} rolled ${d}`+(land==from?', too many to finish':B.L[land]?`, climbed ${land} to ${jump}`:B.S[land]?`, slid ${land} to ${jump}`:`, now on ${jump}`);if(!win&&d!=6)st.t=(i+1)%st.P.length;keep();st.t=i;const nl=st.log;st.log='';vw={[i]:{n:from,f:0}};
await nap(650);roll=d;busy='move';note=verb(i,'rolled ','rolled ')+d;paint();await nap(350);
for(let n=from+1;n<=land;n++){vw={[i]:{n,f:n-1}};snd('hop');paint();await nap(200)}
if(jump!=land){await nap(200);snd(jump>land?'ladder':'snake');vw={[i]:{n:jump,f:land,s:1}};paint();await nap(650)}
vw={};busy=false;note='';st.log=nl;if(win)return finish([i],`${esc(st.P[i].n)} reached square 100 first.`);
if(d!=6)st.t=(i+1)%st.P.length;else st.log+=' and goes again'.replace('goes',who(i)=='You'?'go':'goes');keep();paint();G.tick()}
reg(G);
}
