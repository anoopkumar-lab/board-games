// Plays every game on a phone-sized screen. Usage: node test.js <url> <shots dir>; needs playwright (PW) and Chrome (CHROME).
const {chromium}=require(process.env.PW||'playwright-core');
(async()=>{const[,,url,out]=process.argv,b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']}),errs=[],only=process.argv[4];
const IDS=['snakes','ludo','tictactoe','property','checkers','reversi','four','seabattle','mancala','morris','dots'].filter(i=>!only||only.split(',').includes(i));
const page=async(vp={width:390,height:844})=>{const p=await(await b.newContext({viewport:vp})).newPage();p.on('pageerror',e=>errs.push(p._n+' '+e.stack));p.on('console',m=>m.type()=='error'&&!/favicon/.test(m.location().url)&&errs.push(m.text()));return p};
const wide=async(p,n)=>{const w=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(w>0)errs.push(n+' too wide by '+w)};
if(!only||only.includes('home')){const p=await page();p._n='home';await p.goto(url);await p.waitForTimeout(500);await p.screenshot({path:out+'/home.png',fullPage:true});await wide(p,'home');for(const[w,h]of[[1280,900],[768,1000],[360,640]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(150);await wide(p,'home'+w);await p.screenshot({path:`${out}/home${w}.png`,fullPage:true})}}
await Promise.all(IDS.map(async id=>{const p=await page();p._n=id;try{
await p.goto(url+'#'+id);await p.evaluate(()=>{S.mute=true;window.FAST=1});await p.waitForTimeout(150);await p.screenshot({path:`${out}/${id}-setup.png`,fullPage:true});await wide(p,id+' setup');
// A person's clicks against a computer: tap whatever is offered until the game ends.
for(const mode of['solo','two']){await p.evaluate(m=>{const c=cfg();c.seats[1].k=m=='two'?'p':'c';c.seats[2].k=c.seats[3].k=m=='two'?'c':'x';if(g.seats[1]==2)c.seats[2].k=c.seats[3].k='x';setupView()},mode);await p.click('[data-a=begin]');let mid=0,over=false;
for(let n=0;n<4000&&!over;n++){over=await p.evaluate(()=>!!st.over);if(over)break;const did=await p.evaluate(([n])=>{if(st.over)return 0;const q=s=>[...document.querySelectorAll('#app '+s)].filter(b=>!b.disabled);const any=a=>a[Math.random()*a.length|0];const v=document.querySelector('#veil');if(!v.hidden){shut();return 1}
const k=q('[data-k]');if(st.ph=='place'&&!st.cover){if(n%3)any(k).dispatchEvent(new MouseEvent('click',{bubbles:true}));else q('[data-a=placed]')[0].click();return 1}if(k.length){any(k).dispatchEvent(new MouseEvent('click',{bubbles:true}));return 1}
const c=q('.side [data-a], .ctr [data-a]').filter(b=>!/manage|trade|broke|deed/.test(b.dataset.a)||(st.ph=='debt'&&b.dataset.a=='broke'&&b.click(),0)).concat(q('[data-a=ready]'));if(st.ph=='debt'){const s=q('[data-a=pay]')[0];if(s)s.click();else{const a=Prop.actor(st),i=Prop.SP.findIndex((_,i)=>Prop.canSell(st,a,i)||Prop.canMort(st,a,i));if(i>=0)Prop.act[Prop.canSell(st,a,i)?'sell':'mort'](st,a,i);else ACT.broke||g.act.broke2();paint()}return 1}
if(c.length){any(c).click();return 1}return 0},[n]);await p.waitForTimeout(did?8:12);if(n==(id=='tictactoe'?3:25)&&!mid){mid=1;await p.screenshot({path:`${out}/${id}-${mode}.png`,fullPage:true});await wide(p,id)
const same=await p.evaluate(()=>{const a=JSON.stringify(S.save[g.id]);return a==JSON.stringify(JSON.parse(localStorage.getItem('board-game-box')).save[g.id])});if(!same)errs.push(id+' save differs')}}
if(!over){errs.push(`${id} ${mode} never ended `+await p.evaluate(()=>JSON.stringify(st).slice(0,600)));await p.screenshot({path:`${out}/${id}-stuck.png`,fullPage:true});break}
await p.waitForTimeout(100);await p.screenshot({path:`${out}/${id}-end-${mode}.png`,fullPage:true});await p.click('[data-a=change]')}
console.log('played',id)}catch(e){errs.push(id+' CRASH '+e.message.slice(0,400))}}));
// The hard computer should beat the easy one.
if(!only){const p=await page();p._n='strength';await p.goto(url);for(const id of['checkers','reversi','four','mancala','morris','dots']){const r=await p.evaluate(id=>{const L=GAMES.find(x=>x.id==id);let w=[0,0,0];for(let k=0;k<6;k++){let s=L.init(Object.fromEntries((L.opts||[]).map(o=>[o.id,o.def])),k%2),e,n=0;while(!(e=L.end(s))&&n++<400)s=L.play(s,Think.best(L,s,s.t==0?1:0));w[!e||e.w<0?2:e.w]++}return w},id);console.log(id,'medium/easy/draw',r.join(' '))}}
console.log(errs.length?'ERRORS\n'+errs.slice(0,20).join('\n'):'all good');await b.close()})();
