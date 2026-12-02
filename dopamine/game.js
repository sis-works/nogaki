{
const $=s=>document.querySelector(s);
const app=$('#app'),stage=$('#stage'),rays=$('#rays'),crowd=$('#crowd'),pw=$('#pw'),phone=$('#phone'),feed=$('#feed'),nv=$('#nv'),rateEl=$('#rate'),comboEl=$('#combo'),cv=$('#cv'),cm=$('#cm'),fs=$('#fs'),gold=$('#gold'),gf=$('#gf'),list=$('#list'),toastEl=$('#toast'),tt=$('#tt'),ts=$('#ts'),menu=$('#menu'),stats=$('#stats'),resetB=$('#reset'),sndI=$('#sndI'),cvs=$('#fx'),ctx=cvs.getContext('2d');
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const INK='#1d0710',YEL='#ffe14a',CY='#3ff3ff',PK='#ff7ad1';
const P=[
{n:'自動スワイプ指',d:'寝ていても次の動画へ',c:15,r:.1},
{n:'15秒動画',d:'長い話はもう無理',c:100,r:1},
{n:'赤い通知バッジ',d:'消さずにいられない',c:1100,r:8},
{n:'ログインボーナス',d:'毎日来ないと損した気分',c:12000,r:47},
{n:'無限スクロール',d:'底が見えない',c:130000,r:260},
{n:'ガチャ10連',d:'次こそ出る気がする',c:1.4e6,r:1400},
{n:'推しの生配信',d:'投げ銭が止まらない',c:2e7,r:7800},
{n:'脳に直接通知',d:'もう画面もいらない',c:3.3e8,r:44000}];
const IC=[
'<path d="M9 21v-9.5a1.6 1.6 0 0 1 3.2 0V4.6a1.6 1.6 0 0 1 3.2 0V12l2.4.5a2.4 2.4 0 0 1 1.9 2.7L19 21z" fill="#ffd3b3"/>',
'<rect x="3" y="5" width="18" height="14" rx="3" fill="#3ff3ff"/><path d="M10 9l5 3-5 3z" fill="#1d0710"/>',
'<circle cx="12" cy="12" r="8.5" fill="#e3143c"/><path d="M12 7.5v5.5M12 16v.5" stroke="#fff" stroke-width="2.6"/>',
'<rect x="4" y="10" width="16" height="10" rx="1.5" fill="#ff7ad1"/><rect x="3" y="7" width="18" height="4" rx="1.5" fill="#ffe14a"/><path d="M12 7v13M12 7c-2-4-6-3-4 0M12 7c2-4 6-3 4 0"/>',
'<path d="M7 8.5a3.5 3.5 0 1 0 0 7c3.5 0 6.5-7 10-7a3.5 3.5 0 1 1 0 7c-3.5 0-6.5-7-10-7z" stroke-width="2.4"/>',
'<circle cx="12" cy="12" r="8" fill="#fff"/><path d="M4 12a8 8 0 0 1 16 0z" fill="#ff7ad1"/><path d="M4 12h16"/><circle cx="12" cy="12" r="2" fill="#fff"/>',
'<circle cx="12" cy="12" r="3" fill="#e3143c"/><path d="M7.5 7.5a6.4 6.4 0 0 0 0 9M16.5 7.5a6.4 6.4 0 0 1 0 9M4.5 4.5a10.6 10.6 0 0 0 0 15M19.5 4.5a10.6 10.6 0 0 1 0 15"/>',
'<path d="M12 5a4 4 0 0 0-7 2.5 3.8 3.8 0 0 0 0 7A4 4 0 0 0 12 19zM12 5a4 4 0 0 1 7 2.5 3.8 3.8 0 0 1 0 7A4 4 0 0 1 12 19z" fill="#ffb3c6"/><path d="M13 8l-3 4.5h4l-3 4" stroke="#e3143c" stroke-width="2.2"/>'];
const TIC='<path d="M12 3l2.6 5.8 6.4.6-4.8 4.3 1.4 6.3L12 16.8 6.4 20l1.4-6.3L3 9.4l6.4-.6z" fill="#ffe14a"/>';
const MS=[10,100,1e3,1e4,1e5,1e6,1e7,1e8,1e9,1e10,1e11,1e12,1e14,1e16,1e20];
const MSUB=['工場が動き出した','クラスの半分がドパガキに','昼休みの校庭が静かになった','公園から人が消えた','町じゅうが画面の光で明るい','県の会議で話題になった','国が調査を始めた','新聞の一面に載った','世界の睡眠時間が減った','月から画面の光が見える','人類の親指だけが進化した','地球の自転が速くなった気がする','銀河に通知が届いた','宇宙人もスワイプを覚えた','もう止める人はいない'];
const PRAISE=['すごい!','天才!','神!','えらい!','優勝!','最高!','やばい!','覚醒!'];
const U=[[1e24,'秭'],[1e20,'垓'],[1e16,'京'],[1e12,'兆'],[1e8,'億'],[1e4,'万']];
const fmt=n=>{if(n<10&&n%1)return n.toFixed(1);if(n<1e4)return Math.floor(n).toLocaleString('ja-JP');for(const[u,s]of U)if(n>=u){const v=n/u;return(v<10?v.toFixed(2):v<100?v.toFixed(1):Math.floor(v).toLocaleString('ja-JP'))+s}return String(n)};
const rand=(a,b)=>a+Math.random()*(b-a);
const KEY='dopagaki-v1';
const fresh=()=>({n:20,total:20,own:P.map((_,i)=>i?0:1),tapLv:0,taps:0,maxC:0,play:0,last:Date.now(),snd:true,ms:1,nb:600,q:1});
const load=()=>{try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(d&&Array.isArray(d.own))return Object.assign(fresh(),d)}catch(e){}return fresh()};
let S=fresh(),combo=0,lastTap=0,gauge=0,feverT=0,buffT=0,goldAt=0,goldOn=false,goldAnim=null,spawnAcc=0,crowdN=0,listKey='',parts=[],dpr=1,cw=0,ch=0,phR=null,stR=null,tTimer=0,armed=0,last=0,uiT=0,saveT=0,drawn=false;
const save=()=>{S.last=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

/* 数値の計算 */
const baseRate=()=>P.reduce((a,p,i)=>a+p.r*S.own[i],0);
const mul=()=>(feverT>0?7:1)*(buffT>0?7:1);
const rate=()=>baseRate()*mul();
const comboMul=()=>1+Math.min(combo,60)*.05;
const tapVal=()=>(2**S.tapLv+baseRate()*.04)*comboMul()*mul();
const cost=(i,q)=>Math.ceil(P[i].c*1.15**S.own[i]*(1.15**q-1)/.15);
const tapCost=()=>Math.ceil(30*6**S.tapLv);
const add=v=>{S.n+=v;S.total+=v};

/* 音（Web Audio、最初のタップで有効になる） */
// 全部の音を圧縮器に通して、重なっても音が割れにくくする
let AC=null,OUT=null,NB=null,bgm=null;
const ac=()=>{if(!S.snd)return null;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();OUT=AC.createDynamicsCompressor();OUT.connect(AC.destination)}if(AC.state==='suspended'){const p=AC.resume();if(p&&p.catch)p.catch(()=>{})}}catch(e){return null}return AC};
// 基本の音: t=開始時刻、f→f2 へ音程を動かせる、dest=つなぐ先（省略時は全体の出口）
const osc=(t,f,d,ty,v,f2,dest)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=ty||'square';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest||OUT);o.start(t);o.stop(t+d+.03)};
// 雑音（太鼓のシャカシャカ、スネア用）
const noise=(t,d,v,hz,ty,dest)=>{if(!NB){NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const c=NB.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1}
const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;f.type=ty||'highpass';f.frequency.value=hz;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(dest||OUT);s.start(t);s.stop(t+d+.02)};
const tone=(f,d,ty,v,t0)=>{const a=ac();if(a)osc(a.currentTime+(t0||0),f,d,ty,v||.05)};
const nf=s=>261.63*2**(s/12); // 真ん中のドからの半音数 → 周波数
const sTap=()=>{if(feverT>0)return sCoin();const f=392*2**(Math.min(combo,24)/12);tone(f,.07,'square',.045)};
const sBuy=()=>{tone(784,.06,'triangle',.09);tone(1175,.12,'triangle',.09,.06)};
const sNope=()=>tone(150,.12,'sawtooth',.05);

