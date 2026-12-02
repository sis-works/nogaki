/* エンドルフィン版「ランナーズハイ」
   ねらい: 苦しさを越えると楽になる。舞台の左半分と右半分を交互に押して走る（同じ側を続けて押すとつまずく）。
   止まらずに50歩走ると「壁」を越えて「ランナーズハイ」になり、止まるまで1歩×6、毎秒の量も×3。
   壁の手前では画面のふちが赤くなり、息が荒くなる。1.4秒止まると、その回の走りはおしまい。
   数えるのは人数ではなく、走った距離（m）。 */
{
const WALL=50,STOP=1.4;
let G,runner,fl,fr,pain,far,mid,track;
let steps=0,lastSide=null,lastStep=-9,high=false,v=0,scroll=0,painV=0,face='',sparkT=0;

// 走った距離の書き方: 1000m 未満は m、それ以上は km（大きくなると 万km など）
const fmtM=n=>n<1000?[n<10&&n%1?n.toFixed(1):Math.floor(n).toLocaleString('ja-JP'),'m']:[Kit.fmt(n/1000),'km'];

const hills=encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 120" preserveAspectRatio="none"><path d="M0 120V70Q80 20 160 60T320 50T480 40T600 70V120Z" fill="#9fd58a" stroke="#1d0710" stroke-width="3"/></svg>');
const trees=encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 100"><g stroke="#1d0710" stroke-width="3"><rect x="46" y="60" width="10" height="40" fill="#8a5a2b"/><circle cx="51" cy="48" r="26" fill="#4fae5a"/><rect x="196" y="66" width="8" height="34" fill="#8a5a2b"/><circle cx="200" cy="58" r="18" fill="#6cc070"/></g></svg>');
const scene=`<div id="sky"></div><div id="far" style="background-image:url('data:image/svg+xml,${hills}')"></div><div id="mid" style="background-image:url('data:image/svg+xml,${trees}')"></div><div id="track"></div>
<div id="runner" class="sl"></div><div id="pain"></div>
<div id="feet" aria-hidden="true"><span id="fL" class="next dg">ひだり</span><span id="fR" class="next dg">みぎ</span></div>`;

const items=[
{n:'ランニング仲間',d:'ひとりじゃない',c:15,r:.1,ch:'仲'},
{n:'いい靴',d:'かかとが厚い',c:100,r:1,ch:'靴'},
{n:'給水所',d:'紙コップは握りつぶす',c:1100,r:8,ch:'水'},
{n:'応援うちわ',d:'名前が書いてある',c:12000,r:47,ch:'援'},
{n:'坂道トレーニング',d:'下りの方がつらい',c:130000,r:260,ch:'坂'},
{n:'高地合宿',d:'空気がうすい',c:1.4e6,r:1400,ch:'山'},
{n:'フルマラソン',d:'42.195km',c:2e7,r:7800,ch:'完'},
{n:'地球一周',d:'いつか元の場所に戻る',c:3.3e8,r:44000,ch:'地'}];

/* 音: 足音、壁の手前は荒い息、ハイの間は1歩ごとに明るい音が上がっていく */
const sStep=()=>{const a=G.ac();if(!a)return;const t=a.currentTime;G.osc(t,150,.08,'sine',.18,70);G.noise(t,.04,.05,2500,'highpass');
if(high){const k=steps%10;G.osc(t,Kit.nf([0,2,4,7,9][k%5]+12*Math.floor(k/5)+12),.35,'triangle',.06)}
else if(painV>.3&&steps%2===0)G.noise(t+.05,.22,.05+painV*.1,800,'lowpass')};
const sStumble=()=>{const a=G.ac();if(a)G.osc(a.currentTime,180,.25,'sawtooth',.06,90)};
const sHigh=()=>{const a=G.ac();if(!a)return;const t=a.currentTime;[0,4,7,12,16].forEach((s,i)=>G.osc(t+i*.05,Kit.nf(s+12),1.6,'triangle',.06,0,null,.02));[0,7,12].forEach(s=>G.osc(t,Kit.nf(s-12),2.5,'sine',.06,0,null,.2))};
const sEnd=()=>{const a=G.ac();if(!a)return;const t=a.currentTime;[12,7,4,0].forEach((s,i)=>G.osc(t+i*.12,Kit.nf(s+12),.5,'triangle',.04))};

// 顔は「ふつう・走りはじめ・つらい・ハイ」の4つ。変わったときだけ描き直す
function setFace(){const f=high?'high':steps===0?'idle':painV>.5?'hard':'run';if(f===face)return;face=f;
const o={idle:{eyes:'open',mouth:'smile'},run:{eyes:'open',mouth:'o',sweat:true},hard:{eyes:'squeeze',mouth:'o',sweat:true},high:{eyes:'calm',mouth:'grin'}}[f];
runner.innerHTML=Kit.kid(Object.assign({legs:true,s:'#7cd36b',h:'#1d0710'},o))}
function foot(side){const t=performance.now()/1000;
if(side===lastSide&&t-lastStep<STOP){G.fx.txt(G.stR.left+G.stR.width*(side==='L'?.25:.75),G.stR.bottom-90,'つまずいた',20,'#fff');sStumble();v*=.5;
if(!G.RM)runner.animate([{transform:'rotate(-10deg)'},{transform:'rotate(6deg)'},{transform:'none'}],{duration:260});return}
lastSide=side;steps++;lastStep=t;v=Math.min(700,v+120);
const d=(1+G.baseRate()*.5)*(high?6:1);G.add(d);
runner.classList.toggle('sl',side==='L');runner.classList.toggle('sr',side==='R');
if(!G.RM)runner.animate([{transform:'translateY(-7px)'},{transform:'none'}],{duration:150});
fl.classList.toggle('next',side==='R');fr.classList.toggle('next',side==='L');
const r=runner.getBoundingClientRect();G.fx.txt(r.left+r.width/2,r.top-8,'+'+fmtM(d).join(''),high?24:18,high?'#fff36b':'#fff',-70,.6);
sStep();if(!high&&steps>=WALL)startHigh()}
function startHigh(){high=true;G.app.classList.add('high');G.toast('ランナーズハイ','壁を越えた。止まるまで 1歩×6');sHigh();const r=G.stR;G.fx.conf(r.left+r.width/2,r.top+r.height/2,40,380)}
function endRun(){if(high){G.toast('ハイがおわった','今回 '+steps+'歩');sEnd()}else if(steps>=10)G.fx.txt(G.stR.left+G.stR.width/2,G.stR.top+G.stR.height*.35,'ひと休み（'+steps+'歩）',20,'#fff');
steps=0;high=false;lastSide=null;G.app.classList.remove('high');fl.classList.add('next');fr.classList.add('next')}

G=Kit.make({
key:'endorphin-v1',code:'END',title:'ランナーズハイ',unit:'m',gauge:'エンドルフィン',shopTitle:'走る仲間と道具',rateWord:'仲間が走行中',totalLabel:'走った距離の合計',
items,start:{n:20,total:20,own0:1},stage:scene,fmtNum:fmtM,colors:['#fff36b','#ffb3e6','#b8f0ff','#c8ffb0','#fff'],
milestones:[100,1000,1e4,42195,1e5,1e6,4.0075e7,3.844e8,1.496e11],
msub:['校庭を何周かした','となり町に着いた','10キロ走った','フルマラソン完走','100キロ走った','1000キロ走った','地球を1周した（赤道で約4万キロ）','月に着いた（約38万キロ）','太陽に着いた（約1億5千万キロ）'],
breakMsg:'本物の足で、少し歩いてみよう',
menuNote:'冗談のゲームです。舞台の左右を交互に押して走ります。キーボードなら ← と →、または F と J。',
mul:()=>high?3:1,
init:g=>{G=g;runner=document.getElementById('runner');fl=document.getElementById('fL');fr=document.getElementById('fR');pain=document.getElementById('pain');far=document.getElementById('far');mid=document.getElementById('mid');track=document.getElementById('track');setFace()},
onDown:e=>{const r=G.stR;foot(e.clientX<r.left+r.width/2?'L':'R')},
onKey:(e,down)=>{if(!down||e.repeat)return;if(e.code==='ArrowLeft'||e.code==='KeyF'){e.preventDefault();foot('L')}else if(e.code==='ArrowRight'||e.code==='KeyJ'){e.preventDefault();foot('R')}},
step:(dt,t)=>{v*=Math.exp(-dt*1.6);scroll+=v*dt;
// 遠くはゆっくり、近くは速く流して、走っている感じを出す
far.style.backgroundPositionX=(-scroll*.15).toFixed(1)+'px';mid.style.backgroundPositionX=(-scroll*.45).toFixed(1)+'px';track.style.backgroundPosition=(-scroll).toFixed(1)+'px 0,0 0';
if(steps>0&&t-lastStep>STOP)endRun();
const target=high?0:Math.min(1,steps/WALL);painV+=(target-painV)*Math.min(1,dt*4);pain.style.opacity=(painV*painV*.9).toFixed(3);
G.gauge=high?1:Math.min(1,steps/WALL);setFace();
if(high){sparkT-=dt;if(sparkT<=0){sparkT=.3;const r=G.stR;G.fx.conf(r.left+G.rand(0,r.width),r.top+10,2,120)}}},
onReset:()=>{steps=0;high=false;lastSide=null;G.app.classList.remove('high')}
});
}
