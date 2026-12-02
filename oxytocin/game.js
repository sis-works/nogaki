/* オキシトシン版「なかよし牧場」
   ねらい: なでる・抱きしめるなど「ふれあい」で増える。連打ではなく、長く押し続けるほど効く。
   押している間だけ増え、続けて押すほど倍率が上がる（8秒で最大×5）。すぐ離すと何も起きない。
   押し続けるとゲージがたまり、「ぎゅータイム」（10秒間 ぜんぶ×5）になる。 */
{
const GYU=10;
const HAIR=['#3a1424','#6b2e12','#1d0710','#8a5a12','#2b3d6b'],SHIRT=['#ffb3cc','#fff1d6','#bff0a0','#9fe0ff','#ffd66b'];
// ぎゅータイムに流すオルゴール（自作の短い旋律。半音数、-1 は休み）
const MEL=[12,16,19,16,14,12,11,12,16,19,24,19,17,16,14,-1,9,12,16,14,11,12,7,12];
let G,hand,holding=false,holdT=0,hx=0,hy=0,heartAcc=0,numAcc=0,numT=0,hb=0,gyu=0;

const scene=`<svg id="scene" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd0dc"/><stop offset="1" stop-color="#fff1d6"/></linearGradient></defs>
<rect width="400" height="300" fill="url(#sky)"/>
<path d="M-20 205Q100 170 210 196T430 186V320H-20Z" fill="#bfe8a0" stroke="#1d0710" stroke-width="3"/>
<g stroke="#1d0710" stroke-width="3" fill="#fff1d6"><rect x="10" y="180" width="8" height="40"/><rect x="60" y="176" width="8" height="40"/><rect x="330" y="176" width="8" height="40"/><rect x="380" y="180" width="8" height="40"/>
<path d="M0 190L80 186M0 206L80 202M320 186L400 190M320 202L400 206" fill="none"/></g>
<path d="M-20 240Q120 222 220 236T430 232V320H-20Z" fill="#8fd17a" stroke="#1d0710" stroke-width="3"/>
<g id="dog">
<ellipse cx="200" cy="290" rx="96" ry="9" fill="#000" opacity=".18"/>
<g id="tail"><path d="M262 256q48-6 52-58" fill="none" stroke="#1d0710" stroke-width="19" stroke-linecap="round"/><path d="M262 256q48-6 52-58" fill="none" stroke="#c98a52" stroke-width="12" stroke-linecap="round"/></g>
<ellipse cx="200" cy="238" rx="72" ry="52" fill="#e9b57e" stroke="#1d0710" stroke-width="4"/>
<ellipse cx="200" cy="252" rx="38" ry="32" fill="#fff2dc"/>
<ellipse cx="166" cy="285" rx="21" ry="11" fill="#fff2dc" stroke="#1d0710" stroke-width="4"/><ellipse cx="234" cy="285" rx="21" ry="11" fill="#fff2dc" stroke="#1d0710" stroke-width="4"/>
<circle cx="200" cy="146" r="57" fill="#e9b57e" stroke="#1d0710" stroke-width="4"/>
<path d="M152 112q-36 4-32 64q22 8 42-22z" fill="#a8693a" stroke="#1d0710" stroke-width="4" stroke-linejoin="round"/>
<path d="M248 112q36 4 32 64q-22 8-42-22z" fill="#a8693a" stroke="#1d0710" stroke-width="4" stroke-linejoin="round"/>
<circle class="blush" cx="164" cy="160" r="9" fill="#ff8fb1"/><circle class="blush" cx="236" cy="160" r="9" fill="#ff8fb1"/>
<ellipse cx="200" cy="166" rx="30" ry="22" fill="#fff2dc" stroke="#1d0710" stroke-width="3"/>
<path id="tongue" d="M192 172q8 20 16 0z" fill="#ff7a9a" stroke="#1d0710" stroke-width="2.5"/>
<ellipse cx="200" cy="154" rx="10" ry="7" fill="#1d0710"/>
<path d="M200 160v7M200 167q-8 8-16 2M200 167q8 8 16 2" fill="none" stroke="#1d0710" stroke-width="3" stroke-linecap="round"/>
<g id="eo"><circle cx="178" cy="134" r="6.5" fill="#1d0710"/><circle cx="222" cy="134" r="6.5" fill="#1d0710"/><circle cx="180" cy="132" r="2" fill="#fff"/><circle cx="224" cy="132" r="2" fill="#fff"/></g>
<path id="ec" d="M170 136q8-9 16 0M214 136q8-9 16 0" fill="none" stroke="#1d0710" stroke-width="4" stroke-linecap="round"/>
</g></svg>
<div id="hand" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M8 22c0-6 4-12 12-12s12 4 12 10v8c0 4-3 6-6 6H14c-4 0-6-3-6-6z" fill="#ffd3b3" stroke="#1d0710" stroke-width="2.5" stroke-linejoin="round"/><path d="M14 16v-8a3 3 0 0 1 6 0v6M20 14V6a3 3 0 0 1 6 0v8" fill="#ffd3b3" stroke="#1d0710" stroke-width="2.5"/></svg></div>
<div id="hint" class="dg">ポチを長押しで なでる</div>`;

const items=[
{n:'あいさつ',d:'おはようを言う',c:15,r:.1},
{n:'ハイタッチ',d:'パチンと鳴らす',c:100,r:1,ch:'手'},
{n:'犬と見つめあう',d:'目が合うとうれしい',c:1100,r:8,ch:'犬'},
{n:'ハグ',d:'ぎゅっとする',c:12000,r:47,ch:'ぎ'},
{n:'手づくりごはん',d:'形がいびつでもいい',c:130000,r:260,ch:'飯'},
{n:'家族写真',d:'毎年同じ場所でとる',c:1.4e6,r:1400,ch:'写'},
{n:'子守歌',d:'歌う方も眠くなる',c:2e7,r:7800,ch:'歌'},
{n:'世界じゅうでハグ',d:'知らない人とも',c:3.3e8,r:44000,ch:'世'}];

/* 音: 押している間は心臓の「ドクン」。長く押すほど少し速くなる */
const sBeat=m=>{const a=G.ac();if(!a)return;const t=a.currentTime;G.osc(t,70,.14,'sine',.32,40);G.osc(t+.16,64,.12,'sine',.22,38);
if(m>2)G.osc(t,Kit.nf([12,16,19,24][Math.floor(holdT)%4]),.9,'sine',.04,0,null,.02)};
const sShort=()=>{const a=G.ac();if(a)G.osc(a.currentTime,660,.15,'triangle',.04)};
const sMusic=()=>{const a=G.ac();if(!a)return;const t=a.currentTime;MEL.forEach((s,i)=>{if(s>=0){G.osc(t+i*.4,Kit.nf(s+12),1,'triangle',.06,0,null,.01);G.osc(t+i*.4,Kit.nf(s+24),.5,'sine',.02)}})};

function startGyu(){gyu=GYU;G.gauge=1;G.app.classList.add('gyu');G.toast('ぎゅータイム',GYU+'秒間 ぜんぶ×5');sMusic();G.redrawCrowd()}
const holdMul=()=>1+Math.min(holdT,8)*.5;
const moveHand=()=>{const r=G.stR;hand.style.transform=`translate(${hx-r.left-22}px,${hy-r.top-34}px)`};

G=Kit.make({
key:'oxytocin-v1',code:'OXY',title:'なかよし牧場',unit:'人',gauge:'オキシトシン',shopTitle:'ふれあい',rateWord:'なかよし中',totalLabel:'なかよしになった人の合計',
items,start:{n:20,total:20,own0:1},stage:scene,colors:['#ff8fb1','#fff1d6','#ffd66b','#bff0a0'],
milestones:[10,100,1e3,1e4,1e5,1e6,1e7,1e8,1e9,1e10,1e12],
msub:['ポチがしっぽをふった','クラスで手をつなぎ始めた','町に「おかえり」があふれた','公園のベンチがうまった','県の会議があくしゅで始まった','国じゅうの犬がうれしそう','けんかが見つからない','世界がひとつの毛布に入った','地球がぽかぽかしてきた','宇宙人があくしゅを求めてきた','もう、みんな家族'],
breakMsg:'本物のだれかに、話しかけてみよう',
menuNote:'冗談のゲームです。舞台を長押しすると、ポチをなでます。続けて押すほど増えます。',
crowd:k=>Kit.kid({h:HAIR[(k*3)%5],s:SHIRT[k%5],eyes:gyu>0?'heart':'calm',mouth:gyu>0?'grin':'smile',hold:gyu>0?'up':undefined}),
mul:()=>gyu>0?5:1,
rateText:()=>{const m=(gyu>0?5:1);return'毎秒 '+G.fmt(G.rate())+'人'+(holding?'・なでて ×'+holdMul().toFixed(1):'')+(m>1?'（×5）':'')},
init:g=>{G=g;hand=document.getElementById('hand')},
onDown:e=>{if(holding)return;holding=true;holdT=0;numAcc=0;numT=0;hb=0;hx=e.clientX;hy=e.clientY;moveHand();G.app.classList.add('pet')},
onMove:e=>{if(holding){hx=e.clientX;hy=e.clientY;moveHand()}},
onUp:()=>{if(!holding)return;if(holdT<.35){G.fx.txt(hx,hy-30,'そっと、ながく',20,'#fff');sShort()}
if(numAcc>0)G.fx.txt(hx,hy-40,'+'+G.fmt(numAcc),24,'#fff');holding=false;G.app.classList.remove('pet')},
step:dt=>{
if(holding){holdT+=dt;const m=holdMul();
// すぐ離したら増えないよう、最初の0.35秒は数えない
if(holdT>.35){const v=(2+G.baseRate())*m*(gyu>0?5:1)*dt;G.add(v);numAcc+=v;numT+=dt;
if(numT>=.6){G.fx.txt(hx,hy-46,'+'+G.fmt(numAcc),22,'#fff',-70,.7);numAcc=0;numT=0}
heartAcc+=dt*(2+m);while(heartAcc>=1){heartAcc--;G.fx.heart(hx+G.rand(-24,24),hy-20)}
if(gyu<=0){G.gauge=Math.min(1,G.gauge+dt*.02*m);if(G.gauge>=1)startGyu()}}
hb-=dt;if(hb<=0){hb=.9-Math.min(holdT,8)*.04;sBeat(m)}}
else if(gyu<=0)G.gauge=Math.max(0,G.gauge-dt*.02);
if(gyu>0){gyu-=dt;G.gauge=Math.max(0,gyu/GYU);if(Math.random()<dt*6){const r=G.stR;G.fx.heart(r.left+G.rand(0,r.width),r.bottom-10,G.rand(16,28))}
if(gyu<=0){gyu=0;G.gauge=0;G.app.classList.remove('gyu');G.redrawCrowd()}}},
onReset:()=>{gyu=0;holding=false;G.app.classList.remove('gyu','pet')}
});
}
