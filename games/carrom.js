{
// Playing area is 1000 by 1000. A shot is worked out in full first, saved, then played back, so leaving mid-shot changes nothing.
const RS=33,RC=25,PR=42,PC=[[40,40],[960,40],[960,960],[40,960]],BL=836,X0=220,X1=780,VMAX=3000,DEC=1000,DT=1/300;
const FC=['#f8e6bd','#332a28','#d3203b'],EC=['#b08d4c','#0f0b0a','#7d0f20'];
// Sides: 0 bottom, 1 right, 2 top, 3 left. rot takes a point as seen by that side to the board.
const rot=(x,y,s)=>s==0?[x,y]:s==1?[y,1000-x]:s==2?[1000-x,1000-y]:[1000-y,x],inv=(x,y,s)=>rot(x,y,(4-s)%4);
const side=i=>st.P.length==2?i*2:i,team=i=>st.classic?i%2:i,col=i=>team(i)==st.wt?0:1;
const count=t=>st.c.filter(c=>c.t==t).length,mates=t=>st.P.map((_,i)=>i).filter(i=>team(i)==t);
let anim=null,aim=null,busy=false,note='',viewSide=0;

function sim(coins,s,rec){const n=coins.length+1,x=[s.x],y=[s.y],u=[s.vx],v=[s.vy],r=[RS],m=[2.7],on=[1],pots=[],fr=[],ev=[];coins.forEach(c=>{x.push(c.x);y.push(c.y);u.push(0);v.push(0);r.push(RC);m.push(1);on.push(1)});
for(let k=0;k<3600;k++){let mv=false;for(let i=0;i<n;i++){if(!on[i])continue;const sp=Math.hypot(u[i],v[i]);if(sp<DEC*DT*1.5){u[i]=v[i]=0;continue}mv=true;const f=1-DEC*DT/sp;u[i]*=f;v[i]*=f;x[i]+=u[i]*DT;y[i]+=v[i]*DT;
let p=-1;for(let q=0;q<4;q++)if(Math.hypot(x[i]-PC[q][0],y[i]-PC[q][1])<PR-5)p=q;if(p>=0){on[i]=0;pots.push(i-1);ev.push([k,'pot',1]);x[i]=PC[p][0];y[i]=PC[p][1];u[i]=v[i]=0;continue}
const a=r[i],b=1000-a;let w=0;if(x[i]<a){x[i]=a;w=Math.abs(u[i]);u[i]=w*.78}else if(x[i]>b){x[i]=b;w=Math.abs(u[i]);u[i]=-w*.78}if(y[i]<a){y[i]=a;w=Math.abs(v[i]);v[i]=w*.78}else if(y[i]>b){y[i]=b;w=Math.abs(v[i]);v[i]=-w*.78}if(rec&&w>150)ev.push([k,'wall',w])}
if(!mv)break;
for(let i=0;i<n;i++)if(on[i])for(let j=i+1;j<n;j++){if(!on[j]||!(u[i]||v[i]||u[j]||v[j]))continue;const dx=x[j]-x[i],dy=y[j]-y[i],R0=r[i]+r[j];if(dx>R0||dx<-R0||dy>R0||dy<-R0)continue;const d2=dx*dx+dy*dy;if(d2>=R0*R0||!d2)continue;const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,M=m[i]+m[j],o=R0-d;x[i]-=nx*o*m[j]/M;y[i]-=ny*o*m[j]/M;x[j]+=nx*o*m[i]/M;y[j]+=ny*o*m[i]/M;const rv=(u[i]-u[j])*nx+(v[i]-v[j])*ny;if(rv<=0)continue;const J=1.9*rv/(1/m[i]+1/m[j]);u[i]-=J/m[i]*nx;v[i]-=J/m[i]*ny;u[j]+=J/m[j]*nx;v[j]+=J/m[j]*ny;if(rec&&rv>60)ev.push([k,'hit',rv])}
if(rec&&k%5==0)fr.push([x.slice(),y.slice(),on.slice()])}
// Small overlaps can remain where coins stop in a heap; keep everything inside the board.
return{pots,fr,ev,end:coins.map((c,i)=>({t:c.t,x:Math.round(x[i+1]*10)/10,y:Math.round(y[i+1]*10)/10})).filter((_,i)=>on[i+1])}}

const fresh=()=>{const o=[{t:2,x:500,y:500}],a=2*RC+.5;for(let k=0;k<6;k++)o.push({t:k%2,x:500+a*Math.cos(k*Math.PI/3),y:500+a*Math.sin(k*Math.PI/3)});for(let k=0;k<12;k++){const d=k%2?a*Math.sqrt(3):a*2;o.push({t:k%2,x:500+d*Math.cos(k*Math.PI/6),y:500+d*Math.sin(k*Math.PI/6)})}return o};
// Puts a coin back as near the centre as there is room.
function putBack(t){for(let r=0;r<420;r+=6)for(let k=0;k<(r?24:1);k++){const x=500+r*Math.cos(k*.2618),y=500+r*Math.sin(k*.2618);if(st.c.every(c=>Math.hypot(c.x-x,c.y-y)>RC*2+.4))return st.c.push({t,x,y})}}
const start=(x,i)=>{const[a,b]=rot(x,BL,side(i));return{x:a,y:b}},free=(x,i)=>{const p=start(x,i);return st.c.every(c=>Math.hypot(c.x-p.x,c.y-p.y)>RC+RS)};
const launch=(q,i)=>{const p=start(q.x,i),[a,b]=rot(500+Math.cos(q.a),500+Math.sin(q.a),side(i));return{...p,vx:(a-500)*VMAX*q.p,vy:(b-500)*VMAX*q.p}};

// Applies the rules to a finished shot. Returns true if the same player goes again.
function settle(i,res){const before=st.c,pot=res.pots.filter(k=>k>=0).map(k=>before[k].t),foul=res.pots.includes(-1),q=pot.includes(2),L=[];st.c=res.end;let again=false;const pend=st.pend!=null,Y=who(i)=='You';
if(!st.classic){const pts=pot.reduce((a,t)=>a+[20,10,0][t],0),n=pot.filter(t=>t<2).length;
if(foul){pot.forEach(putBack);if(pend)putBack(2);st.pend=null;st.pts[i]=Math.max(0,st.pts[i]-10);st.log=`Foul! Striker in the pocket. ${verb(i,'lose','loses')} 10 points`;return false}
st.pts[i]+=pts;if(pts)L.push(`${verb(i,'score','scores')} ${pts}`);if(q||pend){if(n||!st.c.length){st.pts[i]+=50;st.pend=null;st.qw=i;L.push('Queen covered: 50 points')}else if(q){st.pend=i;L.push('Queen! Now cover it with any coin')}else{putBack(2);st.pend=null;L.push('Queen not covered, so it goes back')}}
again=pot.length>0;st.log=L.join('. ')||`${verb(i,'miss','misses')}`;if(!st.c.length){const m=Math.max(...st.pts),w=st.pts.map((v,j)=>v==m?j:-1).filter(j=>j>=0);st.done={w,msg:`${m} points.`}}return again}
const me=col(i),own=pot.filter(t=>t==me).length,opp=pot.filter(t=>t==1-me).length,had=9-before.filter(c=>c.t==me).length;
if(foul){for(let k=0;k<own;k++)putBack(me);if(q||pend)putBack(2);st.pend=null;if(had)putBack(me);L.push('Foul! Striker in the pocket'+(had?', so one coin comes back':''))}
else{if(own)L.push(`${verb(i,'pocket','pockets')} ${own==1?'a coin':own+' coins'}`);if(opp)L.push(`${opp==1?'A coin':opp+' coins'} for the other side`);
if(q||pend){if(own){st.qw=team(i);st.pend=null;L.push('Queen covered!')}else if(q&&had){st.pend=i;again=true;L.push('Queen! Now cover it with your own coin')}else{putBack(2);st.pend=null;L.push(q?'Pocket one of your own before the queen. It goes back':'Queen not covered, so it goes back')}}
if(own)again=true}
if(st.qw==null&&st.pend==null)for(const t of[me,1-me])if(!count(t)){putBack(t);if(t==me)again=false;L.push('The queen must go before the last coin, so that coin comes back')}
for(const t of[me,1-me])if(!count(t)&&!st.done){const T=t==st.wt?0:1,tm=t==0?st.wt:1-st.wt,left=count(1-t)+(st.qw==tm?3:0),m=mates(tm);st.done={w:[m.find(j=>!st.P[j].bot)??m[0]],msg:`All nine ${t?'black':'white'} coins pocketed, ${left} points ahead${st.qw==tm?' with the queen':''}.`,title:m.length>1?`${m.map(j=>esc(who(j))).join(' & ')} win!`:''}}
st.log=L.join('. ')||`${verb(i,'miss','misses')}`;return again}

// ---- computer player: tries real shots in the simulator and keeps the best
function think(i,lv){const s=side(i),me=st.classic?col(i):-1,queenUp=st.c.some(c=>c.t==2),had=st.classic?9-count(me):1,last=st.classic&&queenUp&&count(me)==1,loc=st.c.map(c=>{const[x,y]=inv(c.x,c.y,s);return{t:c.t,x,y}}),C=[];
const want=c=>c.t==2?had>0&&st.pend==null:st.classic?c.t==me&&!last:true,xs=[];for(let x=X0;x<=X1;x+=31)if(free(x,i))xs.push(x);
const clear=(ax,ay,bx,by,R,skip)=>{const dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy)||1;return loc.every(c=>{if(c==skip)return true;const t=((c.x-ax)*dx+(c.y-ay)*dy)/l;return t<0||t>l||Math.abs((c.x-ax)*dy-(c.y-ay)*dx)/l>R})};
for(const c of loc)if(want(c))for(const p of PC){const L=Math.hypot(p[0]-c.x,p[1]-c.y),ux=(p[0]-c.x)/L,uy=(p[1]-c.y)/L,gx=c.x-ux*(RC+RS),gy=c.y-uy*(RC+RS);if(gx<RS||gy<RS||gx>1000-RS||gy>1000-RS||!clear(c.x,c.y,p[0],p[1],RC*2,c))continue;for(const x of xs){const dx=gx-x,dy=gy-BL,D=Math.hypot(dx,dy),cut=(dx*ux+dy*uy)/D;if(cut<.3||!clear(x,BL,gx,gy,RC+RS-1,c))continue;const vc=Math.sqrt(2*DEC*L)+260,vs=vc/(cut*1.38),pw=Math.min(1,Math.sqrt(vs*vs+2*DEC*D)/VMAX);C.push({x,a:Math.atan2(dy,dx),p:pw,q:cut/(L+D*.6+200)*(c.t==2?1.2:1)})}}
C.sort((a,b)=>b.q-a.q);const list=C.slice(0,[10,40,90][lv]),pick=loc.filter(want);for(let k=0;k<[4,14,30][lv];k++){const c=(pick.length?pick:loc)[rnd((pick.length||loc.length))],x=xs[rnd(xs.length)]||500;list.push({x,a:Math.atan2(c.y-BL,c.x-x)+(Math.random()-.5)*.08,p:.45+Math.random()*.5})}
let best=list[0],bs=-1e9;const t0=Date.now();for(const q of list){const r=sim(st.c,launch(q,i));let v=0,own=0;for(const k of r.pots){if(k<0)v-=20;else{const t=st.c[k].t;if(t==2)v+=had?13:-1;else if(!st.classic){v+=t?7:11;own++}else if(t==me){v+=10;own++}else v-=8}}if(st.classic&&queenUp&&own&&own>=count(me)&&!r.pots.some(k=>k>=0&&st.c[k].t==2))v-=14;if(st.pend!=null&&own)v+=12;v+=Math.random()*.5;if(v>bs)bs=v,best=q;if(Date.now()-t0>420)break}
const g=()=>(Math.random()+Math.random()+Math.random()-1.5)*1.6,e=[.12,.055,.012][lv];return{x:best.x,a:best.a+g()*e,p:Math.max(.15,Math.min(1,best.p*(1+g()*e)))}}

