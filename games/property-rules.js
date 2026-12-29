// Property Trader rules only, no drawing, so they can be tested on their own.
const Prop=(()=>{
const city=(n,c,g,p)=>({k:'city',n,c,g,p}),rail=(n,c)=>({k:'rail',n,c,g:8,p:2000});
const SP=[{k:'start',n:'Start',c:'START'},city('Guwahati','GAU',0,600),{k:'card',n:'Tea stall news',c:'NEWS'},city('Shillong','SHL',0,700),{k:'tax',n:'Income tax',c:'TAX',p:1500},rail('Eastern Express','EAST'),city('Puri','PURI',1,1000),city('Bhubaneswar','BBI',1,1200),
{k:'jam',n:'Traffic jam',c:'JAM'},city('Kanpur','KNP',2,1400),city('Lucknow','LKO',2,1400),{k:'solar',n:'Solar farm',c:'SUN',g:9,p:1500},city('Varanasi','VNS',2,1600),rail('Northern Express','NORTH'),city('Bhopal','BPL',3,1800),city('Indore','IDR',3,2000),
{k:'rest',n:'Chai break',c:'CHAI'},city('Madurai','MDU',4,2200),{k:'card',n:'Tea stall news',c:'NEWS'},city('Mysuru','MYS',4,2200),city('Kochi','KOC',4,2400),rail('Southern Express','SOUTH'),city('Udaipur','UDR',5,2600),city('Jaipur','JAI',5,2800),
{k:'gojam',n:'Wrong turn',c:'OOPS'},city('Chennai','CHE',6,3000),city('Hyderabad','HYD',6,3000),{k:'card',n:'Tea stall news',c:'NEWS'},city('Kolkata','KOL',6,3200),rail('Western Express','WEST'),city('Delhi','DEL',7,3600),city('Mumbai','MUM',7,4000)];
const GR=[{r:[50,250,700,1600,2400],b:500},{r:[80,420,1100,2500,3800],b:500},{r:[120,600,1600,3700,5200],b:1000},{r:[160,800,2100,4700,6600],b:1000},{r:[200,1000,2700,5900,8000],b:1500},{r:[240,1200,3200,6900,9200],b:1500},{r:[290,1450,4100,8500,11000],b:2000},{r:[400,2000,5500,11000,15000],b:2000}];
const LV=['Empty land','Stall','Shop','Market','Mall'];
const NEWS=[{t:'Your photo of a cow on a scooter goes viral. Collect ₹1,000.',m:1000},{t:'Wedding season! Buy gifts for ₹800.',m:-800},{t:'The monsoon leaks through every roof. Pay ₹250 for each building level you own.',rep:250},{t:'It is your birthday. Every player gives you ₹300.',each:300},{t:'You lose a bet on the cricket. Pay every player ₹200.',each:-200},{t:'A friend knows a shortcut. Keep this pass to leave one traffic jam free.',free:1},{t:'Free seat on the sleeper train. Go to Start and collect your salary.',go:0},{t:'The flyover is closed. Go straight to the traffic jam.',jam:1},{t:'Your pickle recipe wins the state fair. Collect ₹1,500.',m:1500},{t:'Phone fell in the bucket. Pay ₹600.',m:-600},{t:'Weekend in Jaipur. Go there, and collect your salary if you pass Start.',go:23},{t:'Old shares turn up in a cupboard. Collect ₹700.',m:700},{t:'The GPS says turn back. Go back three squares.',back:3},{t:'Film crew rents your terrace. Collect ₹900.',m:900},{t:'Festival bonus. Collect ₹500.',m:500},{t:'Board the Southern Express. Go there, and collect your salary if you pass Start.',go:21}];
const SAL=2000,FINE=500,buyable=i=>'g'in SP[i],mem=gp=>SP.map((_,i)=>i).filter(i=>SP[i].g===gp);
const rs=n=>'₹'+n.toLocaleString('en-IN');
function start(s){const n=s.P.length;Object.assign(s,{cash:Array(n).fill(15000),pos:Array(n).fill(0),jam:Array(n).fill(0),free:Array(n).fill(0),out:Array(n).fill(false),own:SP.map(()=>-1),lvl:SP.map(()=>0),mort:SP.map(()=>0),ph:'roll',dbl:0,dice:[3,4],due:[],log:[],round:1,deck:shuffle(NEWS.map((_,i)=>i)),a:null,offer:null,card:null,asked:0})}
const nm=(s,i)=>typeof who=='function'?who(i):s.P[i].n;
const say=(s,t)=>{s.log.unshift(t);s.log.length=Math.min(s.log.length,40)};
const you=(s,i,a,b)=>nm(s,i)+' '+(nm(s,i)=='You'?a:b);
const full=(s,i,p)=>SP[i].k=='city'&&mem(SP[i].g).every(j=>s.own[j]==p);
const actor=s=>s.a?s.a.at:s.offer?s.offer.to:s.ph=='debt'?s.due[0].who:s.t;
function rent(s,i,d){const o=s.own[i],x=SP[i];if(o<0||s.mort[i])return 0;if(x.k=='rail')return 250*2**(mem(8).filter(j=>s.own[j]==o).length-1);if(x.k=='solar')return 100*d;const r=GR[x.g].r;return s.lvl[i]?r[s.lvl[i]]:r[0]*(full(s,i,o)?2:1)}
const worth=(s,p)=>s.cash[p]+SP.reduce((a,x,i)=>a+(s.own[i]==p?(s.mort[i]?x.p/2:x.p)+(x.k=='city'?s.lvl[i]*GR[x.g].b:0):0),0);
function toJam(s,p){s.pos[p]=8;s.jam[p]=1;s.dbl=0;say(s,you(s,p,'are','is')+' stuck in the traffic jam')}
// Rolls and moves. The square is dealt with later by land(), so the screen can walk there first.
function roll(s,d=[rnd(6)+1,rnd(6)+1]){const p=s.t,dd=d[0]==d[1];s.dice=d;const from=s.pos[p];
if(s.jam[p]){if(dd){s.jam[p]=0;s.dbl=0;say(s,you(s,p,'roll','rolls')+' a double and '+(nm(s,p)=='You'?'get':'gets')+' out of the jam')}else if(s.jam[p]<3){s.jam[p]++;s.ph='end';say(s,you(s,p,'stay','stays')+' in the jam');return from}else{s.jam[p]=0;s.dbl=0;s.ph='land';s.due.push({who:p,to:-1,amt:FINE,why:'the traffic fine'})}}
else if(dd){if(++s.dbl==3){toJam(s,p);s.ph='end';return from}}else s.dbl=0;
move(s,p,(from+d[0]+d[1])%32);s.ph='land';return from}
function move(s,p,to){if(to<s.pos[p]){s.cash[p]+=SAL;say(s,you(s,p,'pass','passes')+' Start and '+(nm(s,p)=='You'?'collect ':'collects ')+rs(SAL))}s.pos[p]=to}
function land(s){const p=s.t,i=s.pos[p],x=SP[i];s.ph='rest';
if(buyable(i)){if(s.own[i]<0){s.ph='buy';if(s.due.length){settle(s,'buy')}return}
if(s.own[i]!=p&&!s.mort[i]){const r=rent(s,i,s.dice[0]+s.dice[1]);s.due.push({who:p,to:s.own[i],amt:r,why:'rent in '+x.n})}}
else if(x.k=='tax')s.due.push({who:p,to:-1,amt:x.p,why:'income tax'});
else if(x.k=='gojam'){toJam(s,p)}
else if(x.k=='card'){if(!s.deck.length)s.deck=shuffle(NEWS.map((_,j)=>j));s.card=s.deck.pop();s.ph='card';if(s.due.length)settle(s,'card');return}
settle(s)}
function card(s){const c=NEWS[s.card],p=s.t;s.card=null;s.ph='rest';say(s,nm(s,p)+': '+c.t);
if(c.m>0)s.cash[p]+=c.m;else if(c.m)s.due.push({who:p,to:-1,amt:-c.m,why:'the bill'});
if(c.rep){const n=SP.reduce((a,_,i)=>a+(s.own[i]==p?s.lvl[i]:0),0);if(n)s.due.push({who:p,to:-1,amt:n*c.rep,why:'roof repairs'})}
if(c.each)s.P.forEach((_,q)=>{if(q!=p&&!s.out[q])s.due.push(c.each>0?{who:q,to:p,amt:c.each,why:'a birthday gift'}:{who:p,to:q,amt:-c.each,why:'the lost bet'})});
if(c.free)s.free[p]++;if(c.jam){toJam(s,p)}
if('go'in c){move(s,p,c.go);if(c.go==0)settle(s);else{s.ph='land'}return}
if(c.back){s.pos[p]=(s.pos[p]+32-c.back)%32;s.ph='land';return}settle(s)}
function settle(s,then=s.then||'rest'){while(s.due.length){const d=s.due[0];if(s.out[d.who]||d.to>=0&&s.out[d.to]){s.due.shift();continue}if(s.cash[d.who]<d.amt){s.ph='debt';s.then=then;return}
s.cash[d.who]-=d.amt;if(d.to>=0)s.cash[d.to]+=d.amt;say(s,`${you(s,d.who,'pay','pays')} ${d.to>=0?nm(s,d.to)=='You'?'you ':nm(s,d.to)+' ':''}${rs(d.amt)} for ${d.why}`);s.last={amt:d.amt,to:d.to};s.due.shift()}
s.then=null;if(s.over)return;if(s.out[s.t])return next(s);if(then!='rest'){s.ph=then;return}
s.ph=s.dbl&&!s.jam[s.t]?'roll':'end'}
function buy(s){const p=s.t,i=s.pos[p];if(s.cash[p]<SP[i].p)return false;s.cash[p]-=SP[i].p;s.own[i]=p;say(s,`${you(s,p,'buy','buys')} ${SP[i].n} for ${rs(SP[i].p)}`);settle(s,'rest');return true}
function pass(s){const i=s.pos[s.t];if(s.o.au){const n=s.P.length,q=[];for(let k=1;k<=n;k++){const j=(s.t+k)%n;if(!s.out[j])q.push(j)}s.a={sp:i,bid:0,by:-1,in:q,at:q[0]};s.ph='auction'}else settle(s,'rest')}
function bid(s,amt){const a=s.a,p=a.at,k=a.in.indexOf(p);if(amt){if(amt<=a.bid||amt>s.cash[p])return;a.bid=amt;a.by=p;a.at=a.in[(k+1)%a.in.length]}else{a.in.splice(k,1);a.at=a.in[k%a.in.length]}
if(!a.in.length||a.in.length==1&&a.by==a.in[0]){if(a.by>=0){s.cash[a.by]-=a.bid;s.own[a.sp]=a.by;say(s,`${you(s,a.by,'win','wins')} ${SP[a.sp].n} at auction for ${rs(a.bid)}`)}else say(s,`Nobody wanted ${SP[a.sp].n}`);s.a=null;settle(s,'rest')}}
const canBuild=(s,p,i)=>SP[i].k=='city'&&full(s,i,p)&&s.lvl[i]<4&&s.cash[p]>=GR[SP[i].g].b&&mem(SP[i].g).every(j=>!s.mort[j]&&s.lvl[j]>=s.lvl[i]);
const canSell=(s,p,i)=>s.own[i]==p&&s.lvl[i]>0&&mem(SP[i].g).every(j=>s.lvl[j]<=s.lvl[i]);
const canMort=(s,p,i)=>s.own[i]==p&&!s.mort[i]&&(SP[i].k!='city'||mem(SP[i].g).every(j=>!s.lvl[j]));
const redeem=i=>Math.round(SP[i].p*.55/10)*10;
const act={build(s,p,i){if(canBuild(s,p,i)){s.cash[p]-=GR[SP[i].g].b;s.lvl[i]++;say(s,`${you(s,p,'build','builds')} a ${LV[s.lvl[i]].toLowerCase()} in ${SP[i].n}`);return 1}},sell(s,p,i){if(canSell(s,p,i)){s.cash[p]+=GR[SP[i].g].b/2;s.lvl[i]--;say(s,`${you(s,p,'sell','sells')} a building in ${SP[i].n}`);return 1}},mort(s,p,i){if(canMort(s,p,i)){s.cash[p]+=SP[i].p/2;s.mort[i]=1;say(s,`${you(s,p,'mortgage','mortgages')} ${SP[i].n}`);return 1}},redeem(s,p,i){if(s.own[i]==p&&s.mort[i]&&s.cash[p]>=redeem(i)){s.cash[p]-=redeem(i);s.mort[i]=0;say(s,`${you(s,p,'pay off','pays off')} ${SP[i].n}`);return 1}}};
function leave(s,how){const p=s.t;if(!s.jam[p]||s.ph!='roll')return;if(how=='pass'&&s.free[p]){s.free[p]--;s.jam[p]=0;say(s,you(s,p,'use','uses')+' a shortcut pass')}else if(how=='pay'&&s.cash[p]>=FINE){s.cash[p]-=FINE;s.jam[p]=0;say(s,you(s,p,'pay','pays')+' the traffic fine')}}
function bankrupt(s){const d=s.due[0],p=d.who,to=d.to;SP.forEach((x,i)=>{if(s.own[i]==p){if(x.k=='city')s.cash[p]+=s.lvl[i]*GR[x.g].b/2;s.lvl[i]=0;s.own[i]=to;if(to<0)s.mort[i]=0}});if(to>=0)s.cash[to]+=s.cash[p];s.cash[p]=0;s.out[p]=true;s.free[p]=0;s.jam[p]=0;say(s,you(s,p,'are','is')+' out of money and out of the game');
const left=s.P.map((_,i)=>i).filter(i=>!s.out[i]);if(left.length==1){s.done={w:left,msg:'Everyone else ran out of money.'};s.due=[];s.ph='end';return}settle(s)}
function next(s){const n=s.P.length;s.dbl=0;s.asked=0;s.due=[];s.card=null;s.then=null;do{s.t=(s.t+1)%n;if(s.t==s.first)s.round++}while(s.out[s.t]);if(s.o.len&&s.round>s.o.len){const w=s.P.map((_,i)=>s.out[i]?-1:worth(s,i)),m=Math.max(...w);s.round=s.o.len;s.done={w:w.map((v,i)=>v==m?i:-1).filter(i=>i>=0),msg:`Richest after ${s.o.len} rounds, with ${rs(m)} in cash and property.`}}s.ph='roll'}
// ---- trading: {from,to,give:[],get:[],cash} cash goes from -> to when positive
const tradable=(s,i)=>s.own[i]>=0&&(SP[i].k!='city'||mem(SP[i].g).every(j=>!s.lvl[j]));
function value(s,p,i,got){const x=SP[i],m=mem(x.g).filter(j=>j!=i),mine=m.filter(j=>s.own[j]==p||got.includes(j)).length;let v=s.mort[i]?x.p*.5:x.p;if(x.k=='city')v*=mine==m.length?2:mine?1.3:1;else if(x.k=='rail')v*=1+.2*mine;return v}
function fair(s,o){const p=o.to,out=o.get,inn=o.give;let gain=o.cash+inn.reduce((a,i)=>a+value(s,p,i,inn),0),loss=0;for(const i of out){let v=value(s,p,i,[]);const m=mem(SP[i].g);if(SP[i].k=='city'&&m.every(j=>j==i||s.own[j]==o.from||out.includes(j)))v=Math.max(v,SP[i].p*1.7);loss+=v}return gain-loss*1.08}
function valid(s,o){return !s.out[o.from]&&!s.out[o.to]&&o.give.every(i=>s.own[i]==o.from&&tradable(s,i))&&o.get.every(i=>s.own[i]==o.to&&tradable(s,i))&&(o.cash>=0?s.cash[o.from]>=o.cash:s.cash[o.to]>=-o.cash)&&(o.give.length||o.get.length)}
function doTrade(s,o){if(!valid(s,o))return false;o.give.forEach(i=>s.own[i]=o.to);o.get.forEach(i=>s.own[i]=o.from);s.cash[o.from]-=o.cash;s.cash[o.to]+=o.cash;const l=a=>a.map(i=>SP[i].n).join(' and ');say(s,`${nm(s,o.from)} and ${nm(s,o.to)} trade: ${[l(o.give),o.cash>0?rs(o.cash):''].filter(Boolean).join(' and ')||'nothing'} for ${[l(o.get),o.cash<0?rs(-o.cash):''].filter(Boolean).join(' and ')||'nothing'}`);return true}
// ---- computer player: does one thing and returns
function bot(s){const p=actor(s),lv=s.lv,res=[300,1200,1500][lv];
if(s.a){const i=s.a.sp,top=Math.min(s.cash[p]-[0,300,400][lv],value(s,p,i,[])*[.8,1,1.1][lv]*(.85+((i*7+p*13+s.round)%10)/33)),b=s.a.bid+(s.a.bid<SP[i].p*.6?200:100);return bid(s,b<=top?b:0)}
if(s.offer){const o=s.offer;s.offer=null;if(fair(s,o)>=0)doTrade(s,o);else say(s,nm(s,p)+(nm(s,p)=='You'?' turn':' turns')+' down the trade');return}
if(s.ph=='debt'){const need=s.due[0].amt,mine=SP.map((_,i)=>i).filter(i=>s.own[i]==p);if(s.cash[p]>=need)return settle(s);
const m=mine.filter(i=>canMort(s,p,i)).sort((a,b)=>value(s,p,a,[])-value(s,p,b,[]));if(m.length&&!full(s,m[0],p))return act.mort(s,p,m[0]);const l=mine.filter(i=>canSell(s,p,i));if(l.length)return act.sell(s,p,l[0]);if(m.length)return act.mort(s,p,m[0]);return bankrupt(s)}
if(s.ph=='card')return card(s);if(s.ph=='land')return land(s);
if(s.ph=='buy'){const i=s.pos[p],c=s.cash[p]-SP[i].p,v=value(s,p,i,[])/SP[i].p;return c>=(v>=1.9?0:v>1?res/2:res)?buy(s):pass(s)}
if(s.ph=='roll'&&s.jam[p]){const free=SP.filter((x,i)=>buyable(i)&&s.own[i]<0).length;if(free>4||lv==0){if(s.free[p])return leave(s,'pass');if(s.cash[p]>FINE+res)return leave(s,'pay')}}
if(s.ph=='end'){const mine=SP.map((_,i)=>i).filter(i=>s.own[i]==p);
const b=mine.filter(i=>canBuild(s,p,i)&&s.cash[p]-GR[SP[i].g].b>=[2500,1500,900][lv]).sort((a,b)=>s.lvl[a]-s.lvl[b]||SP[b].p-SP[a].p);if(b.length)return act.build(s,p,b[0]);
const r=mine.filter(i=>s.mort[i]&&s.cash[p]-redeem(i)>=res*2);if(r.length)return act.redeem(s,p,r[0]);
if(!s.asked){s.asked=1;const o=propose(s,p);if(o){s.offer=o;return}}return next(s)}
return 'roll'}
function propose(s,p){if(s.lv==0&&s.round<20||rnd(3)==0)return null;let best=null;for(let gp=0;gp<8;gp++){const m=mem(gp),miss=m.filter(i=>s.own[i]!=p);if(miss.length!=1)continue;const i=miss[0],q=s.own[i];if(q<0||!tradable(s,i))continue;const need=Math.max(value(s,q,i,[]),SP[i].p*1.7)*1.1,cash=Math.ceil(need/100)*100,o={from:p,to:q,give:[],get:[i],cash};
if(cash>s.cash[p]-800){const sw=SP.map((_,j)=>j).filter(j=>s.own[j]==p&&SP[j].g!=gp&&tradable(s,j)&&!full(s,j,p)).map(j=>({j,c:Math.max(0,Math.ceil((need-value(s,q,j,[]))/100)*100)})).filter(a=>a.c<=s.cash[p]-600).sort((a,b)=>a.c-b.c)[0];if(!sw)continue;o.give=[sw.j];o.cash=sw.c}
if(valid(s,o)&&(!best||SP[i].p>SP[best.get[0]].p))best=o}return best}
return{SP,GR,LV,NEWS,FINE,rs,start,roll,land,card,settle,buy,pass,bid,act,canBuild,canSell,canMort,redeem,leave,bankrupt,next,actor,rent,worth,full,mem,tradable,valid,fair,doTrade,bot,buyable,say}})();
if(typeof module!='undefined')module.exports=Prop;
