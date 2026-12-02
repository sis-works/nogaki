/* アドレナリン版「ギリギリ工場」
   ねらい: 危ない目にあうほど増える。落ちてくる通知・宿題・締め切りを、指を左右に動かしてよける。
   ぶつからずに、すれすれでよけると「ギリギリ!」で大きく増える。走っている時間が長いほど「危なさ」が上がり、毎秒の量も×危なさになる。
   ギリギリを重ねるとゲージがたまり、「ゾーン」（8秒間 落ちる物がゆっくり・ぜんぶ×7）になる。
   ぶつかると「アウト」。危なさとコンボが1に戻り、押すとまた始まる（増えた分は減らない）。 */
{
const ZONE=8;
const INK=Kit.INK;
let G,cv,cx,hint,W=300,H=300,sc=1,dpr=1;
let state='idle',kx=150,tx=150,keyDir=0,objs=[],spawnAcc=0,danger=1,alive=0,grace=0,combo=0,zone=0,outT=0,hb=0,dragging=false;
const imgN=Kit.kidImg({eyes:'wide',mouth:'wavy',sweat:true,s:'#ffcf1a'}),imgOut=Kit.kidImg({eyes:'spiral',mouth:'o',s:'#ffcf1a'}),imgZ=Kit.kidImg({eyes:'star',mouth:'grin',sweat:true,s:'#ffcf1a'});

const scene=`<div id="lamps" aria-hidden="true"><i></i><i></i></div><canvas id="arena" aria-hidden="true"></canvas><div id="flash"></div>
<div id="hint"><b class="dg">押して スタート</b><small>指を左右に動かして、落ちてくるものを<br>ギリギリでよける</small></div>`;

const items=[
{n:'遅刻ギリギリ',d:'チャイムと同時に着席',c:15,r:.1,ch:'遅'},
{n:'締め切り前夜',d:'まだ何も書いていない',c:100,r:1,ch:'締'},
{n:'ジェットコースター',d:'いちばん前の席',c:1100,r:8,ch:'急'},
{n:'お化け屋敷',d:'出口が見つからない',c:12000,r:47,ch:'化'},
{n:'バンジージャンプ',d:'足のひもを3回確かめる',c:130000,r:260,ch:'跳'},
{n:'綱渡り',d:'下は見ない',c:1.4e6,r:1400,ch:'綱'},
{n:'スカイダイビング',d:'ひもはどれだっけ',c:2e7,r:7800,ch:'空'},
{n:'隕石よけ',d:'毎日が最後の日',c:3.3e8,r:44000,ch:'隕'}];

/* 落ちてくる物の絵（canvas に描く） */
const rr=(c,x,y,w,h,r,f)=>{c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fillStyle=f;c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke()};
const OBJ=[
(c,s)=>{rr(c,-s/2,-s/2,s,s,s*.24,'#ff2b4f');c.fillStyle='#fff';c.font=`${Math.round(s*.72)}px "Dela Gothic One",sans-serif`;c.fillText('!',0,s*.05)},
(c,s)=>{rr(c,-s*.4,-s/2,s*.8,s,4,'#fff');c.strokeStyle='#8a9aa6';c.lineWidth=2.5;c.beginPath();for(let i=0;i<3;i++){c.moveTo(-s*.24,-s*.24+i*s*.22);c.lineTo(s*.24,-s*.24+i*s*.22)}c.stroke()},
(c,s)=>{c.beginPath();c.arc(0,0,s/2,0,7);c.fillStyle='#fff';c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke();c.beginPath();c.moveTo(0,0);c.lineTo(0,-s*.32);c.moveTo(0,0);c.lineTo(s*.24,0);c.lineCap='round';c.stroke()}];

/* 音: 走っている間は心臓の音（危ないほど速い）。ギリギリは「シュッ」、ぶつかると「ドン」 */
const sBeat=()=>{const a=G.ac();if(!a)return;const t=a.currentTime,v=zone>0?.5:.3;G.osc(t,72,.12,'sine',v,40);G.osc(t+.13,66,.1,'sine',v*.7,38)};
const sNear=()=>{const a=G.ac();if(!a)return;const t=a.currentTime;G.noise(t,.18,.25,1800,'bandpass');G.osc(t,Kit.nf(12+Math.min(combo,12)),.12,'square',.05)};
const sHit=()=>{const a=G.ac();if(!a)return;const t=a.currentTime;G.osc(t,110,.5,'sine',.5,30);G.noise(t,.35,.3,600,'lowpass')};
const sStart=()=>{const a=G.ac();if(!a)return;const t=a.currentTime;[0,3,6,9].forEach((s,i)=>G.osc(t+i*.07,Kit.nf(s+12),.1,'square',.05))};
const sZone=()=>{const a=G.ac();if(!a)return;const t=a.currentTime;G.osc(t,55,ZONE,'sawtooth',.06,0,null,.4);G.osc(t,82,ZONE,'sine',.08,0,null,.4);G.noise(t,1.2,.2,300,'lowpass')};

const fitArena=()=>{if(!cv)return;dpr=Math.min(2,window.devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
cx.setTransform(dpr,0,0,dpr,0,0);cx.textAlign='center';cx.textBaseline='middle';sc=Math.max(.8,Math.min(1.4,H/380));kx=Math.min(Math.max(kx,20),W-20);tx=kx};
const kidW=()=>64*sc;
const kidHeadY=()=>H-kidW()*1.27-8+kidW()*.5;

function start(){state='run';alive=0;danger=1;grace=1;objs=[];spawnAcc=0;combo=0;G.app.classList.add('running');sStart()}
function spawn(){const s=G.rand(30,42)*sc,x=Math.random()<.45?Math.min(W-s,Math.max(s,kx+G.rand(-70,70)*sc)):G.rand(s,W-s);
objs.push({x,y:-s,py:-s,s,r:s*.42,vy:(150+70*danger)*sc*G.rand(.85,1.15),vx:G.rand(-20,20)*sc,rot:0,vr:G.rand(-2,2),t:(Math.random()*3)|0})}
function near(o){combo++;const v=(5+G.baseRate()*4)*(1+combo*.25)*danger*(zone>0?7:1);G.add(v);const r=G.stR;
G.fx.txt(r.left+o.x,r.top+o.y-24,'ギリギリ! +'+G.fmt(v),combo>4?26:22,'#ffcf1a');sNear();
if(zone<=0){G.gauge=Math.min(1,G.gauge+.1);if(G.gauge>=1)startZone()}
if(!G.RM)G.stage.animate([{transform:'translate(3px,-2px)'},{transform:'translate(-2px,2px)'},{transform:'none'}],{duration:110})}
function hit(){state='out';outT=1.3;combo=0;danger=1;alive=0;for(const o of objs)o.hit=true;sHit();const r=G.stR;
G.fx.txt(r.left+kx,r.top+kidHeadY()-50,'アウト!',36,'#ff2b4f',-40,1);document.getElementById('flash').animate([{opacity:.7},{opacity:0}],{duration:400});
if(!G.RM)G.stage.animate([{transform:'translate(8px,-4px)'},{transform:'translate(-8px,4px)'},{transform:'translate(4px,0)'},{transform:'none'}],{duration:260})}
function startZone(){zone=ZONE;G.gauge=1;G.app.classList.add('zone');G.toast('ゾーン突入',ZONE+'秒間 ゆっくり見える・ぜんぶ×7');sZone()}

function render(){cx.clearRect(0,0,W,H);
for(const o of objs){cx.save();cx.translate(o.x,o.y);cx.rotate(o.rot);cx.globalAlpha=o.hit?.45:1;OBJ[o.t](cx,o.s);cx.restore()}
cx.globalAlpha=1;const w=kidW(),im=state==='out'?imgOut:zone>0?imgZ:imgN;
if(!(state==='out'&&Math.floor(outT*10)%2)&&im.complete&&im.naturalWidth)cx.drawImage(im,kx-w/2,H-w*1.27-8,w,w*1.27)}

G=Kit.make({
key:'adrenaline-v1',code:'ADR',title:'ギリギリ工場',unit:'人',gauge:'アドレナリン',shopTitle:'危ない体験',totalLabel:'ドキドキした人の合計',
items,start:{n:20,total:20,own0:1},stage:scene,colors:['#ffcf1a','#ff2b4f','#fff','#1d0710'],
milestones:[10,100,1e3,1e4,1e5,1e6,1e7,1e8,1e9,1e10,1e12],
msub:['心臓がドキッとした','クラス全員が手に汗','町の時計が全部5分進んだ','公園の遊具が全部高くなった','県の信号が全部点滅','国じゅうで締め切りが前倒し','新聞が「ギリギリ」特集','世界の心拍数が上がった','地球がちょっと傾いた','宇宙でも締め切りがある','もう落ち着ける場所がない'],
breakMsg:'深呼吸して、心臓を休めよう',
menuNote:'冗談のゲームです。舞台を押すと始まり、指を左右に動かしてよけます。ぶつかっても増えた分は減りません。',
mul:()=>(state==='run'?danger:1)*(zone>0?7:1),
rateText:()=>'毎秒 '+G.fmt(G.rate())+'人・危なさ ×'+(state==='run'?danger:1).toFixed(1)+(zone>0?'・ゾーン×7':''),
init:g=>{G=g;cv=document.getElementById('arena');cx=cv.getContext('2d');hint=document.getElementById('hint')},
onResize:fitArena,
onDown:e=>{const r=G.stR;tx=e.clientX-r.left;dragging=true;if(state==='idle')start()},
onMove:e=>{if(dragging||e.pointerType==='mouse'){tx=e.clientX-G.stR.left}},
onUp:()=>{dragging=false},
onKey:(e,down)=>{if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();keyDir=down?(e.code==='ArrowLeft'?-1:1):0;if(down&&state==='idle')start()}},
step:dt=>{
if(keyDir){tx=Math.min(W-20,Math.max(20,tx+keyDir*520*sc*dt))}
kx+=(Math.min(W-20,Math.max(20,tx))-kx)*Math.min(1,dt*16);
if(state==='run'){alive+=dt;grace-=dt;danger=Math.min(4,1+alive*.03);spawnAcc+=dt;const iv=Math.max(.28,.95/danger);while(spawnAcc>=iv){spawnAcc-=iv;spawn()}
hb-=dt;if(hb<=0){hb=Math.max(.32,.9/danger)*(zone>0?1.6:1);sBeat()}}
else if(state==='out'){outT-=dt;if(outT<=0){state='idle';G.app.classList.remove('running');hint.querySelector('b').textContent='押して もう一回'}}
const slow=zone>0?.35:1,w=kidW(),hy=kidHeadY(),kr=w*.3;
for(let i=objs.length-1;i>=0;i--){const o=objs[i];o.py=o.y;o.y+=o.vy*dt*slow;o.x+=o.vx*dt*slow;o.rot+=o.vr*dt*slow;
if(state==='run'&&!o.hit){if(grace<=0&&Math.hypot(o.x-kx,o.y-hy)<o.r+kr){hit();break}
// すれすれ判定: 子どもの頭の高さを通りすぎた瞬間に、横のすき間が小さければギリギリ
if(!o.nm&&o.py<hy&&o.y>=hy&&Math.abs(o.x-kx)<o.r+kr+30*sc){o.nm=true;near(o)}}
if(o.y>H+60)objs.splice(i,1)}
if(zone>0){zone-=dt;G.gauge=Math.max(0,zone/ZONE);if(zone<=0){zone=0;G.gauge=0;G.app.classList.remove('zone')}}
render()},
onReset:()=>{state='idle';objs=[];zone=0;combo=0;danger=1;G.app.classList.remove('zone','running')},
onHide:()=>{dragging=false;keyDir=0}
});
}