// ---- drawing
const art=()=>{let h=R(-50,-50,1100,1100,'#4a1f0c',34)+R(-36,-36,1072,1072,'#7a3816',26)+R(-8,-8,1016,1016,'#2e1206',8)+R(0,0,1000,1000,'#f0cd92');
for(let k=0;k<9;k++)h+=`<path d="M0 ${60+k*112}q250 ${k%2?26:-22} 500 4t500 -6" fill="none" stroke="#e4b974" stroke-width="5" opacity=".6"/>`;
for(let s=0;s<4;s++)h+=`<g transform="rotate(${s*90} 500 500)" fill="none" stroke="#5b2410"><path d="M${X0} ${BL-26}H${X1}" stroke-width="7"/><path d="M${X0} ${BL+26}H${X1}" stroke-width="3"/><circle cx="${X0}" cy="${BL}" r="26" fill="#d3203b" stroke-width="4"/><circle cx="${X1}" cy="${BL}" r="26" fill="#d3203b" stroke-width="4"/><path d="M150 850L325 675M307 675h18v18" stroke-width="4"/><path d="M296 676a30 30 0 1 1 28 28" stroke-width="3"/></g>`;
let star='';for(let k=0;k<16;k++){const r=k%2?46:100,a=k*Math.PI/8;star+=(k?'L':'M')+(500+r*Math.cos(a)).toFixed(1)+' '+(500+r*Math.sin(a)).toFixed(1)}
h+=C(500,500,122,'none','stroke="#5b2410" stroke-width="7"')+C(500,500,108,'none','stroke="#5b2410" stroke-width="3"')+`<path d="${star}Z" fill="#d3203b" opacity=".8"/>`+C(500,500,25,'#f0cd92','stroke="#5b2410" stroke-width="3"');
return h+PC.map(([x,y])=>C(x,y,PR+7,'#5b2410')+C(x,y,PR,'#140805')).join('')};
const coin=(t,x,y)=>disc(x,y,RC,FC[t],EC[t]),strk=(x,y)=>disc(x,y,RS,'#fdfdff','#1f56c4',C(x,y,10,'#1f56c4'));
const round=(g2,x,y,r,f,e,s)=>{g2.fillStyle='rgba(0,0,0,.28)';g2.beginPath();g2.arc(x+3,y+5,r,0,7);g2.fill();g2.fillStyle=f;g2.beginPath();g2.arc(x,y,r,0,7);g2.fill();g2.strokeStyle=e;g2.lineWidth=3.5;g2.beginPath();g2.arc(x,y,r-1.7,0,7);g2.stroke();g2.lineWidth=2;g2.beginPath();g2.arc(x,y,r*.55,0,7);g2.stroke();if(s){g2.fillStyle=e;g2.beginPath();g2.arc(x,y,r*.3,0,7);g2.fill()}};
function render(){const cv=$('#cc');if(!cv||!st)return;const d=Math.min(3,window.devicePixelRatio||1),w=Math.round(cv.clientWidth*d);if(cv.width!=w)cv.width=cv.height=w;const c=cv.getContext('2d'),k=w/1100;c.setTransform(k,0,0,k,50*k,50*k);c.clearRect(-50,-50,1100,1100);
const V=(x,y)=>inv(x,y,viewSide),put=(t,x,y)=>{const[a,b]=V(x,y);t<0?round(c,a,b,RS,'#fdfdff','#1f56c4',1):round(c,a,b,RC,FC[t],EC[t])};
if(anim){anim.c.forEach((q,i)=>{if(anim.f[2][i+1])put(q.t,anim.f[0][i+1],anim.f[1][i+1])});if(anim.f[2][0])put(-1,anim.f[0][0],anim.f[1][0]);return}
st.c.forEach(q=>put(q.t,q.x,q.y));if(st.over||st.done)return;const i=st.t,p=start(st.sx,i),ok=free(st.sx,i),[sx,sy]=V(p.x,p.y);
if(aim&&aim.p>.03){const l=launch({x:st.sx,a:aim.a,p:1},i),dx=l.vx/VMAX,dy=l.vy/VMAX;let t=2000,hit=null;st.c.forEach(q=>{const ex=q.x-p.x,ey=q.y-p.y,b=ex*dx+ey*dy,h2=ex*ex+ey*ey-b*b,R0=RC+RS;if(b>0&&h2<R0*R0){const z=b-Math.sqrt(R0*R0-h2);if(z<t&&z>0)t=z,hit=q}});
for(const[a,b]of[[p.x,dx],[p.y,dy]])if(b){const z=((b>0?1000-RS:RS)-a)/b;if(z<t)t=z,hit=null}const gx=p.x+dx*t,gy=p.y+dy*t,[ax,ay]=V(gx,gy);c.strokeStyle='#14204a';c.lineWidth=5;c.setLineDash([14,11]);c.beginPath();c.moveTo(sx,sy);c.lineTo(ax,ay);c.stroke();c.setLineDash([]);c.lineWidth=3;c.beginPath();c.arc(ax,ay,RS,0,7);c.stroke();
if(hit){const n=Math.hypot(hit.x-gx,hit.y-gy),[hx,hy]=V(hit.x,hit.y),[tx,ty]=V(hit.x+(hit.x-gx)/n*130,hit.y+(hit.y-gy)/n*130);c.lineWidth=6;c.beginPath();c.moveTo(hx,hy);c.lineTo(tx,ty);c.stroke()}
// Power ring round the striker.
c.lineWidth=12;c.strokeStyle='rgba(20,32,74,.25)';c.beginPath();c.arc(sx,sy,RS+15,0,7);c.stroke();c.strokeStyle=aim.p>.75?'#d3203b':aim.p>.4?'#f0862a':'#14874a';c.beginPath();c.arc(sx,sy,RS+15,-Math.PI/2,-Math.PI/2+Math.PI*2*aim.p);c.stroke()}
c.globalAlpha=ok?1:.5;put(-1,p.x,p.y);c.globalAlpha=1;if(!ok){c.strokeStyle='#d3203b';c.lineWidth=8;c.beginPath();c.arc(sx,sy,RS+6,0,7);c.stroke()}}