/* フィーバーの音。パチンコの大当たり、ガチャ、通知音をまぜて「脳に効く」感じをねらう */
// 連打: コインの「チャリン」。ドレミソラで1音ずつ上がり、連打が旋律になる。6回に1回くらい通知の「ピロン」
const PENTA=[0,2,4,7,9];
const sCoin=()=>{const a=ac();if(!a)return;const t=a.currentTime,k=(combo-1)%10,f=nf(PENTA[k%5]+12*Math.floor(k/5)+12);
osc(t,f,.06,'square',.05);osc(t+.05,f*4/3,.22,'square',.05);
if(Math.random()<1/6){osc(t+.02,1760,.09,'sine',.09);osc(t+.11,2349,.2,'sine',.09)}};
// 10コンボごと: スロットがそろったときの「ピロピロピロ」
const sSlot=()=>{const a=ac();if(!a)return;const t=a.currentTime;for(let i=0;i<12;i++)osc(t+i*.035,i%2?2093:1568,.05,'square',.035)};
// 突入: 駆け上がる音 → サイレン「ウィーンウィーン」＋コインが降る「ジャラジャラ」
const sFever=()=>{const a=ac();if(!a)return;const t=a.currentTime,t1=t+.38;
for(let i=0;i<9;i++)osc(t+i*.04,nf([0,4,7][i%3]+12*Math.floor(i/3)+12),.1,'square',.05);
const o=a.createOscillator(),g=a.createGain();o.type='sawtooth';o.frequency.setValueAtTime(600,t1);for(let i=1;i<=4;i++)o.frequency.linearRampToValueAtTime(i%2?1300:600,t1+i*.25);
g.gain.setValueAtTime(.035,t1);g.gain.setValueAtTime(.035,t1+.85);g.gain.exponentialRampToValueAtTime(.0001,t1+1.05);o.connect(g);g.connect(OUT);o.start(t1);o.stop(t1+1.1);
for(let i=0;i<22;i++)osc(t1+Math.random(),[1976,2637,3136][i%3],.05,'square',.03)};
// 終わり: 下がっていく「しゅーん」。物足りなさを残して、もう一回やりたくさせる
const sEnd=()=>{const a=ac();if(!a)return;const t=a.currentTime;osc(t,880,.7,'sawtooth',.05,90);osc(t+.05,660,.65,'square',.03,70)};
// フィーバー中の音楽: 1分に172拍。ド→ソ→ラ→ファの耳に残る進行。太鼓は4つ打ち、和音は16分音符で分散
// 先読み0.12秒ぶんだけ予約するので、止めたらすぐ止まる
const SIX=60/172/4,CH=[[0,4,7],[7,11,14],[9,12,16],[5,9,12]];
const startBgm=()=>{const a=ac();if(!a||bgm)return;const g=a.createGain();g.gain.value=.9;g.connect(OUT);bgm={g,next:a.currentTime+.38,s:0}};
const stopBgm=()=>{if(!bgm)return;const g=bgm.g;bgm=null;try{g.gain.setTargetAtTime(0,AC.currentTime,.03)}catch(e){}setTimeout(()=>{try{g.disconnect()}catch(e){}},500)};
const runBgm=()=>{if(!bgm)return;const now=AC.currentTime;if(bgm.next<now)bgm.next=now+.02; // 画面を離れて戻ったときに、たまった分を一気に鳴らさない
while(bgm.next<now+.12){const s=bgm.s,t=bgm.next,p=s%16,c=CH[Math.floor(s/16)%4],g=bgm.g;
if(p%4===0)osc(t,150,.14,'sine',.5,40,g);
if(p===4||p===12){noise(t,.12,.22,1500,'bandpass',g);osc(t,220,.08,'triangle',.12,140,g)}
noise(t,.035,p%4===2?.12:.04,8000,'highpass',g);
if(p%2===0)osc(t,nf(c[0]-24),SIX*1.7,'square',.05,0,g);
const arp=[c[0],c[1],c[2],c[0]+12,c[1]+12,c[2]+12,c[0]+12,c[2]];osc(t,nf(arp[p%8]),SIX*.9,'square',.03,0,g);
bgm.next+=SIX;bgm.s++}};

