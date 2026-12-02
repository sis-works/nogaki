/* 脳内物質ガキ工場の共通部品（kit）
   各工場の game.js から Kit.make(設定) を呼ぶと、次をまとめて用意する。
   - 画面の枠（見出し・舞台・ゲージ・設備の一覧・お知らせ・記録の画面）
   - 保存（5秒ごと）、閉じている間の分、引き継ぎコード
   - 効果音の土台（Web Audio）と、演出の粒（紙吹雪・文字・ハート・絵）
   工場ごとの違い（操作、舞台の絵、特別な状態）は、設定に渡す関数（フック）で書く。
   ドパミン版（dopamine/）はこの部品ができる前に作ったので、使っていない。 */
(()=>{
'use strict';
const $=s=>document.querySelector(s);
const U=[[1e24,'秭'],[1e20,'垓'],[1e16,'京'],[1e12,'兆'],[1e8,'億'],[1e4,'万']];
// 数を日本式の単位で短く書く（12345 → 1.23万）
const fmt=n=>{n=Math.max(0,n);if(n<10&&n%1)return n.toFixed(1);if(n<1e4)return Math.floor(n).toLocaleString('ja-JP');
for(const[u,s]of U)if(n>=u){const v=n/u;return(v<10?v.toFixed(2):v<100?v.toFixed(1):Math.floor(v).toLocaleString('ja-JP'))+s}return String(n)};
const rand=(a,b)=>a+Math.random()*(b-a);
const nf=s=>261.63*2**(s/12); // 真ん中のドからの半音数 → 周波数
const INK='#1d0710',CY='#3ff3ff',SKIN='#ffd3b3';

/* 子どもの絵（SVG の文字列）。目・口・持ち物などを選べる。
   viewBox は横60・縦76。足あり（legs）のときは縦92 */
const EYE={
spiral:x=>`<path d="M${x-5} 30a5 5 0 0 1 10 0a4 4 0 0 1-8 0a3 3 0 0 1 6 0a2 2 0 0 1-4 0" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`,
open:x=>`<circle cx="${x}" cy="30" r="2.6" fill="${INK}"/>`,
wide:x=>`<circle cx="${x}" cy="30" r="5" fill="#fff" stroke="${INK}" stroke-width="1.6"/><circle cx="${x}" cy="30" r="1.8" fill="${INK}"/>`,
calm:x=>`<path d="M${x-4} 31q4-4.5 8 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`,
sleep:x=>`<path d="M${x-4} 30q4 4 8 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`,
tired:x=>`<path d="M${x-4.5} 29h9" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M${x-2.6} 29.5a2.6 2.6 0 0 0 5.2 0z" fill="${INK}"/>`,
heart:x=>`<path d="M${x} 34c-3-2.4-5-4-5-6a2.5 2.5 0 0 1 5-1a2.5 2.5 0 0 1 5 1c0 2-2 3.6-5 6z" fill="#ff4f7d" stroke="${INK}" stroke-width="1"/>`,
star:x=>`<path d="M${x} 24.5l1.7 3.6 3.9.4-2.9 2.7.8 3.9-3.5-2-3.5 2 .8-3.9-2.9-2.7 3.9-.4z" fill="#ffe14a" stroke="${INK}" stroke-width="1"/>`};
const SQ=(x,r)=>`<path d="${r?`M${x+4} 27l-8 3 8 3`:`M${x-4} 27l8 3-8 3`}" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`; // つらい目「> <」
const MOUTH={
grin:`<path d="M24 40Q30 47 36 40Z" fill="#8a0a26" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,
smile:`<path d="M25 40q5 4.5 10 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`,
o:`<ellipse cx="30" cy="42" rx="2.8" ry="3.4" fill="#8a0a26" stroke="${INK}" stroke-width="1.6"/>`,
flat:`<path d="M26.5 41.5h7" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`,
wavy:`<path d="M24 42q1.5-2.4 3 0t3 0t3 0t3 0" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`,
sleep:`<path d="M27 41.5q3 2 6 0" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`};
const hand=(x,y)=>`<circle cx="${x}" cy="${y}" r="4" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>`;
const kid=(o={})=>{const e=o.eyes||'open',legs=!!o.legs,H=legs?92:76,w=o.w||60;
let g=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 ${H}" width="${w}" height="${Math.round(w*H/60)}">`;
if(legs)g+=`<g class="lg lgL"><rect x="20" y="64" width="8" height="21" rx="4" fill="#2d3a6b" stroke="${INK}" stroke-width="2"/><ellipse cx="23" cy="86" rx="6.5" ry="3.5" fill="#fff" stroke="${INK}" stroke-width="2"/></g><g class="lg lgR"><rect x="32" y="64" width="8" height="21" rx="4" fill="#2d3a6b" stroke="${INK}" stroke-width="2"/><ellipse cx="37" cy="86" rx="6.5" ry="3.5" fill="#fff" stroke="${INK}" stroke-width="2"/></g>`;
else if(!o.blanket)g+=`<ellipse cx="30" cy="73" rx="17" ry="3" fill="#000" opacity=".25"/>`;
g+=`<path d="M12 74Q12 50 30 50Q48 50 48 74Z" fill="${o.s||'#ffe14a'}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
g+=`<circle cx="30" cy="30" r="19" fill="${SKIN}" stroke="${INK}" stroke-width="2.5"/>`;
if(o.glow)g+=`<ellipse cx="30" cy="42" rx="13" ry="6" fill="${CY}" opacity=".4"/>`;
g+=`<path d="M11 28Q12 9 30 9Q49 9 49 28Q44 18 36 19Q30 14 22 20Q15 20 11 28Z" fill="${o.h||INK}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
g+=e==='squeeze'?SQ(23,0)+SQ(37,1):EYE[e](23)+EYE[e](37);
g+=`<circle cx="16" cy="37" r="3" fill="#ff7a9a" opacity=".8"/><circle cx="44" cy="37" r="3" fill="#ff7a9a" opacity=".8"/>`+MOUTH[o.mouth||'smile'];
if(o.sweat)g+=`<path d="M48 13q3.5 5 0 8q-3.5-3 0-8z" fill="#7fd8ff" stroke="${INK}" stroke-width="1.2"/>`;
if(o.blanket)g+=`<path d="M1 76V60q29-9 58 0V76Z" fill="${o.blanket}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M4 67q26-6 52 0" fill="none" stroke="#fff" stroke-width="2" opacity=".55"/>`;
if(o.hold==='phone')g+=`<rect x="21" y="50" width="18" height="22" rx="3" fill="${INK}" stroke="${CY}" stroke-width="1.5"/>`+hand(20,61)+hand(40,61);
else if(o.hold==='up')g+=hand(8,44)+hand(52,44);
else if(!o.blanket)g+=hand(14,65)+hand(46,65);
return g+'</svg>'};
const kidImg=o=>{const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(kid(Object.assign({},o,{w:120})));return im};

/* 子どもが並ぶ位置: 前列（主役より手前）、中列、後列。数が増えると前から埋まる */
const SLOTS=[];
{let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const rows=[[10,-4,62,3,[2,7,0,9,4,5,1,8,3,6]],[10,24,50,1,[3,6,1,8,4,5,0,9,2,7]],[8,48,40,1,[1,6,3,4,0,7,2,5]]];
const per=rows.map(([m,b,sz,z,ord])=>ord.map(j=>({x:(j+.5)/m*100+(rnd()-.5)*5,b:b+rnd()*8,sz,z,d:rnd()*1.3})));
for(let k=0;k<10;k++)for(const r of per)if(r[k])SLOTS.push(r[k]);}

const make=cfg=>{
const items=cfg.items||[],unit=cfg.unit||'人',growth=cfg.growth||1.15,MS=cfg.milestones||[],MSUB=cfg.msub||[],QTY=cfg.qty!==false;
const fmtN=cfg.fmtNum||(n=>[fmt(n),unit]);
const fmtT=cfg.fmtTotal||fmtN; // 合計の書き方（メラトニン版は「ほし」と「人」が別なので分ける）
const back='<a class="ib" href="../" aria-label="工場の一覧へもどる"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></a>';
document.body.insertAdjacentHTML('afterbegin',`<div id="app"><main id="play"><header>${back}<h1 class="dg">${cfg.title}</h1>
<button class="ib" id="snd" aria-label="音のオンとオフ"><svg viewBox="0 0 24 24" id="sndI"></svg></button>
<button class="ib" id="mbtn" aria-label="記録と設定"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></header>
<div id="stage">${cfg.stage||''}<div id="crowd"></div><div id="cnt"><div id="num" class="dg"><span id="nv">0</span><small id="nu"></small></div><div id="rate"></div></div></div>
<div id="gauge"><span>${cfg.gauge||''}</span><div class="bar"><i id="gf"></i></div></div></main>
<aside id="shop"><div class="sh"><h2 class="dg">${cfg.shopTitle||'設備'}</h2>${QTY?'<div class="qty" role="group" aria-label="買う数"><button data-q="1">1つ</button><button data-q="10">10こ</button></div>':''}</div><div id="list"></div></aside></div>
<canvas id="fx"></canvas><div id="toast" role="status"><b id="tt" class="dg"></b><span id="ts"></span></div>
<div id="menu" hidden><div class="panel" role="dialog" aria-label="記録"><h2 class="dg">記録</h2><dl id="stats"></dl>
<p class="note">${cfg.menuNote||'冗談のゲームです。遊んで10分ごとに休けいのお知らせが出ます。'}</p>
<div class="xfer"><label for="code">引き継ぎコード</label><textarea id="code" rows="4" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea>
<div class="row"><button id="copy" class="btn ghost">コピー</button><button id="load" class="btn ghost">読み込む</button></div>
<p class="note" id="xmsg" role="status">コードを控えておくと、別の端末や記録が消えたあとでも続きから遊べます。続きから遊ぶときは、上の欄にコードを貼り付けて「読み込む」を押してください。</p></div>
<div class="row"><button id="reset" class="btn ghost">はじめから</button><button id="close" class="btn">閉じる</button></div></div></div>`);
const app=$('#app'),stage=$('#stage'),crowd=$('#crowd'),nv=$('#nv'),nu=$('#nu'),rateEl=$('#rate'),gf=$('#gf'),list=$('#list'),toastEl=$('#toast'),tt=$('#tt'),ts=$('#ts'),menu=$('#menu'),stats=$('#stats'),resetB=$('#reset'),sndI=$('#sndI'),cvs=$('#fx'),ctx=cvs.getContext('2d'),codeEl=$('#code'),loadB=$('#load'),xmsg=$('#xmsg');
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fresh=()=>{const st=cfg.start||{};const s=Object.assign({n:st.n||0,total:st.total||0,own:items.map((_,i)=>i===0?(st.own0||0):0),taps:0,play:0,last:Date.now(),snd:true,ms:0,nb:600,q:1},cfg.extra?cfg.extra():{});
while(s.ms<MS.length&&s.total>=MS[s.ms])s.ms++;return s};
const fix=s=>{while(s.own.length<items.length)s.own.push(0);if(!QTY)s.q=1;return s};
const load=()=>{try{const d=JSON.parse(localStorage.getItem(cfg.key)||'null');if(d&&Array.isArray(d.own))return fix(Object.assign(fresh(),d))}catch(e){}return fresh()};
let S=fresh();
const G={fmt,rand,nf,kid,kidImg,RM,app,stage,gauge:0,paused:false,stR:stage.getBoundingClientRect(),INK,CY};
Object.defineProperty(G,'S',{get:()=>S});
G.save=()=>{S.last=Date.now();try{localStorage.setItem(cfg.key,JSON.stringify(S))}catch(e){}};
G.add=v=>{S.n+=v;S.total+=v};
G.baseRate=()=>items.reduce((a,it,i)=>a+(it.r||0)*S.own[i],0);
G.mul=()=>cfg.mul?cfg.mul():1;
G.rate=()=>cfg.passive===false?0:G.baseRate()*G.mul();
const cost=(i,q)=>Math.ceil(items[i].c*growth**S.own[i]*(growth**q-1)/(growth-1));

/* 音: 全部を圧縮器に通して、重なっても割れにくくする。iPhone では指を離した瞬間にも再生の準備を呼ぶ */
let AC=null,OUT=null,NB=null;
G.ac=()=>{if(!S.snd)return null;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();OUT=AC.createDynamicsCompressor();OUT.connect(AC.destination)}
if(AC.state==='suspended'){const p=AC.resume();if(p&&p.catch)p.catch(()=>{})}}catch(e){return null}return AC};
Object.defineProperty(G,'AC',{get:()=>AC});Object.defineProperty(G,'OUT',{get:()=>OUT});
// t=開始時刻、f→f2 へ音程を動かせる、att=立ち上がりの時間（やわらかい音用）、dest=つなぐ先
G.osc=(t,f,d,ty,v,f2,dest,att)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=ty||'square';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
if(att){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+att)}else g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
o.connect(g);g.connect(dest||OUT);o.start(t);o.stop(t+d+.03)};
G.noise=(t,d,v,hz,ty,dest)=>{if(!NB){NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const c=NB.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1}
const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;f.type=ty||'highpass';f.frequency.value=hz;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
s.connect(f);f.connect(g);g.connect(dest||OUT);s.start(t);s.stop(t+d+.02)};
G.tone=(f,d,ty,v,t0)=>{const a=G.ac();if(a)G.osc(a.currentTime+(t0||0),f,d,ty,v||.05)};
G.now=()=>AC?AC.currentTime:0;
const sBuy=()=>{G.tone(784,.06,'triangle',.09);G.tone(1175,.12,'triangle',.09,.06)};
const sNope=()=>G.tone(150,.12,'sawtooth',.05);
const sChord=()=>{[523,659,784].forEach(f=>G.tone(f,.45,'triangle',.06));G.tone(1047,.5,'triangle',.06,.18)};
['pointerup','touchend','click'].forEach(ev=>document.addEventListener(ev,()=>{G.ac()},{passive:true}));