const human=()=>!st.P[st.t].bot&&!st.over&&!st.done;
const tray=t=>{const m=mates(t),c=t==st.wt?0:1,n=9-count(c),on=team(st.t)==t&&!st.over;return `<div class="rail"><div class="pl${on?' now':''}" style="--c:${COL[st.P[m[0]].c]};align-items:center;gap:8px">${svg(44,44,C(22,22,18,FC[c],`stroke="${c?'#8a93b8':EC[0]}" stroke-width="5"`),`style="width:22px;flex:none" role="img" aria-label="plays ${c?'black':'white'}"`)}<b style="flex:1">${m.map(i=>`<span style="font:inherit;${m.length>1&&i==st.t&&on?'text-decoration:underline':''}">${esc(who(i))}</span>`).join(' & ')}</b><svg viewBox="0 0 420 44" style="width:min(${m.length>1?46:60}%,220px);flex:none" role="img" aria-label="${n} of 9 ${c?'black':'white'} coins pocketed">${Array.from({length:9},(_,k)=>k<n?C(22+k*41,22,17,FC[c],`stroke="${EC[c]}" stroke-width="5"`):C(22+k*41,22,14,'none','stroke="#8a93b8" stroke-width="4" stroke-dasharray="6 6"')).join('')}${st.qw==t?C(398,22,18,FC[2],`stroke="${EC[2]}" stroke-width="5"`):''}</svg></div></div>`};
const G={id:'carrom',name:'Carrom',tag:'2 to 4 players. Flick, pocket, cover the queen',seats:[2,4,2],dock:250,
opts:[{id:'r',label:'Rules',ch:[['c','Black and white'],['p','Points']],def:'c'}],
rules:['Slide the striker along your line, then touch the board, pull back and let go. The further you pull, the harder the shot. Bring your finger back to the start to cancel.','Black and white: whoever starts plays white. Pocket all nine of your colour first to win. With four players, partners sit opposite each other. Three players always use Points.','Pocket your own coin and you go again. A rival coin counts for them.','The red queen: pocket one of your own first. After taking the queen you must "cover" it with your own coin in the same shot or the next one, or it goes back. It has to be taken before the last coin.','Striker in the pocket is a foul: your coins from that shot come back, plus one more, and the turn ends.','Points: any coin counts. White 20, black 10, queen 50 once covered. A foul costs 10. Most points wins when the board is clear.'],
cover(){return `<svg viewBox="330 380 640 570" preserveAspectRatio="xMidYMid slice"><g transform="rotate(-8 600 700)">${R(-900,-900,2900,2900,'#4a1f0c')}${art()}${[[0,455,520],[1,540,470],[0,590,560],[1,680,500],[2,600,640],[0,760,690],[1,470,690],[1,850,560],[0,900,880]].map(a=>coin(...a)).join('')}${strk(700,BL)}</g></svg>`},
start(s){s.classic=s.o.r=='c'&&s.P.length!=3;s.wt=s.classic?s.first%2:0;s.c=fresh();s.pts=s.P.map(()=>0);s.qw=null;s.pend=null;s.sx=500;s.log='';s.done=null},
enter(){anim=aim=null;busy=false;note=''},
view(){const hs=st.P.map((_,i)=>i).filter(i=>!st.P[i].bot);if(!busy)viewSide=hs.length==1?side(hs[0]):hs.length?st.P[st.t].bot?viewSide:side(st.t):0;const me=st.classic?team(hs.length==1?hs[0]:st.P[st.t].bot||busy?(st.vt||0):st.t):0;if(st.classic)st.vt=me;
const h=human()&&!busy;return `${st.classic&&!WIDE?tray(1-me):''}${boardBox(svg(1100,1100,`<g transform="translate(50 50)">${art()}</g>`,'role="img" aria-label="Carrom board"')+`<canvas id="cc" ${h?'tabindex="0"':''} aria-label="Aim with the arrow keys and shoot with Enter, or pull back and let go"></canvas>`)}${st.classic&&!WIDE?tray(me):''}<div class="side">${st.classic?WIDE?tray(1-me)+tray(me):'':strip(st.t,i=>st.pts[i])}${st.over?wonView():`${`<label class="slide2" ${h?'':'style="visibility:hidden"'}><span>Slide the striker</span><input type="range" id="cs" min="${X0}" max="${X1}" value="${st.sx}"></label>`}<p class="msg">${note||turnText(st.t)}</p><p class="sub two2">${esc(st.log)||(h?'Pull back on the board and let go to shoot':'')}</p>`}</div>`},
after(){render();const cv=$('#cc'),cs=$('#cs');if(!cv)return;if(cs)cs.addEventListener('input',()=>{st.sx=+cs.value;aim=null;render()});if(!human()||busy)return;
const at=e=>{const r=cv.getBoundingClientRect(),k=1100/r.width;return[(e.clientX-r.left)*k-50,(e.clientY-r.top)*k-50]};let from=null;
cv.addEventListener('pointerdown',e=>{if(busy||!human())return;from=at(e);const[x,y]=from;if(Math.hypot(x-st.sx,y-BL)<90)from=[st.sx,BL];try{cv.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
cv.addEventListener('pointermove',e=>{if(!from)return;const[x,y]=at(e),dx=from[0]-x,dy=from[1]-y,l=Math.hypot(dx,dy);aim=l<18?null:{a:Math.atan2(dy,dx),p:Math.min(1,(l-10)/300)};render()});
const up=()=>{if(!from)return;from=null;if(aim&&aim.p>.03)shoot({x:st.sx,a:aim.a,p:Math.max(.08,aim.p)});else{aim=null;render()}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>{from=null;aim=null;render()});
cv.addEventListener('keydown',e=>{const k=e.key;if(!/^(Arrow|Enter)/.test(k))return;e.preventDefault();aim=aim||{a:-Math.PI/2,p:.5};if(k=='ArrowLeft')aim.a-=.02;if(k=='ArrowRight')aim.a+=.02;if(k=='ArrowUp')aim.p=Math.min(1,aim.p+.05);if(k=='ArrowDown')aim.p=Math.max(.1,aim.p-.05);if(k=='Enter')return shoot({x:st.sx,...aim});render()})},
tick(){if(st.done){const d=st.done;return later(()=>finish(d.w,d.msg,d.title),400)}if(st.P[st.t].bot)later(bot,500);else if(!free(st.sx,st.t)){for(let k=0;k<620;k+=5)for(const x of[500+k,500-k])if(x>=X0&&x<=X1&&free(x,st.t)){st.sx=x;const cs=$('#cs');if(cs)cs.value=x;return render()}}},tap(){},act:{},_t:{sim,settle,think,shoot:q=>shoot(q)}};
async function bot(){if(busy||st.done||!st.P[st.t].bot)return;const q=think(st.t,st.lv);busy=true;const a=st.sx;for(let k=1;k<=10;k++){st.sx=a+(q.x-a)*k/10;render();await nap(26)}st.sx=q.x;for(let k=1;k<=12;k++){aim={a:q.a,p:q.p*k/12};render();await nap(28)}await nap(160);busy=false;shoot(q,true)}
async function shoot(q,forced){if(busy||st.done||st.over)return;if(!free(q.x,st.t)){aim=null;snd('no');note='';st.log='Slide the striker clear of the coins first';if(forced){st.sx=X0;while(st.sx<X1&&!free(st.sx,st.t))st.sx+=10;q.x=st.sx}else return paint()}
const i=st.t,old=st.c,oq=[st.qw,st.pend,st.pts.slice(),st.log],res=sim(old,launch(q,i),true);aim=null;busy=true;
const again=settle(i,res);if(!again&&!st.done)st.t=(i+1)%st.P.length;st.sx=500;keep();const now=[st.c,st.qw,st.pend,st.pts,st.log,st.t,st.done];
// Show the old position until the coins stop.
[st.c,st.t,st.done]=[old,i,null];[st.qw,st.pend,st.pts,st.log]=oq;st.log='';note=verb(i,'shoot','shoots');anim={c:old,f:res.fr[0]};paint();
if(SPEED()){const n=gen,t0=performance.now();let e=0,lastS=0;await new Promise(done=>{const step=()=>{if(n!=gen)return;const f=Math.floor((performance.now()-t0)/1000*60);if(f>=res.fr.length)return done();anim.f=res.fr[f];while(e<res.ev.length&&res.ev[e][0]<=f*5){const[,k,v]=res.ev[e++];if(k=='pot')snd('pot');else if(performance.now()-lastS>28){lastS=performance.now();VOL=Math.min(1,v/1600);snd(k)}}render();requestAnimationFrame(step)};step()})}
[st.c,st.qw,st.pend,st.pts,st.log,st.t,st.done]=now;anim=null;busy=false;note='';paint();$('#say').textContent=st.log;G.tick()}
let VOL=1;SND.hit=()=>knock(0,.15+VOL*.9,1900);SND.wall=()=>knock(0,.1+VOL*.6,650);SND.pot=()=>{knock(0,.9,320);knock(.09,.5,240);tone(660,.06,.16,'triangle',.1,880)};
reg(G);
}
