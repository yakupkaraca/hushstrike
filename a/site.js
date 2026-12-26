{
const $=i=>document.getElementById(i), html=document.documentElement;
const B=[['kraken','Kraken','Kraken'],['magmatitani','Magma Titan','Magma Titanı'],['kemikkral','Bone King','Kemik Kral'],['buzdevi','Frost Giant','Buz Devi'],['akrepkral','Colossal Scorpion','Dev Akrep'],['sporkralicesi','Spore Queen','Spor Kraliçesi'],['karadavulcu','Black Drummer','Kara Davulcu'],['yankiejderi','Echo Drake','Yankı Ejderi'],['zamanbekcisi','Time Keeper','Zaman Bekçisi'],['kanyonkartali','Canyon Eagle','Kanyon Kartalı'],['golgegeyik','Shadow Stag','Gölge Geyik'],['yildizyutan','Star Devourer','Yıldız Yutan']];
const H=[['ejder','Dragon','Ejder'],['yildiz','Star','Yıldız'],['ayaz','Frost','Ayaz'],['anka','Phoenix','Anka'],['kuzgun','Raven','Kuzgun'],['gunes','Sun','Güneş']];
let tr=(navigator.language||'').toLowerCase().startsWith('tr');
const S={start:['Swipe here to match the arrows, or use W A S D','Okları burada kaydırarak gir ya da W A S D kullan'],good:['Good. Again!','Güzel. Bir daha!'],miss:['Wrong way. Start the row again','Yanlış yön. Sırayı baştan gir'],win:['The silence is broken.','Sessizlik kırıldı.'],again:['Fight again','Tekrar dövüş']}, t=k=>S[k][+tr];
const list=(el,a,p)=>el.innerHTML=a.map(([i,e,x])=>`<li><img src="a/${p}_${i}.webp" alt=""><b>${tr?x:e}</b></li>`).join('');
const texts=[...document.querySelectorAll('[data-tr]')].map(e=>[e,e.textContent,e.dataset.tr]);
// ---- mini fight: rows of arrows, four hits win
const DIR='URDL', KEY={w:'U',d:'R',s:'D',a:'L',ArrowUp:'U',ArrowRight:'R',ArrowDown:'D',ArrowLeft:'L'}, LEN=[3,4,4,5];
const hero=$('hero'),boss=$('boss'),row=$('row'),hint=$('hint'),fight=hero.parentElement;
let seq=[],at=0,hits=0,busy=false,msg='start',beat=0;
for(const f of ['h_bekle2','h_kaldir','h_saldiri','h_hasar','s_bekle2','s_hasar','s_yere','s_saldiri']) new Image().src=`a/${f}.webp`;
const show=(h,b)=>{hero.src=`a/h_${h}.webp`;boss.src=`a/s_${b}.webp`}, wait=ms=>new Promise(r=>setTimeout(r,ms));
const draw=()=>{row.innerHTML=seq.map((d,i)=>`<span class="${i<at?'ok':i===at?'now':''}"><svg viewBox="0 0 16 16"><path transform="rotate(${DIR.indexOf(d)*90} 8 8)" d="M7 1h2v1h1v1h1v1h1v1h1v1h1v2h-4v7H6V8H2V6h1V5h1V4h1V3h1V2h1z"/></svg></span>`).join('');$('hp').style.width=100-hits*25+'%'};
const say=()=>{hint.textContent=t(msg);if(msg==='win'){const b=document.createElement('button');b.type='button';b.id='again';b.textContent=t('again');b.onclick=start;hint.append(' ',b)}};
const next=()=>{at=0;seq=Array.from({length:LEN[hits]},()=>DIR[Math.random()*4|0]);draw()};
function start(){hits=0;busy=false;msg='start';show('bekle1','bekle1');next();say()}
async function press(d){
  if(busy||hits>3)return;
  if(d!==seq[at]){busy=true;at=0;msg='miss';draw();say();show('hasar','saldiri');fight.classList.add('miss');await wait(320);fight.classList.remove('miss');show('bekle1','bekle1');busy=false;return}
  at++;draw();if(at<seq.length)return;
  busy=true;show('kaldir','bekle1');fight.classList.add('go');await wait(130);show('saldiri','hasar');fight.classList.add('ouch');hits++;draw();await wait(300);fight.classList.remove('ouch','go');
  if(hits>3){show('bekle1','yere');seq=[];draw();msg='win';say();return}
  show('bekle1','bekle1');msg='good';next();say();busy=false}
setInterval(()=>{if(!busy&&hits<4&&!document.hidden){beat^=1;show('bekle'+(beat+1),'bekle'+(beat+1))}},520);
const pad=$('pad');let p0=null;
pad.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;p0=[e.clientX,e.clientY];pad.setPointerCapture(e.pointerId)});
pad.addEventListener('pointermove',e=>{if(!p0)return;const x=e.clientX-p0[0],y=e.clientY-p0[1];if(Math.max(Math.abs(x),Math.abs(y))<26)return;p0=null;press(Math.abs(x)>Math.abs(y)?(x>0?'R':'L'):(y>0?'D':'U'))});
for(const n of ['pointerup','pointercancel'])pad.addEventListener(n,()=>p0=null);
addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const a=e.key.startsWith('Arrow'),d=KEY[a?e.key:e.key.toLowerCase()];if(!d||a&&document.activeElement!==pad||scrollY>innerHeight*.6)return;if(a)e.preventDefault();press(d)});
const lang=()=>{html.lang=tr?'tr':'en';for(const[e,a,b]of texts)e.textContent=tr?b:a;$('lang').textContent=tr?'English':'Türkçe';$('lang').lang=tr?'en':'tr';list($('blist'),B,'b');list($('hlist'),H,'k');say()};
$('lang').onclick=()=>{tr=!tr;lang()};
start();lang();
}
