{
const DR=[-9,-8,-7,-1,1,7,8,9],W=[120,-20,20,5,5,20,-20,120,-20,-45,-5,-5,-5,-5,-45,-20,20,-5,15,3,3,15,-5,20,5,-5,3,3,3,3,-5,5];
const NB=Array.from({length:64},(_,i)=>DR.map(d=>{const l=[];let r=i>>3,c=i&7;const dr=Math.round(d/8),dc=d-dr*8;for(;;){r+=dr;c+=dc;if(r<0||c<0||r>7||c>7)break;l.push(r*8+c)}return l}));
function flips(b,i,t){const me=t+1,op=2-t,out=[];if(b[i])return out;for(const l of NB[i]){let n=0;while(n<l.length&&b[l[n]]==op)n++;if(n&&n<l.length&&b[l[n]]==me)for(let j=0;j<n;j++)out.push(l[j])}return out}
const list=(b,t)=>{const o=[];for(let i=0;i<64;i++)if(!b[i]&&flips(b,i,t).length)o.push({k:[String(i)]});return o},wt=i=>W[(i>31?63-i:i)];
const F=['#2b2f45','#fffaf0'],E=['#0b0d1a','#b9ab84'],cnt=(b,p)=>b.filter(v=>v==p+1).length;
const draw=(s,u)=>{const V=125*K;let h=R(0,0,1040,1000*K+40,'#0b3b46',20)+'<g transform="translate(20 20)">';for(let i=0;i<64;i++)h+=R((i&7)*125+2,(i>>3)*V+2,121,V-4,'#1c8a94',8);
s.b.forEach((v,i)=>{const x=(i&7)*125+62.5,y=(i>>3)*V+V/2-2,k=String(i);if(v){const n=u.anim&&u.last;h+=`<g class="${n&&u.last.k[0]==k?'pop':n&&u.last.fl&&u.last.fl.includes(i)?'flip':''}">${disc(x,y,49,F[v-1],E[v-1])}</g>`;if(u.last&&u.last.k[0]==k)h+=C(x,y,11,'#e23b2e')}else if(u.hot.has(k))h+=`<g ${u.a(k)} aria-label="Place at row ${(i>>3)+1}, column ${(i&7)+1}">${R(x-62,y-V/2,125,V,'transparent')}${C(x,y,20,'#ffc233')}</g>`});return h+'</g>'};
duel({id:'reversi',max:1.25,name:'Reversi',tag:'2 players. Trap and flip',cols:['#2b2f45','#e8dcc0'],mid:3,
rules:['Place a disc so that it traps a straight line of rival discs between it and another of yours. Lines can run in any direction.','Every trapped disc flips to your colour.','Gold dots show where you can play. With no move, your turn is skipped.','When neither side can move, the player with more discs wins. Corners can never be flipped back.'],
cover:()=>{const b=Array(64).fill(0);[[9,1],[10,2],[11,2],[12,1],[17,1],[18,1],[19,2],[20,2],[21,2],[26,2],[27,1],[28,2],[29,1],[34,1],[35,2],[36,1],[37,1],[43,2],[44,2],[30,1]].forEach(([i,v])=>b[i]=v);return `<svg viewBox="130 100 560 500" preserveAspectRatio="xMidYMid slice"><rect x="-800" y="-800" width="2800" height="2800" fill="#0b3b46"/><g transform="rotate(10 400 350)">${draw({b},{sel:[],hot:new Set,from:new Set})}</g></svg>`},
init(o,f){const b=Array(64).fill(0);b[27]=b[36]=2;b[28]=b[35]=1;return{b,t:f}},moves:s=>list(s.b,s.t),
think:s=>list(s.b,s.t).sort((a,b)=>wt(b.k[0])-wt(a.k[0])),
play(s,m){const i=+m.k[0],b=s.b.slice(),fl=flips(b,i,s.t);b[i]=s.t+1;fl.forEach(j=>b[j]=s.t+1);m.fl=fl;const n={b,t:1-s.t};if(!list(b,n.t).length){n.t=s.t;n.skip=1-s.t}return n},
end(s){if(!list(s.b,s.t).length){const a=cnt(s.b,0),b=cnt(s.b,1);return{w:a==b?-1:a>b?0:1,why:`${Math.max(a,b)} discs to ${Math.min(a,b)}.`}}},
rate(s){let v=0,d=0,n=0;for(let i=0;i<64;i++)if(s.b[i]){n++;const g=s.b[i]==1?1:-1;v+=g*wt(i);d+=g}if(n>52)return d*30+v*.3;return v+(list(s.b,0).length-list(s.b,1).length)*9},
draw:(s,u)=>svg(1040,1000*K+40,draw(s,u),'role="group" aria-label="Reversi board"'),info:(s,i)=>cnt(s.b,i)+' discs',hint:s=>s.skip!=null?`${esc(who(s.skip))} had no move, so you go again`:'Tap a gold dot'});
}