/* 演出の粒（画面全体に重ねた canvas に描く）。c=紙吹雪、t=文字、h=ハート、i=絵 */
let parts=[],cw=0,ch=0,drawn=false;
const COL=cfg.colors||['#ffe14a',CY,'#fff','#ff7ad1','#7cf06a'];
const push=p=>{parts.push(p);if(parts.length>260)parts.splice(0,parts.length-260)};
G.fx={
conf:(x,y,n,pw,cols)=>{const C=cols||COL;for(let i=0;i<n;i++)push({k:'c',x,y,vx:rand(-1,1)*(pw||260),vy:-rand(150,520),g:1000,life:rand(.9,1.5),rot:rand(0,6),vr:rand(-12,12),sz:rand(7,12),c:C[i%C.length]})},
txt:(x,y,t,sz,c,vy,life)=>push({k:'t',x,y,vx:0,vy:vy==null?-90:vy,g:0,life:life||.8,rot:0,vr:0,sz,c,t}),
heart:(x,y,sz,c)=>push({k:'h',x,y,vx:rand(-30,30),vy:-rand(60,120),g:-20,life:rand(1.1,1.6),rot:rand(-.3,.3),vr:rand(-.6,.6),sz:sz||rand(14,24),c:c||'#ff4f7d'}),
img:(im,x,y,o)=>push(Object.assign({k:'i',img:im,x,y,vx:0,vy:0,g:0,life:1.5,rot:0,vr:0,sz:40},o))};
const draw=dt=>{if(!parts.length){if(drawn){ctx.clearRect(0,0,cw,ch);drawn=false}return}drawn=true;ctx.clearRect(0,0,cw,ch);
for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;if(p.life<=0||p.y>ch+80||p.y<-120){parts.splice(i,1);continue}
p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;ctx.globalAlpha=Math.min(1,p.life/.35);
if(p.k==='t'){ctx.font=`${p.sz}px "Dela Gothic One",sans-serif`;ctx.lineWidth=p.sz/5;ctx.strokeStyle=INK;ctx.fillStyle=p.c;ctx.strokeText(p.t,p.x,p.y);ctx.fillText(p.t,p.x,p.y);continue}
ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);const s=p.sz;
if(p.k==='h'){ctx.beginPath();ctx.moveTo(0,s*.35);ctx.bezierCurveTo(-s*.7,-s*.05,-s*.4,-s*.7,0,-s*.3);ctx.bezierCurveTo(s*.4,-s*.7,s*.7,-s*.05,0,s*.35);ctx.fillStyle=p.c;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=INK;ctx.stroke()}
else if(p.k==='i'){if(p.img.complete&&p.img.naturalWidth){const r=p.img.naturalHeight/p.img.naturalWidth;ctx.drawImage(p.img,-s/2,-s*r/2,s,s*r)}}
else{ctx.fillStyle=p.c;ctx.fillRect(-s/2,-s/4,s,s/2)}ctx.restore()}ctx.globalAlpha=1};

