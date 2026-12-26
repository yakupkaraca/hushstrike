{
const $=i=>document.getElementById(i), html=document.documentElement, calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// id, width, height, world no, name, world, trick, sky colour, then the same three texts in Turkish
const B=[['kraken',222,180,25,'Kraken','Storm Sea','After your second arrow, the rest reshuffle.','#121a2a','Kraken','Fırtına Denizi','İkinci oktan sonra kalanlar karışır.'],
['magmatitani',166,193,19,'Magma Titan','Volcano’s Foot','Enter the sequence from right to left.','#20121a','Magma Titanı','Yanardağ Eteği','Diziyi sağdan sola gir.'],
['buzdevi',160,176,3,'Frost Giant','Glacier Ridge','Finish before the cursor reaches the ice and hit harder.','#0a0a24','Buz Devi','Buzul Sırtı','İmleç buza varmadan bitir, daha sert vur.'],
['kemikkral',142,177,8,'Bone King','Dungeon','Pale arrows with a skull are fake. Skip them.','#121820','Kemik Kral','Zindan','Kuru kafalı soluk oklar sahte, onları atla.'],
['gumustilki',214,171,16,'Silver Fox Spirit','Moon Gardens','Two sequences. Only the one with the moon is real.','#0a0c2a','Gümüş Tilki Ruhu','Ay Bahçeleri','İki dizi var. Yalnız başında ay olan gerçek.'],
['sporkralicesi',175,194,14,'Spore Queen','Fungal Depths','A spore cloud hides an arrow until its turn comes.','#1a0f30','Spor Kraliçesi','Mantar Derinlikleri','Spor bulutu, oku sırası gelene kadar gizler.'],
['yankiejderi',183,174,12,'Echo Drake','Crystal Caverns','Crystal arrows need two swipes.','#1a1236','Yankı Ejderi','Kristal Mağaralar','Kristal oklara iki kez bas.'],
['zamanbekcisi',182,199,18,'Time Keeper','Clock Tower','The cursor speeds up and slows down. Watch the line.','#171236','Zaman Bekçisi','Saat Kulesi','İmleç düzgün gitmez. Çizgiyi izle.'],
['tuncboga',200,155,15,'Bronze Bull','Copper Steppe','Finish before the bull reaches the cape.','#5a2430','Tunç Boğa','Bakır Bozkır','Boğa pelerine varmadan bitir.'],
['kanyonkartali',175,159,17,'Canyon Eagle','Crimson Canyon','Hit on the line, then hit again when the echo comes.','#41204a','Kanyon Kartalı','Kızıl Kanyon','Çizgide vur, yankı gelince bir daha vur.'],
['golgegeyik',186,196,26,'Shadow Stag','Black Forest','Arrows show only in brief flashes.','#070b14','Gölge Geyik','Kara Orman','Oklar yalnız kısa anlarda görünür.'],
['yildizyutan',172,191,27,'Star Devourer','Broken Sky','Enter the stars in numbered order.','#0b0722','Yıldız Yutan','Kırık Gökyüzü','Yıldızları numara sırasıyla gir.']];
const H=[['ejder',221,204,'Dragon','Ejder'],['yildiz',197,215,'Star','Yıldız'],['ayaz',179,201,'Frost','Ayaz'],['anka',227,205,'Phoenix','Anka'],['kuzgun',187,172,'Raven','Kuzgun'],['gunes',203,181,'Sun','Güneş']];
// the road in the mini fight: strip, frame size, frames in strip, body half-width, rows of arrows, background, sky colour, darkness, names
const ROAD=[['m_kurt',77,55,6,34,[3],'f_orman4','#1c1220',.2,'World 1: Shadow Wolf','1. dünya: Gölge Kurdu'],['m_iskelet',83,78,6,24,[3],'f_zindan3','#0e131d',.1,'World 8: Skeleton','8. dünya: İskelet'],['m_magmatukuren',104,47,6,34,[4],'f_yanardag3','#1a0b16',.1,'World 19: Magma Spitter','19. dünya: Magma Tüküren'],['m_sukut',256,210,5,85,[4,4,5],'sahne','#150c26',.4,'The Hush','Sükût']];
let tr=(navigator.language||'').toLowerCase().startsWith('tr');
const keys=matchMedia('(hover:hover) and (pointer:fine)').matches;
const S={start:keys?['Swipe here to match the arrows, or use WASD','Okları burada kaydırarak gir ya da WASD kullan']:['Swipe here to match the arrows','Okları burada kaydırarak gir'],good:['Good. Again!','Güzel. Bir daha!'],next:['On to the next world!','Sıradaki dünyaya!'],miss:['Wrong way. Start the row again','Yanlış yön. Sırayı baştan gir'],win:['The silence is broken.','Sessizlik bozuldu.'],again:['Fight again','Tekrar dövüş']}, t=k=>S[k][+tr];
const texts=[...document.querySelectorAll('[data-tr]')].map(e=>[e,e.textContent,e.dataset.tr]), wait=ms=>new Promise(r=>setTimeout(r,ms));
const FX={blast:[12,160,.6],slash:[6,128,.3],star:[8,176,.34]};
const fx=(box,k,x,y,size)=>{const[n,,s]=FX[k],e=document.createElement('div');e.className='fx';e.style.cssText=`left:${x};top:${y};width:${size};height:${size};background-image:url(a/fx_${k}.webp);background-size:${n*100}% 100%;--n:${n};--t:${s}s`;box.append(e);setTimeout(()=>e.remove(),s*1000)};
const pop=(box,txt,x,y,c='')=>{const e=document.createElement('div');e.className='pop '+c;e.textContent=txt;e.style.left=x;e.style.top=y;box.append(e);setTimeout(()=>e.remove(),950)};
// ---- mini fight: walk through three worlds, then face The Hush; every hit on it lets more light in
const DIR='URDL', KEY={w:'U',d:'R',s:'D',a:'L',ArrowUp:'U',ArrowRight:'R',ArrowDown:'D',ArrowLeft:'L'};
const hero=$('hero'),foe=$('foe'),row=$('row'),hint=$('hint'),fight=$('fight'),stage=$('stage'),scene=$('scene'),dim=$('dim');
// hero frames in hero.webp: 8 breathing, 6 running, 3 raising the sword, 3 cutting, 1 hurt; [first, count, ticks per frame, loops]
const ACT={idle:[0,8,2,1],run:[8,6,1,1],up:[14,3,1,0],cut:[17,3,1,0],hurt:[20,1,1,0]};
let seq=[],at=0,hits=0,lv=0,busy=true,msg='start',over=false,act='idle',tick=0,walking=false,there;
const play=a=>{act=a;tick=0;paint()};
const paint=()=>{const[a,n,s,l]=ACT[act],k=tick/s|0,f=a+(l?k%n:Math.min(k,n-1));hero.style.backgroundPosition=f%6*20+'% '+(f/6|0)*100/3+'%'};
const pose=f=>{foe.dataset.f=f;foe.style.backgroundPositionX=f*100/(ROAD[lv][3]-1)+'%'};
let ft=0;setInterval(()=>{if(document.hidden||calm)return;tick++;paint();ft++;const last=lv>2,f=+foe.dataset.f;if(f<(last?2:4)&&ft%(last?9:walking?2:5)===0)pose((f+1)%(last?2:4))},60);
for(const f of ['hero','fx_blast','fx_slash','fx_star',...ROAD.map(r=>r[0]),...ROAD.map(r=>r[6])]) new Image().src=`a/${f}.webp`;
const spot=(dx,dy)=>{const f=fight.getBoundingClientRect(),b=foe.getBoundingClientRect();return[b.left-f.left+b.width*dx+'px',b.top-f.top+b.height*dy+'px',Math.max(b.width,b.height)]};
const left=()=>1-hits/ROAD[lv][5].length;
const draw=()=>{row.innerHTML=seq.map((d,i)=>`<span class="${i<at?'ok':i===at?'now':''}"><svg viewBox="0 0 16 16"><path transform="rotate(${DIR.indexOf(d)*90} 8 8)" d="M7 1h2v1h1v1h1v1h1v1h1v1h1v2h-4v7H6V8H2V6h1V5h1V4h1V3h1V2h1z"/></svg></span>`).join('');$('hp').style.width=left()*100+'%';dim.style.opacity=ROAD[lv][8]*(lv>2?left():1);stage.classList.toggle('free',over);[...$('trail').children].forEach((e,i)=>e.className=i<lv||over?'done':i===lv?'now':'')};
const say=()=>{hint.textContent=t(msg);$('fname').textContent=ROAD[lv][9+ +tr];if(msg==='win'){const b=document.createElement('button');b.type='button';b.id='again';b.className='btn';b.textContent=t('again');b.onclick=start;hint.append(' ',b)}};
const next=()=>{at=0;seq=Array.from({length:ROAD[lv][5][hits]},()=>DIR[Math.random()*4|0]);draw()};
const enter=n=>{lv=n;hits=0;const r=ROAD[n];foe.className=n>2?'last far':'far';fight.classList.remove('gone');foe.style.cssText=`--w:${r[1]};--h:${r[2]};--n:${r[3]};background-image:url(a/${r[0]}.webp)`;scene.style.backgroundImage=`url(a/${r[6]}.webp)`;stage.style.setProperty('--top',r[7]);stage.style.backgroundColor=r[7];pose(0)};
const arrive=async()=>{foe.offsetWidth;walking=true;foe.classList.add('walk');foe.classList.remove('far');next();say();const w=calm?0:800;there=wait(w).then(()=>{walking=false;foe.classList.remove('walk');for(const a of foe.getAnimations())if(a.transitionProperty)a.finish()});await wait(w/3);busy=false};
function start(){over=false;busy=true;msg='start';play('idle');enter(0);arrive()}
async function travel(){
  msg='next';seq=[];say();await wait(420);play('run');scene.classList.add('out');dim.style.opacity=1;await wait(430);
  enter(lv+1);draw();say();dim.style.opacity=1;scene.classList.replace('out','in');scene.offsetWidth;scene.classList.remove('in');dim.style.opacity=ROAD[lv][8];await wait(430);play('idle');msg='good';arrive()}
async function press(d){
  if(busy||over)return;
  if(d!==seq[at]){busy=true;at=0;msg='miss';draw();say();play('hurt');pose(ROAD[lv][3]-(lv>2?2:1));fight.classList.add('miss');await wait(340);fight.classList.remove('miss');play('idle');pose(0);busy=false;return}
  at++;draw();if(at<seq.length)return;
  busy=true;await there;const u=hero.offsetWidth/176,last=lv>2;
  fight.style.setProperty('--go',Math.max(0,foe.offsetLeft+foe.offsetWidth/2-ROAD[lv][4]*u-hero.offsetLeft-(88+48)*u)+'px');
  play('up');fight.classList.add('go');await wait(200);play('cut');await wait(70);pose(last?2:4);fight.classList.add('ouch');hits++;draw();
  let[x,y,w]=spot(last?.38:.5,.5);w=last?188*u:110*u;fx(fight,'slash',x,y,w*.95+'px');fx(fight,'star',x,y,w*.8+'px');pop(fight,'PERFECT',x,last?spot(0,.84)[1]:`calc(${spot(0,0)[1]} - 84px)`);pop(fight,'-'+(180+lv*90+hits*60),spot(last?.55:.5,0)[0],last?spot(0,.16)[1]:`calc(${spot(0,0)[1]} - 40px)`,'dmg');stage.classList.add('quake');
  await wait(330);const dead=hits>=ROAD[lv][5].length;fight.classList.remove('ouch','go');stage.classList.remove('quake');play('idle');
  if(!dead){pose(0);msg='good';next();say();busy=false;return}
  fight.classList.add('gone');
  if(!last){[x,y]=spot(.5,.55);fx(fight,'blast',x,y,120*u+'px');travel();return}
  over=true;pose(4);seq=[];draw();msg='win';say();if(!calm)for(const[a,b,c]of[[.5,.5,1.1],[.25,.75,.7],[.75,.3,.8],[.6,.8,.9],[.4,.25,.6]]){[x,y]=spot(a,b);fx(fight,'blast',x,y,foe.offsetHeight*c+'px');await wait(150)}}
const pad=$('pad');let p0=null;
pad.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;p0=[e.clientX,e.clientY];pad.setPointerCapture(e.pointerId)});
pad.addEventListener('pointermove',e=>{if(!p0)return;const x=e.clientX-p0[0],y=e.clientY-p0[1];if(Math.max(Math.abs(x),Math.abs(y))<26)return;p0=null;press(Math.abs(x)>Math.abs(y)?(x>0?'R':'L'):(y>0?'D':'U'))});
for(const n of ['pointerup','pointercancel'])pad.addEventListener(n,()=>p0=null);
addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const a=e.key.startsWith('Arrow'),d=KEY[a?e.key:e.key.toLowerCase()];if(!d||a&&document.activeElement!==pad||scrollY>innerHeight*.6)return;if(a)e.preventDefault();press(d)});
if(!calm)$('embers').innerHTML=Array.from({length:22},(_,i)=>`<i style="left:${(i*37+11)%100}%;animation-duration:${6+i*7%9}s;animation-delay:-${i*1.7}s"></i>`).join('');
// ---- bosses in their own worlds
const wb=$('wboss'),wi=wb.firstChild,sec=$('bosses');let cur=0,hurt=0,beat=0;
$('thumbs').innerHTML=B.map(([i,w,h],n)=>{const s=62/Math.max(w,h);return`<button type="button" data-n="${n}"><i style="width:${w*s}px;height:${h*s}px;background-image:url(a/b_${i}.webp)"></i></button>`}).join('');
const pick=(n,move)=>{cur=n;const b=B[n],o=tr?8:4;sec.style.setProperty('--top',b[7]);$('wscene').style.backgroundImage=`url(a/w_${b[0]}.webp)`;wb.style.setProperty('--w',b[1]);wb.style.setProperty('--h',b[2]);wi.style.backgroundImage=`url(a/b_${b[0]}.webp)`;
  $('wname').textContent=b[o];$('wplace').textContent=(tr?b[3]+'. dünya, ':'World '+b[3]+', ')+b[o+1];$('wtrick').textContent=b[o+2];wb.setAttribute('aria-label',(tr?'Vur: ':'Strike ')+b[o]);
  for(const e of $('thumbs').children){const k=+e.dataset.n;e.setAttribute('aria-pressed',k===n);e.setAttribute('aria-label',B[k][o]);if(move&&k===n)e.parentNode.scrollTo({left:e.offsetLeft-e.parentNode.clientWidth/2+39,behavior:calm?'auto':'smooth'})}};
