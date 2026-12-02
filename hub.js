/* 最初の画面: 各工場の保存データを読んで、これまでの合計をカードに出す。
   メラトニン版は、お休み中なら残り時間を出す */
{
const U=[[1e24,'秭'],[1e20,'垓'],[1e16,'京'],[1e12,'兆'],[1e8,'億'],[1e4,'万']];
const fmt=n=>{if(n<1e4)return Math.floor(n).toLocaleString('ja-JP');for(const[u,s]of U)if(n>=u){const v=n/u;return(v<10?v.toFixed(2):v<100?v.toFixed(1):Math.floor(v).toLocaleString('ja-JP'))+s}return String(n)};
const LOCK=8*3600*1000;
for(const el of document.querySelectorAll('.prog')){
let d=null;try{d=JSON.parse(localStorage.getItem(el.dataset.key)||'null')}catch(e){}
if(!d||!Number.isFinite(d.total)||d.total<=0)continue;
let t=el.dataset.unit==='m'?(d.total<1000?Math.floor(d.total)+'m':fmt(d.total/1000)+'km'):fmt(d.total)+'人';
t='これまで '+t;
if(el.dataset.lock&&Number.isFinite(d.lastDone)){const left=LOCK-(Date.now()-d.lastDone);
if(left>0)t='おやすみ中・あと'+Math.floor(left/3600000)+'時間'+Math.floor(left/60000)%60+'分'}
el.textContent=t}
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
}
