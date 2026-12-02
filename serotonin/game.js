/* セロトニン版「ととのい村」
   ねらい: ドパミン版の反対。日光や散歩のような「同じ調子のくり返し」で増える。
   太陽の拍（1秒に1回）に合わせて押すと増え、連打すると「せかせか」になって逆に減る。
   拍に合わせて押し続けるとゲージがたまり、「ととのいました」（15秒間 ぜんぶ×5）になる。 */
{
const P=1.0;            // 1拍の長さ（秒）。ゆっくり歩く速さくらい
const SX=200,SY=135,R=38; // 太陽の中心と半径（舞台の絵の単位）
const ZEN=15;           // ととのい状態の長さ（秒）
const PENTA=[0,2,4,7,9];
const HAIR=['#173018','#6b2e12','#2b3d6b','#173018','#8a5a12'],SHIRT=['#ffd66b','#ffffff','#9fe0ff','#bff0a0','#ffc2a8'];
let G,svg,sun,ring,t0=performance.now()/1000,lastTap=-9,streak=0,zen=0,beat=-1,fidget=0,sunPt={x:0,y:0};

let rays='';for(let i=0;i<12;i++){const a=i*Math.PI/6,c=Math.cos(a),s=Math.sin(a);rays+=`<path d="M${(SX+c*50).toFixed(1)} ${(SY+s*50).toFixed(1)}L${(SX+c*63).toFixed(1)} ${(SY+s*63).toFixed(1)}"/>`}
const scene=`<svg id="scene" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6cc8ff"/><stop offset=".65" stop-color="#d6f1ff"/><stop offset="1" stop-color="#fff0c2"/></linearGradient>
<radialGradient id="sg"><stop offset="0" stop-color="#fff6c8" stop-opacity=".95"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></radialGradient></defs>
<rect width="400" height="300" fill="url(#sky)"/>
<circle id="warm" cx="${SX}" cy="${SY}" r="200" fill="url(#sg)"/>
<circle cx="${SX}" cy="${SY}" r="105" fill="url(#sg)"/>
<g id="rays" fill="none" stroke="#ffc94a" stroke-width="7" stroke-linecap="round">${rays}</g>
<circle id="ring" cx="${SX}" cy="${SY}" r="80" fill="none" stroke="#fff" stroke-width="4"/>
<g id="sun"><circle cx="${SX}" cy="${SY}" r="${R}" fill="#ffd66b" stroke="#1d0710" stroke-width="4"/>
<path d="M${SX-30} ${SY-12}a32 32 0 0 1 22-20" fill="none" stroke="#fff6c8" stroke-width="5" stroke-linecap="round"/>
<path d="M${SX-17} ${SY-2}q5-5 10 0M${SX+7} ${SY-2}q5-5 10 0M${SX-9} ${SY+12}q9 7 18 0" fill="none" stroke="#1d0710" stroke-width="3.2" stroke-linecap="round"/>
<circle cx="${SX-22}" cy="${SY+8}" r="5" fill="#ff9e7a" opacity=".7"/><circle cx="${SX+22}" cy="${SY+8}" r="5" fill="#ff9e7a" opacity=".7"/></g>
<path d="M-20 238Q70 196 160 226T340 214T430 230V320H-20Z" fill="#a6dc84" stroke="#1d0710" stroke-width="3"/>
<path d="M-20 262Q90 236 200 256T430 250V320H-20Z" fill="#6cc070" stroke="#1d0710" stroke-width="3"/>
<g stroke="#1d0710" stroke-width="3"><rect x="52" y="198" width="10" height="34" fill="#8a5a2b"/><circle cx="57" cy="186" r="26" fill="#4fae5a"/><circle cx="46" cy="178" r="8" fill="#7fd07a" stroke="none"/></g>
<g stroke="#1d0710" stroke-width="3"><rect x="336" y="206" width="8" height="26" fill="#8a5a2b"/><circle cx="340" cy="196" r="20" fill="#4fae5a"/></g>
</svg>`;

const items=[
{n:'朝の日光',d:'カーテンを開けるだけ',c:15,r:.1},
{n:'散歩',d:'行き先は決めない',c:100,r:1},
{n:'よく噛んで食べる',d:'ひと口30回',c:1100,r:8,ch:'噛'},
{n:'ラジオ体操',d:'第2まで覚えている',c:12000,r:47},
{n:'早寝早起き',d:'夜9時にはふとんへ',c:130000,r:260},
{n:'森林浴',d:'木のにおいをかぐ',c:1.4e6,r:1400},
{n:'瞑想',d:'何も考えない練習',c:2e7,r:7800},
{n:'規則正しい人生',d:'毎日がほぼ同じ',c:3.3e8,r:44000}];

/* 音: どれも小さく、やわらかく。拍は木をたたく音、ぴったりは鈴、せかせかはにぶい音 */
const sTick=()=>{const a=G.ac();if(!a)return;const t=a.currentTime;G.osc(t,880,.05,'triangle',.05);if(zen>0)G.osc(t,Kit.nf([0,4,7][beat%3]),1.4,'sine',.03,0,null,.08)};
const sBell=(m,k)=>{const a=G.ac();if(!a)return;const t=a.currentTime;
if(m<1){G.osc(t,Kit.nf(-5),.4,'sine',.06);return}
const i=(k-1)%10,f=Kit.nf(PENTA[i%5]+12*Math.floor(i/5)+12);G.osc(t,f,1.3,'sine',m>2?.12:.08,0,null,.005);G.osc(t,f*2,.6,'triangle',.02)};
const sThud=()=>{const a=G.ac();if(a)G.osc(a.currentTime,120,.16,'sine',.14,60)};
const sPad=()=>{const a=G.ac();if(!a)return;const t=a.currentTime;
[0,4,7,12].forEach(s=>G.osc(t,Kit.nf(s),4,'sine',.05,0,null,.6));[5,9,12,17].forEach(s=>G.osc(t+4,Kit.nf(s),4,'sine',.04,0,null,.8));[7,11,14,19].forEach(s=>G.osc(t+8,Kit.nf(s),5,'sine',.04,0,null,.8))};

function startZen(){zen=ZEN;G.gauge=1;G.app.classList.add('zen');G.toast('ととのいました',ZEN+'秒間 ぜんぶ×5');sPad();G.redrawCrowd()}
// 押したときの判定: 前の押しから0.55拍より早いと「せかせか」。拍とのずれで「ぴったり・いいね・ずれた」
function tap(x,y){const now=performance.now()/1000,ph=((now-t0)%P)/P,err=Math.min(ph,1-ph)*P,gap=now-lastTap;lastTap=now;
if(gap<P*.55){streak=0;G.gauge=Math.max(0,G.gauge-.1);const lose=Math.min(G.S.n,1+G.baseRate()*.3);G.S.n-=lose;
G.fx.txt(x,y-10,'せかせか -'+G.fmt(lose),20,'#e6eef2');sThud();if(fidget<=0){fidget=.9;G.redrawCrowd()}else fidget=.9;return}
let m,label,col;
if(err<.09){m=3;label='ぴったり';col='#ffd66b';streak++}else if(err<.2){m=1.5;label='いいね';col='#fff';streak++}else{m=.5;label='ずれた';col='#e6eef2';streak=0}
const v=(1+G.baseRate()*.6)*m*(zen>0?5:1);G.add(v);
if(zen<=0&&m>1){G.gauge=Math.min(1,G.gauge+(m>2?.12:.07));if(G.gauge>=1)startZen()}
G.fx.txt(x,y-14,label+' +'+G.fmt(v),m>2?26:22,col);if(m>2)G.fx.conf(sunPt.x,sunPt.y,6,180,['#ffd66b','#fff','#9fe0ff']);
sBell(m,streak)}

G=Kit.make({
key:'serotonin-v1',code:'SER',title:'ととのい村',unit:'人',gauge:'セロトニン',shopTitle:'ととのう習慣',rateWord:'ととのい中',totalLabel:'ととのった人の合計',
items,start:{n:20,total:20,own0:1},stage:scene,colors:['#ffd66b','#fff','#9fe0ff','#bff0a0'],
milestones:[10,100,1e3,1e4,1e5,1e6,1e7,1e8,1e9,1e10,1e12],
msub:['となりの子がととのった','クラスが静かになった','公園で体操が始まった','町から通知音が消えた','県じゅうの時計がそろった','国じゅうが朝6時に起きる','だれも急がなくなった','世界が深呼吸した','地球の自転がちょうどよくなった','宇宙もととのった','もう何も足さなくていい'],
breakMsg:'外に出て、本物の日光をあびよう',
menuNote:'冗談のゲームです。太陽の拍に合わせて、1秒に1回くらい押します。連打すると減ります。',
crowd:k=>Kit.kid({h:HAIR[(k*3)%5],s:SHIRT[k%5],eyes:fidget>0?'wide':'calm',mouth:fidget>0?'wavy':zen>0?'grin':'smile'}),
mul:()=>zen>0?5:1,
init:g=>{G=g;svg=document.getElementById('scene');sun=document.getElementById('sun');ring=document.getElementById('ring')},
onResize:()=>{if(!svg)return;const m=svg.getScreenCTM();if(!m)return;const p=svg.createSVGPoint();p.x=SX;p.y=SY;const q=p.matrixTransform(m);sunPt={x:q.x,y:q.y}},
onDown:e=>tap(e.clientX,e.clientY),
onKey:(e,down)=>{if(down&&!e.repeat&&(e.code==='Space'||e.code==='Enter')&&e.target===document.body){e.preventDefault();tap(sunPt.x,sunPt.y)}},
step:(dt,t)=>{const ph=((t-t0)%P)/P;
// 近づく輪: 拍の直後は大きく、次の拍で太陽のふちに重なる。重なった瞬間に押す
ring.setAttribute('r',(R*(1+1.2*(1-ph))).toFixed(1));ring.style.opacity=(.25+.75*ph).toFixed(2);
const b=Math.floor((t-t0)/P);if(b!==beat){beat=b;sTick();if(!G.RM)sun.animate([{transform:'scale(1.1)'},{transform:'scale(1)'}],{duration:260,easing:'ease-out'})}
if(zen>0){zen-=dt;G.gauge=Math.max(0,zen/ZEN);if(zen<=0){zen=0;G.gauge=0;G.app.classList.remove('zen');G.redrawCrowd()}}else G.gauge=Math.max(0,G.gauge-dt*.012);
if(fidget>0){fidget-=dt;if(fidget<=0)G.redrawCrowd()}},
onReset:()=>{zen=0;streak=0;G.app.classList.remove('zen')}
});
}
