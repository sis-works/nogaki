/* メラトニン版「おやすみ工場」
   ねらい: やめどきのあるゲーム。夜の部屋で、スマホを見ている子どもたちを寝かしつける。
   - 光っているスマホを押すと、しまう。スマホを見ている子は目がさえたまま
   - スマホをしまった子は、静かにしているとだんだん眠くなって寝る（2.5秒さわらないと、さらに早い）
   - 押すたびに物音がして、起きている子の目が少しさえる。1.2秒に5回以上押すと「うるさい」で、寝た子が1人起きる
   - ときどき、しまったスマホをまた見はじめる子がいる
   全員が寝たらその夜はおしまい。ほし（★）がもらえて、次の夜は8時間後。
   だれも起こさずに寝かせると、ほしは2倍。ほしで「ねむりの道具」を買う。毎秒増える仕組みはない。 */
{
const LOCK=8*3600*1000; // 次の夜までの時間（8時間）
const MEL=[7,4,0,4,7,9,7,-1,4,2,0,2,4,-1,-1,-1,7,4,0,4,7,12,9,7,4,2,2,4,0,-1,-1,-1]; // 子守歌（自作の短い旋律）
const HAIR=['#1d0710','#6b2e12','#2b3d6b','#1d0710','#8a5a12','#3a1424'],SHIRT=['#ffd66b','#ffffff','#9fe0ff','#bff0a0','#ffc2d6'],BLANKET=['#7f8fe0','#e08fb3','#8fc9a8','#e0b27f','#a88fe0'];
let G,beds,dark,lock,lockT,kids=[],K=0,active=false,perfect=true,lastTouch=0,taps=[],musicNext=0,mi=0,tickT=0;

const stars=Array.from({length:14},(_,i)=>`<i style="left:${(i*37)%92+4}%;top:${(i*53)%70+8}%;animation-delay:-${(i*.37)%2}s"></i>`).join('');
const scene=`<div id="room" aria-hidden="true"><div id="win"><span id="moon"></span>${stars}</div><div id="floor"></div></div>
<div id="beds"></div><div id="dark"></div>
<div id="lock" hidden><span id="bigmoon"></span><b class="dg">みんな ねむっています</b><span id="lockT"></span><small>このあいだは、あなたも休みましょう</small></div>`;

const items=[
{n:'ホットミルク',d:'ねむくなるのが早くなる',c:3,ch:'乳'},
{n:'遮光カーテン',d:'物音で目がさえにくくなる',c:5,ch:'幕'},
{n:'スマホ置き場',d:'またスマホを見はじめにくくなる',c:8,ch:'箱'},
{n:'子守歌',d:'静かにしているときの効きがよくなる',c:12,ch:'歌'},
{n:'ふかふか布団',d:'寝かせる子が1人ふえる（次の夜から・ほしも増える）',c:10,ch:'布'},
{n:'早めのお風呂',d:'はじめから少しねむい',c:15,ch:'湯'}];
const own=i=>G.S.own[i];

/* 音: 子守歌はゆっくり、寝た子が増えるほど遅く小さくなる。スマホの通知音だけがうるさい */
const sPing=()=>{const a=G.ac();if(!a)return;const t=a.currentTime;G.osc(t,1760,.06,'square',.035);G.osc(t+.08,2349,.08,'square',.035)};
const sClick=()=>{const a=G.ac();if(a)G.osc(a.currentTime,520,.07,'triangle',.08,260)};
const sSleep=()=>{const a=G.ac();if(!a)return;const t=a.currentTime;G.osc(t,660,1.4,'sine',.05,0,null,.05);G.osc(t+.1,990,1.2,'sine',.03,0,null,.05)};
const sLoud=()=>{const a=G.ac();if(a)G.osc(a.currentTime,220,.35,'sawtooth',.06,120)};
const sDone=()=>{const a=G.ac();if(!a)return;const t=a.currentTime;[12,7,4,0,-5].forEach((s,i)=>G.osc(t+i*.35,Kit.nf(s+12),1.6,'sine',.05,0,null,.05))};

function layout(){const front=Math.floor(K/2),back=K-front;let h='';
kids.forEach((k,i)=>{const row=i<back?0:1,j=row?i-back:i,n=row?front:back,x=(j+.5)/n*100+(row?4:-4);
h+=`<button class="bed" data-k="${i}" style="left:${x.toFixed(1)}%;bottom:${row?7:34}%;z-index:${row?3:2}" aria-label="${i+1}人目の子"></button>`});
beds.innerHTML=h;kids.forEach(k=>k.key='');drawKids()}
// 子どもの絵は、目・口・スマホのどれかが変わったときだけ描き直す
function drawKids(){const els=beds.children;kids.forEach((k,i)=>{const eyes=k.asleep?'sleep':k.alert>.55?'open':'tired',mouth=k.asleep?'sleep':k.phone?'grin':'flat',key=eyes+mouth+k.phone;
if(key===k.key||!els[i])return;k.key=key;els[i].classList.toggle('on',k.phone);els[i].classList.toggle('zz',k.asleep);
els[i].innerHTML=Kit.kid({h:HAIR[i%6],s:SHIRT[i%5],eyes,mouth,glow:k.phone,hold:k.phone?'phone':undefined,blanket:BLANKET[i%5]})})}
const bedPt=i=>{const el=beds.children[i];if(!el)return{x:0,y:0};const r=el.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height*.2}};