$('thumbs').onclick=e=>{const b=e.target.closest('button');if(b)pick(+b.dataset.n,true)};
wb.onclick=()=>{hurt=Date.now()+260;wi.style.backgroundPositionX='100%';wb.classList.add('hit');const s=Math.max(wb.clientWidth,wb.clientHeight)*.9+'px';fx(wb,'slash','45%','50%',s);fx(wb,'star','45%','50%',s);setTimeout(()=>wb.classList.remove('hit'),120)};
setInterval(()=>{if(document.hidden)return;beat^=1;if(Date.now()>hurt)wi.style.backgroundPositionX=beat*50+'%'},520);
// ---- videos: adventure first; it starts silently when it comes into view, a click plays it with sound
const vid=$('video');let own=false;
const watch=v=>{own=true;if(!vid.src.endsWith(v+'.mp4')){vid.poster=`a/${v}.jpg`;vid.src=`a/${v}.mp4`}for(const b of $('modes').children)b.setAttribute('aria-pressed',b.dataset.v===v);vid.muted=false;vid.play().catch(e=>{if(e.name==='NotAllowedError'){vid.muted=true;vid.play().catch(()=>{})}})};
$('modes').onclick=e=>{const b=e.target.closest('button');if(b)watch(b.dataset.v)};$('trailer').onclick=()=>watch('v_macera');
if(!calm&&!(navigator.connection||{}).saveData)new IntersectionObserver(([e])=>{if(e.isIntersecting&&!own){vid.muted=true;vid.play().catch(()=>{})}else if(!e.isIntersecting)vid.pause()},{threshold:.5}).observe(vid);
const lang=()=>{html.lang=tr?'tr':'en';for(const[e,a,b]of texts)e.textContent=tr?b:a;$('lang').textContent=tr?'English':'Türkçe';$('lang').lang=tr?'en':'tr';$('hlist').innerHTML=H.map(([i,w,h,e,x],n)=>`<li><i style="--w:${w};--h:${h};background-image:url(a/r_${i}.webp);animation-delay:-${n*.17}s"></i><b>${tr?x:e}</b></li>`).join('');pick(cur);say()};
$('lang').onclick=()=>{tr=!tr;lang()};
start();lang();
}
