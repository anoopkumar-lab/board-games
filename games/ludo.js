{
const TR=[];for(const[x,y,dx,dy,n]of[[1,6,1,0,5],[6,5,0,-1,6],[7,0,1,0,1],[8,0,0,1,6],[9,6,1,0,6],[14,7,0,1,1],[14,8,-1,0,6],[8,9,0,1,6],[7,14,-1,0,1],[6,14,0,-1,6],[5,8,-1,0,6],[0,7,0,-1,1],[0,6,0,0,1]])for(let i=0;i<n;i++)TR.push([x+dx*i,y+dy*i]);
// Seats run clockwise from the bottom left corner.
const OFF=[39,0,13,26],YARD=[[0,9],[0,0],[9,0],[9,9]],LANE=[(k)=>[7,13-k],(k)=>[1+k,7],(k)=>[7,1+k],(k)=>[13-k,7]],SAFE=new Set([0,8,13,21,26,34,39,47]),U=1000/15;
const seatOf=i=>st.P.length==2?i*2:i,abs=(s,p)=>(OFF[s]+p)%52;
// Tokens at home sit clear of the name band on the outer edge of each yard.
const YP=[[1.75,1.9],[4.25,1.9],[1.75,4.1],[4.25,4.1]],BAND=s=>s==1||s==2?.4:-.4;
const cell=(s,p,k)=>p<0?[YARD[s][0]+YP[k][0],YARD[s][1]+YP[k][1]+BAND(s)]:p<51?TR[abs(s,p)].map(v=>v+.5):p<56?LANE[s](p-51).map(v=>v+.5):[[7.5,8.55],[6.45,7.5],[7.5,6.45],[8.55,7.5]][s].map((v,j)=>v+((s%2==0)==(j==0)?(k-1.5)*.32:0));
const PALE=['#ffd3cc','#cfe2ff','#c8ecd6','#ffe9ad'];
let vw=null,busy=false,face=6,note='';
const can=(i,d)=>st.tk[i].map((p,k)=>k).filter(k=>{const p=st.tk[i][k];return p<0?d==6:p+d<=56});
const board=cols=>{const V=U*K;let h=R(0,0,1000,1000*K,'#fffaf0');
for(let s=0;s<4;s++){const c=cols[s],x=YARD[s][0]*U,y=YARD[s][1]*V;h+=R(x,y,6*U,6*V,COL[c])+R(x+U*.5,y+(.8+BAND(s))*V,U*5,V*4.4,'#fffaf0',34)+YP.map(([a,b])=>C(x+a*U,y+(b+BAND(s))*V,U*.72,PALE[c],`stroke="${COL[c]}" stroke-width="5"`)).join('')}
TR.forEach(([x,y],n)=>{const s=OFF.indexOf(n);h+=R(x*U,y*V,U,V,s>=0?COL[cols[s]]:'#fffaf0',0,'stroke="#9a8f6d" stroke-width="2.5"');if(SAFE.has(n)){const cx=(x+.5)*U,cy=(y+.5)*V;let d='';for(let i=0;i<10;i++){const r=i%2?11:25,a=i*Math.PI/5-Math.PI/2;d+=(i?'L':'M')+(cx+r*Math.cos(a)).toFixed(1)+' '+(cy+r*Math.sin(a)).toFixed(1)}h+=`<path d="${d}Z" fill="${s>=0?'#fff':'#c9b98c'}"/>`}});
for(let s=0;s<4;s++)for(let k=0;k<5;k++){const[x,y]=LANE[s](k);h+=R(x*U,y*V,U,V,COL[cols[s]],0,'stroke="#9a8f6d" stroke-width="2.5"')}
const a=6*U,b=9*U,m=7.5*U;[[a,b,b,b],[a,a,a,b],[a,a,b,a],[b,a,b,b]].forEach((q,s)=>h+=`<path d="M${q[0]} ${q[1]*K}L${q[2]} ${q[3]*K}L${m} ${m*K}Z" fill="${COL[cols[s]]}" stroke="#fffaf0" stroke-width="4"/>`);return h};
const G={id:'ludo',max:1.4,dock:96,name:'Ludo',tag:'2 to 4 players. All tokens home',seats:[2,4,4],
opts:[{id:'n',label:'Tokens each',ch:[[4,'4, full game'],[2,'2, quick game']],def:4}],
rules:['Roll a six to bring a token out of your yard.','Move clockwise round the board, then up your own coloured lane to the centre. You need the exact number to get home.','Land on another player\'s token to send it back to its yard. Tokens on a star are safe.','You roll again after a six, after sending a token back, and after getting a token home. Three sixes in a row and you lose the turn.','First to bring every token home wins.'],
cover(){const o=[[.5,4.4,0],[7.5,4.2,1],[3.4,6.9,1],[1.9,2.3,0]];return `<svg viewBox="180 130 520 460" preserveAspectRatio="xMidYMid slice"><rect x="-800" y="-800" width="2600" height="2600" fill="#fffaf0"/><g transform="rotate(12 500 500)">${board([0,1,2,3])}${pawn(6.5*U,5*U,105,COL[1],EDGE[1])}${pawn(4.5*U,7.6*U,105,COL[0],EDGE[0])}${pawn(8.5*U,8*U,105,COL[2],EDGE[2])}${pawn(4.25*U,4.4*U,105,COL[1],EDGE[1])}</g></svg>`},
start(s){s.tk=s.P.map(()=>Array(s.o.n).fill(-1));s.ph='roll';s.six=0;s.d=0;s.log=''},enter(){vw=null;busy=false;face=st.d||6;note=''},
view(){const cols=st.P.length==2?[st.P[0].c,2,st.P[1].c,3].map((c,i,a)=>c):[0,1,2,3];if(st.P.length==2){const u=[st.P[0].c,st.P[1].c],r=[0,1,2,3].filter(c=>!u.includes(c));cols[1]=r[0];cols[3]=r[1]}else{st.P.forEach((p,i)=>cols[i]=p.c);if(st.P.length==3)cols[3]=[0,1,2,3].find(c=>!cols.slice(0,3).includes(c))}
const live=!busy&&st.ph=='pick'&&!st.P[st.t].bot&&!st.over?can(st.t,st.d):[],list=[];
st.P.forEach((q,i)=>st.tk[i].forEach((p,k)=>{let pp=p,cl='';const s=seatOf(i);if(vw&&vw.i==i&&vw.k==k)pp=vw.p;const v=cell(s,pp,k);if(vw&&vw.f!=null&&vw.i==i&&vw.k==k){const f=cell(s,vw.f,k);cl=`class="hop" style="--dx:${(f[0]-v[0])*U}px;--dy:${(f[1]-v[1])*U*K}px"`}list.push({i,k,v,cl,p:pp,key:v.map(a=>a.toFixed(1)).join()})}));
const grp={};list.forEach(a=>(grp[a.key]=grp[a.key]||[]).push(a));
const pcs=list.sort((a,b)=>a.v[1]-b.v[1]).map(a=>{const m=grp[a.key],n=m.indexOf(a),L=m.length,c=st.P[a.i].c,on=a.i==st.t&&live.includes(a.k),x=a.v[0]*U+(L>1?(n-(L-1)/2)*Math.min(20,46/L):0),y=a.v[1]*U*K+20+(L>1?(n%2)*7:0);return `<g ${a.cl} ${on?`data-k="${a.k}" tabindex="0" role="button" aria-label="Move token ${a.k+1}"`:''}>${on?C(x,y-22,U*.62,'none','class="pulse" stroke="#14204a" stroke-width="7"')+C(x,y-22,U*.7,'transparent'):''}${pawn(x,y,a.p==56?44:L>1?58:68,COL[c],EDGE[c])}</g>`}).join('');
const names=st.P.map((p,i)=>{const s=seatOf(i),now=i==st.t&&!st.over,x=YARD[s][0]*U,y=(s==1||s==2?.6:14.4)*U*K,n=st.tk[i].filter(p=>p==56).length,c=now?'#14204a':'#fff';return R(x+U*.5,y-29,U*5,58,now?'#fff':EDGE[p.c],14)+`<text x="${x+U*.5+18}" y="${y+1}" font-size="${Math.min(40,Math.round(225/(who(i).length*.53)))}" fill="${c}" dominant-baseline="central">${esc(who(i))}</text><text x="${x+U*5.5-18}" y="${y+1}" font-size="40" fill="${c}" text-anchor="end" dominant-baseline="central">${n}/${st.o.n}</text>`}).join('');
return `${boardBox(svg(1024,1000*K+24,R(0,0,1024,1000*K+24,'#132f7c',22)+`<g transform="translate(12 12)">${board(cols)}${names}${pcs}</g>`,'role="group" aria-label="Ludo board"'))}<div class="side">
${st.over?wonView():`<div class="roll"><button class="die ${busy=='roll'?'rolling':''}" data-a="roll" aria-label="Roll the dice">${die(face)}</button><div><p class="msg">${busy?note:live.length?'Tap a token to move '+st.d:turnText(st.t)}</p><p class="sub">${esc(st.log)}</p></div><button class="btn" data-a="roll" ${busy||st.P[st.t].bot||st.ph!='roll'?'disabled':''}>Roll</button></div>`}</div>`},
tick(){if(st.ph=='pick'){if(st.P[st.t].bot)later(()=>move(best()),450)}else if(st.P[st.t].bot)later(roll,550)},
act:{roll(){if(!busy&&!st.over&&st.ph=='roll'&&!st.P[st.t].bot)roll()}},tap(k){if(!busy&&st.ph=='pick'&&!st.P[st.t].bot&&can(st.t,st.d).includes(+k))move(+k)}};
const next=()=>{st.t=(st.t+1)%st.P.length;st.six=0;st.ph='roll'};
async function roll(){const i=st.t,d=rnd(6)+1;busy='roll';note='Rolling';st.log='';snd('dice');paint();st.d=d;st.six=d==6?st.six+1:0;
const c=can(i,d),three=st.six==3;let auto=null;if(three||!c.length)st.ph='skip';else{st.ph='pick';if(c.length==1||c.every(k=>st.tk[i][k]==st.tk[i][c[0]]))auto=c[0]}
if(st.ph=='skip'){const keepD=d;if(d==6&&!three)st.ph='roll';else next();keep();const t=st.t;st.t=i;await nap(620);face=keepD;busy='x';note=three?`Three sixes. ${verb(i,'lose','loses')} the turn`:`${verb(i,'rolled','rolled')} ${d}, no move`;paint();await nap(900);st.t=t;busy=false;paint();return G.tick()}
keep();await nap(620);face=d;busy=false;if(auto!=null){busy='x';note=`${verb(i,'rolled','rolled')} ${d}`;paint();await nap(300);return move(auto)}paint();G.tick()}
function outcome(i,k,d){const s=seatOf(i),p=st.tk[i][k],q=p<0?0:p+d,hit=[];if(q<51&&!SAFE.has(abs(s,q)))st.P.forEach((_,j)=>{if(j!=i)st.tk[j].forEach((r,m)=>{if(r>=0&&r<51&&abs(seatOf(j),r)==abs(s,q))hit.push([j,m])})});return{p,q,hit}}
function threat(i,p){if(p<0||p>50)return 0;const a=abs(seatOf(i),p);if(SAFE.has(a))return 0;let n=0;st.P.forEach((_,j)=>{if(j!=i)st.tk[j].forEach(r=>{if(r>=0&&r<51){const g=(a-abs(seatOf(j),r)+52)%52;if(g>0&&g<7&&r+g<51)n++}})});return n}
function best(){const i=st.t,c=can(i,st.d);if(st.lv==0&&rnd(2))return c[rnd(c.length)];let b=c[0],bs=-1e9;for(const k of c){const o=outcome(i,k,st.d);let v=Math.random();v+=o.hit.reduce((a,[j,m])=>a+45+st.tk[j][m],0);if(o.q==56)v+=48;else if(o.q>50&&o.p<51)v+=28;if(o.p<0)v+=36;if(o.q<51&&SAFE.has(abs(seatOf(i),o.q)))v+=16;if(st.lv==2||st.lv==1&&rnd(3)){v+=threat(i,o.p)*(10+o.p*.5)-threat(i,o.q)*(10+o.q*.5)}v+=o.p*.12;if(v>bs)bs=v,b=k}return b}
async function move(k){const i=st.t,d=st.d,{p,q,hit}=outcome(i,k,d);busy='move';note=`${verb(i,'move','moves')} ${p<0?'out':d}`;
st.tk[i][k]=q;const back=hit.map(([j,m])=>[j,m,st.tk[j][m]]);hit.forEach(([j,m])=>st.tk[j][m]=-1);
const win=st.tk[i].every(x=>x==56),again=d==6||hit.length||q==56;st.log=hit.length?`${who(i)} sent ${hit.map(h=>who(h[0])=='You'?'your':who(h[0])+"'s").join(' and ')} token back`:q==56?`${who(i)} got a token home`:'';
const t=i;if(!win){if(again)st.ph='roll';else next()}keep();const nt=st.t;st.t=t;back.forEach(([j,m,r])=>st.tk[j][m]=r);
for(let n=p<0?0:p+1;n<=q;n++){vw={i,k,p:n,f:n-1};snd('hop');paint();await nap(170)}
vw=null;if(hit.length){back.forEach(([j,m])=>st.tk[j][m]=-1);snd('take')}else if(q==56)snd('ladder');else snd('place');
busy=false;st.t=nt;if(win)return finish([i],`All ${st.o.n} tokens are home.`);if(again)st.log+=(st.log?'. ':'')+(who(i)=='You'?'Roll again':`${who(i)} rolls again`);paint();G.tick()}
G._t={TR,OFF};
reg(G);
}