function startNight(){K=Math.min(10,5+own(4));kids=[];for(let i=0;i<K;i++)kids.push({alert:G.rand(.75,1)*.9**own(5),phone:true,asleep:false,ping:G.rand(2,6),z:G.rand(0,2),key:''});
perfect=true;active=true;taps=[];lock.hidden=true;dark.style.opacity='.1';mi=0;musicNext=0;layout()}
function showLock(){active=false;K=Math.min(10,5+own(4));kids=Array.from({length:K},()=>({alert:0,phone:false,asleep:true,z:G.rand(0,2),key:''}));layout();lock.hidden=false;dark.style.opacity='.65';G.gauge=1;updLock()}
function updLock(){const left=Math.max(0,LOCK-(Date.now()-G.S.lastDone)),s=Math.ceil(left/1000);
lockT.textContent='次の夜まで '+Math.floor(s/3600)+':'+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(s%60).padStart(2,'0');return left}
function finish(){active=false;const st=K*(perfect?2:1);G.S.n+=st;G.S.total+=K;G.S.nights++;if(perfect)G.S.perfect++;G.S.lastDone=Date.now();G.save();sDone();
G.toast('おやすみなさい',K+'人ねました・★+'+st+(perfect?'（だれも起こさなかったので2倍）':''));setTimeout(()=>{if(!active)showLock()},1800)}