// iPhone では、指を置いた瞬間（pointerdown）は音を出す許可の合図にならない。
// 指を離した瞬間（pointerup・touchend・click）にも再生の準備を呼んで、効果音が確実に鳴るようにする
['pointerup','touchend','click'].forEach(ev=>document.addEventListener(ev,()=>{ac()},{passive:true}));
const sChord=()=>{[523,659,784].forEach(f=>tone(f,.45,'triangle',.06));tone(1047,.5,'triangle',.06,.18)};
const sGold=()=>[1568,2093,2637].forEach((f,i)=>tone(f,.16,'sine',.09,i*.07));
const buzz=()=>{try{navigator.vibrate&&navigator.vibrate(6)}catch(e){}};
const setSnd=()=>{sndI.innerHTML='<path d="M4 9h4l5-4v14l-5-4H4z" fill="#1d0710"/>'+(S.snd?'<path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>')};

/* ドパガキの絵（DOM と canvas で共用） */
const HAIR=['#1d0710','#6b2e12','#23306b','#1d0710','#8a0a26'],SHIRT=['#ffe14a','#3ff3ff','#ffffff','#7cf06a','#ff7ad1'];
const kidSVG=(h,s,w)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 76" width="${w}" height="${Math.round(w*76/60)}"><ellipse cx="30" cy="73" rx="17" ry="3" fill="#000" opacity=".25"/><path d="M12 74Q12 50 30 50Q48 50 48 74Z" fill="${s}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="30" cy="30" r="19" fill="#ffd3b3" stroke="${INK}" stroke-width="2.5"/><ellipse cx="30" cy="42" rx="13" ry="6" fill="${CY}" opacity=".45"/><path d="M11 28Q12 9 30 9Q49 9 49 28Q44 18 36 19Q30 14 22 20Q15 20 11 28Z" fill="${h}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><g fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"><path d="M18 30a5 5 0 0 1 10 0a4 4 0 0 1-8 0a3 3 0 0 1 6 0a2 2 0 0 1-4 0"/><path d="M32 30a5 5 0 0 1 10 0a4 4 0 0 1-8 0a3 3 0 0 1 6 0a2 2 0 0 1-4 0"/></g><circle cx="16" cy="37" r="3" fill="#ff7a9a" opacity=".8"/><circle cx="44" cy="37" r="3" fill="#ff7a9a" opacity=".8"/><path d="M24 40Q30 47 36 40Z" fill="#8a0a26" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><rect x="21" y="50" width="18" height="22" rx="3" fill="${INK}" stroke="${CY}" stroke-width="1.5"/><circle cx="20" cy="61" r="4" fill="#ffd3b3" stroke="${INK}" stroke-width="2"/><circle cx="40" cy="61" r="4" fill="#ffd3b3" stroke="${INK}" stroke-width="2"/></svg>`;
const KIMG=SHIRT.map((s,i)=>{const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(kidSVG(HAIR[i],s,120));return im});