/* お知らせ */
let tTimer=0;
G.toast=(t,s)=>{tt.textContent=t;ts.textContent=s||'';toastEl.style.visibility='visible';
toastEl.animate([{opacity:0,transform:'translateY(-12px) scale(.8)'},{opacity:1,transform:'none'}],{duration:240,fill:'forwards',easing:'cubic-bezier(.2,1.6,.4,1)'});
clearTimeout(tTimer);tTimer=setTimeout(()=>{toastEl.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'}).onfinish=()=>{toastEl.style.visibility='hidden'}},2600)};

/* 群衆（cfg.crowd が子どもの絵を返す）。数は総数の桁で増える */
let crowdN=0;
const crowdTarget=()=>cfg.crowdN?cfg.crowdN():Math.min(SLOTS.length,2+Math.floor(Math.log10(S.total+1)*3.2));
const renderCrowd=pop=>{if(!cfg.crowd)return;const n=Math.min(SLOTS.length,crowdTarget());if(n<crowdN){crowd.innerHTML='';crowdN=0}
for(let k=crowdN;k<n;k++){const s=SLOTS[k],el=document.createElement('div');el.className='kid';
el.style.cssText=`left:${s.x}%;bottom:calc(var(--k)*${s.b}px);width:calc(var(--k)*${s.sz}px);z-index:${s.z};animation-delay:-${s.d}s`;
el.innerHTML=cfg.crowd(k);crowd.appendChild(el);if(pop&&!RM)el.animate([{transform:'scale(0)'},{transform:'scale(1.2)'},{transform:'scale(1)'}],{duration:380,easing:'ease-out'})}crowdN=n};
G.redrawCrowd=()=>{crowd.innerHTML='';crowdN=0;renderCrowd(false)};

/* 設備の一覧 */
let listKey='';
const vis=()=>{if(cfg.reveal===false)return items.map((_,i)=>i);const out=[];let lock=false;
items.forEach((it,i)=>{if(i===0||S.own[i]>0||S.total>=it.c*.4)out.push(i);else if(!lock){out.push(-1-i);lock=true}});return out};
const desc=i=>cfg.itemDesc?cfg.itemDesc(i):`${items[i].d}・<span class="nw">1つで毎秒+${fmtN(items[i].r).join('')}</span>`;
const itemHTML=i=>`<button class="it" data-i="${i}"><span class="ic dg" aria-hidden="true">${items[i].ch||items[i].n[0]}</span><span class="tx"><b>${items[i].n}</b><small>${desc(i)}</small></span><span class="pr"><em class="cost"></em><strong class="own dg"></strong></span></button>`;
const lockHTML=i=>`<div class="it lock" data-l="${i}"><span class="ic dg" aria-hidden="true">？</span><span class="tx"><b>？？？</b><small>あと<span class="need"></span>で解放</small></span><span class="pr"></span></div>`;
const canBuy=i=>cfg.canBuy?cfg.canBuy(i):true;
const renderShop=()=>{const v=vis(),key=v.join(',')+'|'+S.q;
if(key!==listKey){listKey=key;list.innerHTML=v.map(i=>i<0?lockHTML(-1-i):itemHTML(i)).join('')}
for(const el of list.children){const i=el.dataset.i;
if(i===undefined){const l=+el.dataset.l;el.querySelector('.need').textContent=fmtN(Math.max(0,Math.ceil(items[l].c*.4-S.total))).join('');continue}
const k=+i,c=cost(k,S.q),ok=canBuy(k);el.classList.toggle('ok',ok&&S.n>=c);el.classList.toggle('max',!ok);
el.querySelector('.cost').textContent=ok?fmtN(c).join(''):'上限';el.querySelector('.own').textContent=S.own[k]}};
G.relist=()=>{listKey=''};
list.addEventListener('click',e=>{const el=e.target.closest('.it[data-i]');if(!el)return;G.ac();const i=+el.dataset.i,c=cost(i,S.q);
if(!canBuy(i)||S.n<c){sNope();el.animate([{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'none'}],{duration:180});return}
S.n-=c;S.own[i]+=S.q;sBuy();const r=el.getBoundingClientRect();G.fx.conf(r.left+28,r.top+r.height/2,14,300);if(cfg.onBuy)cfg.onBuy(i);G.relist();ui()});
const setQ=()=>{for(const b of document.querySelectorAll('.qty button'))b.classList.toggle('on',+b.dataset.q===S.q)};
for(const b of document.querySelectorAll('.qty button'))b.addEventListener('click',()=>{S.q=+b.dataset.q;setQ();renderShop()});

/* 音のボタン */
const setSnd=()=>{sndI.innerHTML='<path d="M4 9h4l5-4v14l-5-4H4z" fill="#1d0710"/>'+(S.snd?'<path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>')};
$('#snd').addEventListener('click',()=>{S.snd=!S.snd;setSnd();if(S.snd)sBuy();if(cfg.onSound)cfg.onSound(S.snd);G.save()});

/* 記録の画面と引き継ぎコード（工場ごとに頭の文字を変えて、別の工場のコードを読まないようにする） */
let armed=0,larmed=0;
const PRE=cfg.code+'1';
const sum=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return(h%1679616).toString(36).padStart(4,'0')};
const makeCode=()=>{const b=btoa(JSON.stringify(Object.assign({},S,{last:Date.now()})));return PRE+'-'+sum(b)+'-'+b};
const readCode=t=>{const m=String(t).replace(/\s+/g,'').match(/^([A-Z]{3}1)-([0-9a-z]{4})-([A-Za-z0-9+/=]+)$/);if(!m||m[1]!==PRE||sum(m[3])!==m[2])return null;
try{const d=JSON.parse(atob(m[3]));if(!d||!Array.isArray(d.own)||!d.own.every(Number.isFinite)||!Number.isFinite(d.n)||!Number.isFinite(d.total))return null;return d}catch(e){return null}};
const openMenu=()=>{const row=(a,b)=>`<dt>${a}</dt><dd>${b}</dd>`;
stats.innerHTML=row(cfg.totalLabel||'これまでの合計',fmtT(S.total).join(''))+row('タップした回数',fmt(S.taps)+'回')+row('遊んだ時間',Math.floor(S.play/60)+'分')+row('設備の合計',S.own.reduce((a,b)=>a+b,0)+'こ')+(cfg.stats?cfg.stats().map(r=>row(r[0],r[1])).join(''):'');
armed=0;resetB.textContent='はじめから';codeEl.value=makeCode();larmed=0;loadB.textContent='読み込む';menu.hidden=false;G.paused=true};
const closeMenu=()=>{menu.hidden=true;G.paused=false};
$('#mbtn').addEventListener('click',openMenu);$('#close').addEventListener('click',closeMenu);
menu.addEventListener('click',e=>{if(e.target===menu)closeMenu()});
const restart=s=>{S=s;G.gauge=0;if(cfg.onReset)cfg.onReset();G.relist();G.redrawCrowd();setSnd();setQ();G.save();closeMenu();ui()};
resetB.addEventListener('click',()=>{if(!armed){armed=setTimeout(()=>{armed=0;resetB.textContent='はじめから'},3000);resetB.textContent='本当に消す？もう一度押す';return}
clearTimeout(armed);armed=0;const snd=S.snd,s=fresh();s.snd=snd;restart(s);G.toast('はじめから','また始めよう')});
$('#copy').addEventListener('click',()=>{codeEl.value=makeCode();const ok=()=>{xmsg.textContent='コピーしました。メモなどに貼って控えてください'},ng=()=>{codeEl.focus();codeEl.select();xmsg.textContent='自動でコピーできませんでした。上の欄を選んでコピーしてください'};
try{navigator.clipboard.writeText(codeEl.value).then(ok,ng)}catch(e){ng()}});
loadB.addEventListener('click',()=>{const d=readCode(codeEl.value);if(!d){xmsg.textContent='コードが正しくありません。この工場のコードか、途中で切れていないか確かめてください';return}
if(!larmed){larmed=setTimeout(()=>{larmed=0;loadB.textContent='読み込む'},4000);loadB.textContent='もう一度押す';xmsg.textContent='コードの記録は'+(cfg.totalLabel||'合計')+' '+fmtT(d.total).join('')+'です。今の記録は消えます。よければもう一度押してください';return}
clearTimeout(larmed);larmed=0;const s=fix(Object.assign(fresh(),d));s.last=Date.now();restart(s);G.toast('続きから',fmtT(S.total).join(''))});

/* 画面の大きさが変わったとき */
const fit=()=>{const dpr=Math.min(2,window.devicePixelRatio||1);cw=innerWidth;ch=innerHeight;cvs.width=Math.round(cw*dpr);cvs.height=Math.round(ch*dpr);
ctx.setTransform(dpr,0,0,dpr,0,0);ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
G.stR=stage.getBoundingClientRect();stage.style.setProperty('--k',Math.max(.8,Math.min(1.5,G.stR.height/360)).toFixed(2));if(cfg.onResize)cfg.onResize()};
addEventListener('resize',fit);const ro=new ResizeObserver(fit);ro.observe(stage);

/* 舞台の操作。指を置いた・動かした・離したをそれぞれの工場へ渡す */
stage.addEventListener('pointerdown',e=>{e.preventDefault();G.ac();try{stage.setPointerCapture(e.pointerId)}catch(_){}S.taps++;if(!G.paused&&cfg.onDown)cfg.onDown(e)});
stage.addEventListener('pointermove',e=>{if(!G.paused&&cfg.onMove)cfg.onMove(e)});
const up=e=>{if(cfg.onUp)cfg.onUp(e)};stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
document.addEventListener('keydown',e=>{if(menu.hidden&&cfg.onKey)cfg.onKey(e,true)});
document.addEventListener('keyup',e=>{if(menu.hidden&&cfg.onKey)cfg.onKey(e,false)});
document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('dblclick',e=>e.preventDefault());

/* 毎フレームの処理 */
const offline=()=>{const el=(Date.now()-S.last)/1000;S.last=Date.now();if(el<20||cfg.offline===false||cfg.passive===false)return;
const g=G.baseRate()*Math.min(el,7200)*.5;if(g>=1){G.add(g);setTimeout(()=>G.toast('おかえり!','留守のあいだに '+fmtN(g).join('')),500)}};
const defRate=()=>{const m=G.mul();return'毎秒 '+fmtN(G.rate()).join('')+' '+(cfg.rateWord||'')+(m>1?'（×'+(+m.toFixed(1))+'）':'')};
function ui(){const c=cfg.counter?cfg.counter():fmtN(S.n);nv.textContent=c[0];nu.textContent=c[1];rateEl.textContent=cfg.rateText?cfg.rateText():defRate();
gf.style.width=(Math.max(0,Math.min(1,G.gauge))*100).toFixed(1)+'%';renderShop();
let hit=-1;while(S.ms<MS.length&&S.total>=MS[S.ms]){hit=S.ms;S.ms++}
if(hit>=0){G.toast(fmtT(MS[hit]).join('')+' 突破!',MSUB[hit]||'');sChord();for(let k=0;k<40;k++)G.fx.conf(rand(0,cw),-10,1,200)}
else if(S.play>=S.nb){G.toast('遊んで'+Math.round(S.nb/60)+'分',cfg.breakMsg||'目と指を休めよう');S.nb+=600}
renderCrowd(true);if(cfg.ui)cfg.ui()}
G.ui=ui;
let last=0,uiT=0,saveT=0;
function loop(t){const dt=Math.min(.1,Math.max(0,(t-last)/1000));last=t;
if(!G.paused){if(cfg.step)cfg.step(dt,t/1000);const r=G.rate();if(r)G.add(r*dt);S.play+=dt}
draw(dt);uiT+=dt;if(uiT>=.1){uiT=0;ui()}saveT+=dt;if(saveT>=5){saveT=0;G.save()}requestAnimationFrame(loop)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){G.save();if(cfg.onHide)cfg.onHide()}else{offline();last=performance.now()}});
addEventListener('pagehide',G.save);

// game.js の中で G を受け取り終わってから始める（フックの中で G を使えるように）
Promise.resolve().then(()=>{S=load();if(cfg.init)cfg.init(G);fit();setSnd();setQ();renderCrowd(false);offline();ui();last=performance.now();requestAnimationFrame(loop);
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('../sw.js').catch(()=>{})});
return G};

window.Kit={make,kid,kidImg,fmt,rand,nf,INK,CY};
})();