G=Kit.make({
key:'melatonin-v1',code:'MEL',title:'おやすみ工場',unit:'人',gauge:'メラトニン',shopTitle:'ねむりの道具',totalLabel:'ねかせた子の合計',
items,growth:1.6,qty:false,reveal:false,passive:false,offline:false,start:{n:0,total:0},stage:scene,colors:['#f6e7a6','#fff','#a8b4ff'],
extra:()=>({lastDone:0,nights:0,perfect:0}),
fmtNum:n=>['★'+Kit.fmt(n),''],fmtTotal:n=>[Kit.fmt(n),'人'],
counter:()=>['★'+Kit.fmt(G.S.n),'ほし'],
milestones:[10,50,100,300,1000],msub:['部屋が静かになった','となりの家も消灯した','町の窓が暗くなった','夜空の星がよく見える','国じゅうがぐっすり'],
canBuy:i=>i===4?own(4)<5:own(i)<8,
itemDesc:i=>items[i].d+(i===4?'・<span class="nw">いま '+(5+own(4))+'人</span>':''),
breakMsg:'画面を見る時間は、ねむりの前は短めに',
menuNote:'冗談のゲームです。全員を寝かせるとその夜はおしまいで、次の夜は8時間後です。「はじめから」にすると、すぐ遊べます。',
stats:()=>[['寝かしつけた夜',G.S.nights+'回'],['だれも起こさなかった夜',G.S.perfect+'回']],
rateText:()=>active?'起きている子 '+kids.filter(k=>!k.asleep).length+'人・スマホ '+kids.filter(k=>k.phone).length+'台':lock.hidden?'':lockT.textContent,
init:g=>{G=g;beds=document.getElementById('beds');dark=document.getElementById('dark');lock=document.getElementById('lock');lockT=document.getElementById('lockT');
if(Date.now()-G.S.lastDone<LOCK)showLock();else startNight()},
onDown:e=>{if(!active)return;const t=performance.now()/1000;lastTouch=t;taps=taps.filter(x=>t-x<1.2);taps.push(t);
const b=e.target.closest('.bed'),i=b?+b.dataset.k:-1;
if(i>=0&&kids[i].phone){kids[i].phone=false;sClick();const p=bedPt(i);G.fx.txt(p.x,p.y-10,'スマホをしまった',16,'#f6e7a6',-50,.9)}
// 押すたびの物音: 起きている子の目が少しさえる
const noise=.05*.85**own(1);for(const k of kids)if(!k.asleep)k.alert=Math.min(1,k.alert+noise);
if(taps.length>=5){taps=[];const z=kids.map((k,j)=>j).filter(j=>kids[j].asleep);
if(z.length){const j=z[(Math.random()*z.length)|0];Object.assign(kids[j],{asleep:false,alert:.55,phone:Math.random()<.5});perfect=false;sLoud();const p=bedPt(j);G.fx.txt(p.x,p.y-10,'うるさい…起きちゃった',18,'#ffb3c6',-50,1.2)}}
drawKids()},
step:(dt,t)=>{
if(!active){if(!lock.hidden&&updLock()<=0)startNight();if(!lock.hidden&&Math.random()<dt*3){const i=(Math.random()*K)|0,p=bedPt(i);G.fx.txt(p.x+G.rand(-6,6),p.y-14,'z',G.rand(14,20),'#dfe4ff',-28,1.6)}return}
const quiet=t-lastTouch>2.5,speed=(1/22)*(1+.2*own(0))*(quiet?1.4+.25*own(3):1);
kids.forEach((k,i)=>{
if(k.asleep){k.z-=dt;if(k.z<=0){k.z=G.rand(1.6,2.6);const p=bedPt(i);G.fx.txt(p.x+10,p.y-14,'z',G.rand(14,20),'#dfe4ff',-28,1.6)}return}
if(k.phone){k.alert=Math.min(1,k.alert+.04*dt);k.ping-=dt;if(k.ping<=0){k.ping=G.rand(3,6);sPing();const p=bedPt(i);G.fx.txt(p.x,p.y-12,'ピコン',15,'#9ff3ff',-40,.8)}return}
k.alert-=speed*dt;
// またスマホを見はじめる（眠い子ほど起こりにくい）
if(Math.random()<dt*.03*.78**own(2)*(k.alert>.3?1:.3)){k.phone=true;k.ping=G.rand(1,3);const p=bedPt(i);G.fx.txt(p.x,p.y-12,'またスマホ…',15,'#9ff3ff',-40,1)}
else if(k.alert<=0){k.alert=0;k.asleep=true;k.z=.5;sSleep();const p=bedPt(i);G.fx.txt(p.x,p.y-16,'すやすや',16,'#f6e7a6',-30,1.2)}});
drawKids();const sl=kids.filter(k=>k.asleep).length,ratio=sl/K;G.gauge=ratio;dark.style.opacity=(.1+.55*ratio).toFixed(3);
const a=G.AC;if(a&&G.S.snd){if(musicNext<a.currentTime)musicNext=a.currentTime+.1;
while(musicNext<a.currentTime+.2){const s=MEL[mi%MEL.length];if(s>=0)G.osc(musicNext,Kit.nf(s+12),1.1,'triangle',.045*(1-ratio*.7),0,null,.02);mi++;musicNext+=.42*(1+ratio*.6)}
tickT-=dt;if(tickT<=0){tickT=1;G.osc(a.currentTime,1800,.02,'square',.006)}}
if(sl===K)finish()},
onReset:()=>{if(Date.now()-G.S.lastDone<LOCK)showLock();else startNight()} // 引き継ぎコードで読み込んだ記録が「お休み中」なら、お休みの画面にする
});
}