/* 群衆の立ち位置: 前列（スマホより手前）、中列、後列 */
const SLOTS=[];
{let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const rows=[[10,-4,62,3,[2,7,0,9,4,5,1,8,3,6]],[10,24,50,1,[3,6,1,8,4,5,0,9,2,7]],[8,48,40,1,[1,6,3,4,0,7,2,5]]];
const per=rows.map(([m,b,sz,z,ord])=>ord.map(j=>({x:(j+.5)/m*100+(rnd()-.5)*5,b:b+rnd()*8,sz,z,d:rnd()*1.3})));
for(let k=0;k<10;k++)for(const r of per)if(r[k])SLOTS.push(r[k]);}
const crowdTarget=()=>Math.min(SLOTS.length,2+Math.floor(Math.log10(S.total+1)*3.2));
const renderCrowd=pop=>{const n=crowdTarget();if(n<crowdN){crowd.innerHTML='';crowdN=0}
for(let k=crowdN;k<n;k++){const s=SLOTS[k],el=document.createElement('div');el.className='kid';
el.style.cssText=`left:${s.x}%;bottom:calc(var(--k)*${s.b}px);width:calc(var(--k)*${s.sz}px);z-index:${s.z};animation-delay:-${s.d}s`;
el.innerHTML=kidSVG(HAIR[(k*3)%5],SHIRT[k%5],60);crowd.appendChild(el);
if(pop&&!RM)el.animate([{transform:'scale(0)'},{transform:'scale(1.2)'},{transform:'scale(1)'}],{duration:380,easing:'ease-out'})}
crowdN=n};

/* 背景の集中線とスマホの中の動画 */
{let h='';for(let i=0;i<10;i++){const a=i*Math.PI/5,b=a+Math.PI/10,f=v=>(v*150).toFixed(1);h+=`<path class="ray" d="M0 0L${f(Math.cos(a))} ${f(Math.sin(a))}L${f(Math.cos(b))} ${f(Math.sin(b))}Z"/>`}rays.innerHTML=h;
const C=[YEL,CY,PK,'#7cf06a'];let g='';for(let k=0;k<8;k++){const y=22+k*60,c=C[k%4];
g+=`<rect x="16" y="${y}" width="72" height="54" rx="7" fill="${c}"/><circle cx="33" cy="${y+22}" r="9" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M48 ${y+16}h30M48 ${y+27}h18" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M22 ${y+44}h46" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity=".35"/>`}feed.innerHTML=g}

/* 演出用の粒（canvas） */
const push=p=>{parts.push(p);if(parts.length>240)parts.splice(0,parts.length-240)};
const conf=(x,y,n,pw0)=>{const C=[YEL,CY,'#fff',PK,'#7cf06a'];for(let i=0;i<n;i++)push({k:'c',x,y,vx:rand(-1,1)*(pw0||260),vy:-rand(150,520),g:1000,life:rand(.9,1.5),rot:rand(0,6),vr:rand(-12,12),sz:rand(7,12),c:C[i%5]})};
const txt=(x,y,t,sz,c,vy,life)=>push({k:'t',x,y,vx:0,vy:vy==null?-90:vy,g:0,life:life||.8,rot:0,vr:0,sz,c,t});
const kidOut=()=>{if(!phR)return;const x=phR.left+phR.width/2,y=phR.top+phR.height*.32;push({k:'k',x,y,vx:rand(-1,1)*(120+phR.width),vy:-rand(260,430),g:900,life:1.6,rot:0,vr:rand(-7,7),sz:rand(30,46),img:KIMG[(Math.random()*5)|0]})};
const fit=()=>{dpr=Math.min(2,window.devicePixelRatio||1);cw=innerWidth;ch=innerHeight;cvs.width=Math.round(cw*dpr);cvs.height=Math.round(ch*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
phR=pw.getBoundingClientRect();stR=stage.getBoundingClientRect();stage.style.setProperty('--k',Math.max(.8,Math.min(1.5,stR.height/360)).toFixed(2))};
const draw=dt=>{if(!parts.length){if(drawn){ctx.clearRect(0,0,cw,ch);drawn=false}return}drawn=true;ctx.clearRect(0,0,cw,ch);
for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;if(p.life<=0||p.y>ch+80){parts.splice(i,1);continue}
p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;ctx.globalAlpha=Math.min(1,p.life/.35);
if(p.k==='t'){ctx.font=`${p.sz}px "Dela Gothic One",sans-serif`;ctx.lineWidth=p.sz/5;ctx.strokeStyle=INK;ctx.fillStyle=p.c;ctx.strokeText(p.t,p.x,p.y);ctx.fillText(p.t,p.x,p.y)}
else{ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);if(p.k==='k'){if(p.img.complete&&p.img.naturalWidth)ctx.drawImage(p.img,-p.sz/2,-p.sz*.63,p.sz,p.sz*1.27)}else{ctx.fillStyle=p.c;ctx.fillRect(-p.sz/2,-p.sz/4,p.sz,p.sz/2)}ctx.restore()}}
ctx.globalAlpha=1};

/* お知らせ */
const toast=(t,s)=>{tt.textContent=t;ts.textContent=s||'';toastEl.style.visibility='visible';
toastEl.animate([{opacity:0,transform:'translateY(-12px) scale(.8)'},{opacity:1,transform:'none'}],{duration:240,fill:'forwards',easing:'cubic-bezier(.2,1.6,.4,1)'});
clearTimeout(tTimer);tTimer=setTimeout(()=>{toastEl.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'}).onfinish=()=>{toastEl.style.visibility='hidden'}},2600)};

/* 連打 */
const startFever=()=>{feverT=8;gauge=1;app.classList.add('fever');sFever();startBgm();conf(stR.left+stR.width/2,stR.top+stR.height/2,40,420)};
const doTap=(x,y)=>{const now=performance.now();combo=now-lastTap<650?combo+1:1;lastTap=now;S.taps++;if(combo>S.maxC)S.maxC=combo;
const v=tapVal();add(v);
if(feverT<=0){gauge=Math.min(1,gauge+.034);if(gauge>=1)startFever()}
txt(x,y-10,'+'+fmt(v),feverT>0?34:26,'#fff');conf(x,y,feverT>0?8:4);kidOut();if(feverT>0)kidOut();
phone.animate([{transform:'scale(.92) rotate(-3deg)'},{transform:'scale(1.04) rotate(1deg)'},{transform:'none'}],{duration:160});
if(feverT>0&&!RM)stage.animate([{transform:'translate(3px,-2px)'},{transform:'translate(-3px,2px)'},{transform:'none'}],{duration:110});
sTap();buzz();
if(combo%10===0){const w=PRAISE[(Math.random()*PRAISE.length)|0];txt(stR.left+stR.width/2,stR.top+stR.height*.24,w,44,YEL,-40,1);if(feverT>0)sSlot()}
if(combo>=3){cv.textContent=combo+'コンボ';cm.textContent='1タップ ×'+comboMul().toFixed(2).replace(/0$/,'');comboEl.style.opacity=1;comboEl.animate([{scale:'1.35'},{scale:'1'}],{duration:160})}};
stage.addEventListener('pointerdown',e=>{if(e.target.closest('#gold'))return;e.preventDefault();ac();doTap(e.clientX,e.clientY)});
phone.addEventListener('click',e=>{if(e.detail===0&&phR)doTap(phR.left+phR.width/2,phR.top+phR.height/2)});

/* 金のスマホ */
const hideGold=()=>{gold.style.display='none';goldOn=false;goldAt=performance.now()+rand(35e3,80e3)};
const spawnGold=()=>{goldOn=true;gold.style.display='block';const W=stR.width,y=stR.height*.12;
goldAnim=gold.animate([{transform:`translate(-70px,${y}px) rotate(-12deg)`},{transform:`translate(${W*.3}px,${y+40}px) rotate(10deg)`},{transform:`translate(${W*.65}px,${y}px) rotate(-10deg)`},{transform:`translate(${W+70}px,${y+30}px) rotate(12deg)`}],{duration:9000});goldAnim.onfinish=hideGold};
gold.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();ac();const r=gold.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
if(goldAnim){goldAnim.onfinish=null;goldAnim.cancel()}hideGold();sGold();conf(x,y,36,380);
if(Math.random()<.5){buffT=20;toast('ガチャ大当たり!','20秒間 ぜんぶ×7')}else{const g=Math.max(77,baseRate()*90+tapVal()*15);add(g);txt(x,y,'+'+fmt(g),34,YEL);toast('ログボ大放出!','+'+fmt(g)+'人')}});

/* 設備 */
const vis=()=>{const out=[];let lock=false;P.forEach((p,i)=>{if(i===0||S.own[i]>0||S.total>=p.c*.4)out.push(i);else if(!lock){out.push(-1-i);lock=true}});return out};
const itemHTML=i=>i==='t'
?`<button class="it" data-i="t"><span class="ic"><svg viewBox="0 0 24 24">${TIC}</svg></span><span class="tx"><b>連打強化</b><small>1タップの量産が2倍になる</small></span><span class="pr"><em class="cost"></em><strong class="own dg"></strong></span></button>`
:`<button class="it" data-i="${i}"><span class="ic"><svg viewBox="0 0 24 24">${IC[i]}</svg></span><span class="tx"><b>${P[i].n}</b><small>${P[i].d}・<span style="white-space:nowrap">1つで毎秒+${fmt(P[i].r)}人</span></small></span><span class="pr"><em class="cost"></em><strong class="own dg"></strong></span></button>`;
const lockHTML=i=>`<div class="it lock" data-l="${i}"><span class="ic"><svg viewBox="0 0 24 24"><path d="M8 11V8a4 4 0 0 1 8 0v3M6 11h12v9H6z"/></svg></span><span class="tx"><b>？？？</b><small>あと<span class="need"></span>人で解放</small></span><span class="pr"></span></div>`;
const renderShop=()=>{const v=vis(),key=v.join(',')+'|'+S.q;
if(key!==listKey){listKey=key;list.innerHTML=itemHTML('t')+v.map(i=>i<0?lockHTML(-1-i):itemHTML(i)).join('')}
for(const el of list.children){const i=el.dataset.i;
if(i===undefined){const l=+el.dataset.l;el.querySelector('.need').textContent=fmt(Math.max(0,Math.ceil(P[l].c*.4-S.total)));continue}
const c=i==='t'?tapCost():cost(+i,S.q);el.classList.toggle('ok',S.n>=c);el.querySelector('.cost').textContent=fmt(c)+'人';el.querySelector('.own').textContent=i==='t'?'Lv.'+(S.tapLv+1):S.own[+i]}};
list.addEventListener('click',e=>{const el=e.target.closest('.it[data-i]');if(!el)return;ac();const i=el.dataset.i,c=i==='t'?tapCost():cost(+i,S.q);
if(S.n<c){sNope();el.animate([{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'none'}],{duration:180});return}
S.n-=c;if(i==='t')S.tapLv++;else S.own[+i]+=S.q;
sBuy();buzz();const r=el.getBoundingClientRect();conf(r.left+28,r.top+r.height/2,14,300);
phone.animate([{transform:'rotate(-8deg)'},{transform:'rotate(8deg)'},{transform:'none'}],{duration:260});ui()});
const setQ=()=>{for(const b of document.querySelectorAll('.qty button'))b.classList.toggle('on',+b.dataset.q===S.q)};
for(const b of document.querySelectorAll('.qty button'))b.addEventListener('click',()=>{S.q=+b.dataset.q;setQ();renderShop()});

/* 記録と設定 */
const openMenu=()=>{const row=(a,b)=>`<dt>${a}</dt><dd>${b}</dd>`;
stats.innerHTML=row('量産した総数',fmt(S.total)+'人')+row('タップした回数',fmt(S.taps)+'回')+row('最大コンボ',S.maxC)+row('遊んだ時間',Math.floor(S.play/60)+'分')+row('設備の合計',S.own.reduce((a,b)=>a+b,0)+'こ')+row('連打強化','Lv.'+(S.tapLv+1));
armed=0;resetB.textContent='はじめから';codeEl.value=makeCode();larmed=0;loadB.textContent='読み込む';menu.hidden=false};
$('#mbtn').addEventListener('click',openMenu);
/* 引き継ぎコード: 記録をそのまま文字にしたもの（DPG1-確認用4文字-本体）。
   サーバーを使わず、利用者が自分で控える。確認用の4文字で、写し間違いや途中で切れたコードをはじく */
const codeEl=$('#code'),loadB=$('#load'),xmsg=$('#xmsg');let larmed=0;
const sum=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return(h%1679616).toString(36).padStart(4,'0')};
const makeCode=()=>{const b=btoa(JSON.stringify(Object.assign({},S,{last:Date.now()})));return'DPG1-'+sum(b)+'-'+b};
const readCode=t=>{const m=String(t).replace(/\s+/g,'').match(/^DPG1-([0-9a-z]{4})-([A-Za-z0-9+/=]+)$/);if(!m||sum(m[2])!==m[1])return null;
try{const d=JSON.parse(atob(m[2]));if(!d||!Array.isArray(d.own)||!d.own.every(Number.isFinite)||!Number.isFinite(d.n)||!Number.isFinite(d.total))return null;return d}catch(e){return null}};
$('#copy').addEventListener('click',()=>{codeEl.value=makeCode();const ok=()=>{xmsg.textContent='コピーしました。メモなどに貼って控えてください'},ng=()=>{codeEl.focus();codeEl.select();xmsg.textContent='自動でコピーできませんでした。上の欄を選んでコピーしてください'};
try{navigator.clipboard.writeText(codeEl.value).then(ok,ng)}catch(e){ng()}});
loadB.addEventListener('click',()=>{const d=readCode(codeEl.value);if(!d){xmsg.textContent='コードが正しくありません。途中で切れていないか確かめてください';return}
// 今の記録を上書きするので、もう一度押してもらう
if(!larmed){larmed=setTimeout(()=>{larmed=0;loadB.textContent='読み込む'},4000);loadB.textContent='もう一度押す';xmsg.textContent='コードの記録は量産した総数 '+fmt(d.total)+'人です。今の記録は消えます。よければもう一度押してください';return}
clearTimeout(larmed);larmed=0;S=Object.assign(fresh(),d);while(S.own.length<P.length)S.own.push(0);S.last=Date.now();
combo=0;gauge=0;feverT=0;buffT=0;app.classList.remove('fever');stopBgm();listKey='';crowd.innerHTML='';crowdN=0;renderCrowd(false);setSnd();setQ();save();menu.hidden=true;ui();toast('続きから','量産した総数 '+fmt(S.total)+'人')});$('#close').addEventListener('click',()=>{menu.hidden=true});
menu.addEventListener('click',e=>{if(e.target===menu)menu.hidden=true});
resetB.addEventListener('click',()=>{if(!armed){armed=setTimeout(()=>{armed=0;resetB.textContent='はじめから'},3000);resetB.textContent='本当に消す？もう一度押す';return}
clearTimeout(armed);armed=0;const snd=S.snd;S=fresh();S.snd=snd;combo=0;gauge=0;feverT=0;buffT=0;app.classList.remove('fever');stopBgm();listKey='';renderCrowd(false);setQ();save();menu.hidden=true;ui();toast('はじめから','また量産しよう')});
$('#snd').addEventListener('click',()=>{S.snd=!S.snd;setSnd();if(S.snd){sBuy();if(feverT>0)startBgm()}else stopBgm();save()});

/* 毎フレームの処理 */
const offline=()=>{const el=(Date.now()-S.last)/1000;S.last=Date.now();if(el<20)return;const g=baseRate()*Math.min(el,7200)*.5;
if(g>=1){add(g);setTimeout(()=>toast('おかえり!','留守のあいだに '+fmt(g)+'人 量産'),500)}};
function ui(){nv.textContent=fmt(S.n);const m=mul();rateEl.textContent='毎秒 '+fmt(rate())+'人 量産中'+(m>1?'（×'+m+'）':'');
gf.style.width=(gauge*100).toFixed(1)+'%';fs.textContent=Math.ceil(feverT);renderShop();
let hit=0;while(S.ms<MS.length&&S.total>=MS[S.ms]){hit=S.ms;S.ms++}
if(hit){toast(fmt(MS[hit])+'人 突破!!',MSUB[hit]);sChord();for(let k=0;k<40;k++)conf(rand(0,cw),-10,1,200)}
else if(S.play>=S.nb){toast('遊んで'+Math.round(S.nb/60)+'分','目と指を休めよう。本物のドパガキになる前に');S.nb+=600}
renderCrowd(true)}
function step(dt,t){if(feverT>0){feverT-=dt;gauge=Math.max(0,feverT/8);if(feverT<=0){feverT=0;gauge=0;app.classList.remove('fever');stopBgm();sEnd()}}else gauge=Math.max(0,gauge-dt*.07);
runBgm();
if(buffT>0)buffT=Math.max(0,buffT-dt);
if(combo&&t-lastTap>650){combo=0;comboEl.style.opacity=0}
const r=rate();add(r*dt);
if(r>0){spawnAcc+=dt*Math.min(3,.4+Math.log10(r+1)*.6);while(spawnAcc>=1){spawnAcc--;kidOut()}}
S.play+=dt;if(!goldOn&&t>goldAt&&stR)spawnGold()}
function loop(t){const dt=Math.min(.1,Math.max(0,(t-last)/1000));last=t;step(dt,t);draw(dt);
uiT+=dt;if(uiT>=.1){uiT=0;ui()}saveT+=dt;if(saveT>=5){saveT=0;save()}requestAnimationFrame(loop)}

document.addEventListener('visibilitychange',()=>{if(document.hidden)save();else{offline();last=performance.now()}});
addEventListener('pagehide',save);
addEventListener('resize',fit);
const ro=new ResizeObserver(fit);ro.observe(stage);
document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('dblclick',e=>e.preventDefault());

/* 起動: 保存した記録を読み、最初の金のスマホは25秒後に出す */
S=load();while(S.own.length<P.length)S.own.push(0);
fit();setSnd();setQ();renderCrowd(false);offline();ui();goldAt=performance.now()+25000;last=performance.now();requestAnimationFrame(loop);

/* 電波がなくても遊べるように、sw.js にファイルを端末へ残してもらう。
   file:// で開いたときや対応していないブラウザでは何もしない */
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('../sw.js').catch(()=>{});
}
