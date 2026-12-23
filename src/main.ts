import './style.css'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {songs,chapters,exhibits,places} from './content'
import {Sound} from './Sound'
import type {World} from './World'

gsap.registerPlugin(ScrollTrigger)
const el=<E extends HTMLElement=HTMLElement>(s:string)=>document.querySelector<E>(s)!
const sheet=el<HTMLDialogElement>('#sheet'),stage=el('#stage'),panel=el('#audioPanel')
const sound=new Sound(),reduce=matchMedia('(prefers-reduced-motion: reduce)'),narrow=matchMedia('(max-width: 900px), (max-aspect-ratio: 1/1)')
let lang=localStorage.getItem('eagle-language')==='sq'?1:0
const tr=(a:string,b:string)=>lang?b:a
const arrow='<svg viewBox="0 0 26 16" width="25" height="16" aria-hidden="true"><path d="M1 8h23m-7-7 7 7-7 7"/></svg>'
const closeIcon='<svg viewBox="0 0 20 20"><path d="M2 2l16 16M2 18L18 2"/></svg>'
const pct=()=>Math.min(1,Math.max(0,scrollY/(document.documentElement.scrollHeight-innerHeight)||0))
let target=pct(),p=target,chapter=-1,world:World|undefined,failed=false,focus=0,zoom=-1,focused=false
let lastRender=-1,invalid=true,manualStill=localStorage.getItem('eagle-still')==='1'
const fallback=()=>reduce.matches||manualStill||narrow.matches||failed||!world?.ready
function go(i:number){
 sheet.close();panel.hidden=true
 const top=chapters[i].stop*(document.documentElement.scrollHeight-innerHeight)
 if(reduce.matches||manualStill||Math.abs(i-chapter)>1){
  if(!reduce.matches&&!manualStill)el('#veil').animate([{opacity:1},{opacity:0}],{duration:940,easing:'ease-out'})
  scrollTo({top,behavior:'instant'});p=target=pct();invalid=true
 }else scrollTo({top,behavior:'smooth'})
}
function translate(){
 document.documentElement.lang=lang?'sq':'en'
 document.title='Skënderbeu — '+tr('The Eternal Eagle','Shqiponja e Përjetshme')
 el('#subtitle').textContent=tr('The Eternal Eagle','Shqiponja e Përjetshme')
 el('#prologue').innerHTML='<h2>'+chapters[0].text[lang]+'</h2><p>'+tr('In the fifteenth century, the fortress of Krujë guarded the plain below the Albanian mountains.','Në shekullin XV, kalaja e Krujës ruante fushën rrëzë maleve shqiptare.')+'</p>'+'<button id="hear" class="link">'+tr('Enter with sound','Hyr me zë')+' '+arrow+'</button>'
 el('#hear').onclick=()=>{sound.muted=false;sound.start();sound.move(p);el('#hear').hidden=true;translateSound()}
 el('#menuLabel').textContent=tr('Chapters','Kapitujt')
 el('#menu').setAttribute('aria-label',el('#menuLabel').textContent!)
 el('#archive span').textContent=tr('Archive','Arkivi')
 el('#full').setAttribute('aria-label',tr('Toggle fullscreen','Ekran i plotë'))
 el('#home').setAttribute('aria-label',tr('Back to prologue','Kthehu në prolog'))
 el('#langs').querySelectorAll('button').forEach((b,i)=>{
  b.setAttribute('aria-pressed',String(i===lang));b.onclick=()=>{lang=i;localStorage.setItem('eagle-language',i?'sq':'en');translate()}
 })
 el('#rail').setAttribute('aria-label',tr('Chapters','Kapitujt'))
 el('#rail').innerHTML=chapters.map((c,i)=>`<button data-go="${i}"><span>${c.title[lang]}</span></button>`).join('')
 translateSound();show(Math.max(0,chapter))
}
function show(i:number){
 chapter=i;stage.dataset.chapter=String(i)
 const c=chapters[i],ending=i===5
 el('#num').textContent='0'+(i+1);el('#current').textContent=c.title[lang]
 el('#scrollText').textContent=ending?tr('Back to start','Nga fillimi'):tr('Scroll to explore','Lëviz për të zbuluar')
 el('#next').setAttribute('aria-label',ending?el('#scrollText').textContent!:tr('Next chapter','Kapitulli tjetër'))
 el('#rail').querySelectorAll('button').forEach((b,j)=>{if(j===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')})
 el('#label').innerHTML=i?`<div class="eyebrow">${c.year}</div><h2>${c.title[lang]}</h2><p>${c.text[lang]}</p><button class="link" id="inspect">${c.action[lang]} ${arrow}</button>`:''
 if(i)el('#inspect').onclick=()=>ending?archive():study(i-1)
 if(i&&!reduce.matches)el('#label').animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:550,easing:'ease-out'})
 invalid=true
}
function openSheet(type:string,html:string){
 panel.hidden=true;sheet.className=type
 sheet.innerHTML=`<button class="close" aria-label="${tr('Close','Mbyll')}">${closeIcon}</button>`+html
 el('.close').onclick=()=>sheet.close()
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0;el('.close').focus({preventScroll:true})
}
sheet.onclose=()=>{focused=false;invalid=true}
sheet.oncancel=e=>{if(sheet.querySelector('.zoom.big')){e.preventDefault();el('.zoom').click()}}
function menu(){
 openSheet('menu',`<div class="menuBg"></div><div class="drawer"><h2 id="heading">${tr('Chapters','Kapitujt')}</h2><div class="list">${chapters.map((c,i)=>`<button data-go="${i}" ${i===chapter?'aria-current="step"':''}><span>0${i+1}</span>${i?c.title[lang]:c.text[lang]}${arrow}</button>`).join('')}</div>
 <div class="row"><button id="about" class="link">${tr('About & sources','Rreth ekspozitës')}</button><button id="motion" class="link" aria-pressed="${manualStill}">${manualStill?tr('Resume camera','Aktivizo kamerën'):tr('Still views','Pamje statike')}</button><button id="toArchive" class="link">${tr('Archive','Arkivi')}</button></div></div>`)
 el('#about').onclick=about;el('#toArchive').onclick=()=>archive()
 if(!narrow.matches&&!reduce.matches&&!failed){
 const toggle=document.createElement('button');toggle.className='link'
 const cinema=new URLSearchParams(location.search).get('quality')==='cinema'
 toggle.textContent=cinema?tr('Standard graphics','Grafikë standarde'):tr('Cinematic graphics','Grafikë kinematografike')
 toggle.onclick=()=>{const url=new URL(location.href);if(cinema)url.searchParams.delete('quality');else url.searchParams.set('quality','cinema');sheet.close();location.assign(url)}
 el('.drawer .row').append(toggle)
 }
 el('#motion').onclick=()=>{manualStill=!manualStill;localStorage.setItem('eagle-still',manualStill?'1':'0');configure();sheet.close()}
}
function about(){
 openSheet('info',`<div class="wrap"><div class="eyebrow">Skënderbeu</div><h2 id="heading">${tr('The land remembers','Toka kujton')}</h2>
 <p>${tr('The mountains around Krujë gave defenders a view over the coastal plain. This digital exhibition follows Gjergj Kastrioti from his early years in Ottoman service to the long afterlife of his image.','Malet përreth Krujës u jepnin mbrojtësve një pamje mbi fushën bregdetare. Ekspozita ndjek Gjergj Kastriotin nga vitet në shërbimin osman te kujtesa e tij në art.')}</p>
 <p>${tr('The fortress and mountain scenes are modern artistic reconstructions. The landscapes were generated with AI. The rooms are an original 3D design. The red standard is a visual interpretation. The portraits are posthumous.','Kalaja dhe malet janë rindërtime artistike moderne. Peizazhet u krijuan me inteligjencë artificiale. Sallat janë projektim origjinal 3D. Flamuri i kuq është interpretim artistik. Portretet u pikturuan pas vdekjes së Skënderbeut.')}</p>
 <p>${tr('Scroll or use the arrow keys to travel. Choose a work to view it in detail. Escape returns to the exhibition.','Lëviz faqen ose përdor shigjetat për të udhëtuar. Zgjidh një vepër për ta parë nga afër. Tasti Esc të kthen në ekspozitë.')}</p>
 <p>${tr('Designed and developed by Marsel Otska, with love for Skënderbeu.','Dizajnuar dhe zhvilluar nga Marsel Otska, me dashuri për Skënderbeun.')}</p>
 <a href="https://www.britannica.com/biography/Skanderbeg" target="_blank" rel="noopener">Encyclopaedia Britannica · Skanderbeg ↗</a>
 ${exhibits.slice(0,5).map(e=>`<a href="${e.url}" target="_blank" rel="noopener">${e.source} ↗</a>`).join('')}
 <button class="link" id="back">${tr('Chapters','Kapitujt')} ${arrow}</button></div>`)
 el('#back').onclick=menu
}
let query='',year=-1
sheet.addEventListener('close',()=>{sheet.querySelectorAll('audio').forEach(a=>a.pause());sound.hushed=false;sound.mix()})
function archive(back=false){
 focused=false
 if(!back){query='';year=-1}
 openSheet('archive',`<div class="wrap"><div class="eyebrow">${tr('Historical collection','Koleksioni historik')}</div><h2 id="heading">${tr('The Archive','Arkivi')}</h2>
 <input id="search" type="search" autocomplete="off" aria-label="${tr('Search exhibits','Kërko në arkiv')}" placeholder="${tr('Search by title, date or artist','Kërko sipas titullit, datës ose artistit')}">
 <nav class="row years" aria-label="${tr('Timeline','Kronologjia')}">${[tr('All','Të gjitha'),'1405','1443','1444','1450','1468'].map((v,i)=>`<button data-year="${i-1}">${v}</button>`).join('')}</nav>
 <div id="results" aria-live="polite"></div>
 <section id="songs"><h3>${tr('Songs of the eagle','Këngët e shqiponjës')}</h3><p>${tr('Albanian songs of flag and homeland, recorded between 1917 and 1919. They come from the national movement, four and a half centuries after his death, and are not music of his time.','Këngë shqiptare për flamurin dhe atdheun, të regjistruara nga viti 1917 deri në 1919. Vijnë nga lëvizja kombëtare, katër shekuj e gjysmë pas vdekjes së tij, dhe nuk janë muzikë e kohës së tij.')}</p>
 ${songs.map(s=>`<div class="song"><div><strong lang="sq">${s.title}</strong><small>${lang===0?s.en+' · ':''}${s.by}, ${s.year} · <a target="_blank" rel="noopener" href="${s.url}">${s.source} ↗</a></small></div><audio controls preload="none" src="songs/${s.id}.mp3" aria-label="${s.title}"></audio></div>`).join('')}</section></div>`)
 const players=[...sheet.querySelectorAll('audio')]
 players.forEach(a=>{
  a.onplay=()=>{players.forEach(b=>{if(b!==a)b.pause()});sound.hushed=true;sound.mix()}
  a.onpause=()=>{if(players.every(b=>b.paused)){sound.hushed=false;sound.mix()}}
 })
 const input=el<HTMLInputElement>('#search');input.value=query
 function results(){
  const order=[2,3,1,0,4,5],c=chapters[year+1]
  const normalize=(s:string)=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase()
  const records=order.filter(i=>normalize(JSON.stringify(exhibits[i])+' '+['1405 1450','1443','1444','1450 1468','1468','1468'][i]).includes(normalize(query.trim()))&&(year<0||[[0],[1],[2],[3,0],[4,5]][year].includes(i)))
  el('#songs').hidden=year>=0||!!query.trim()
  el('#results').innerHTML=(year<0?'':`<p>${c.text[lang]}</p><button class="link" data-go="${year+1}">${c.title[lang]} ${arrow}</button>`)+`<div class="list archiveList">${records.map(i=>{const e=exhibits[i];return `<button data-study="${i}"><img alt="" src="${e.image}"><span>${e.date}</span>${e.title[lang]}${arrow}</button>`}).join('')}</div>`+(records.length?'':`<p>${tr('No matching exhibits. Try another date or name.','Nuk u gjet asnjë objekt. Provo një datë ose emër tjetër.')}</p>`)
  sheet.querySelectorAll<HTMLButtonElement>('[data-study]').forEach(b=>b.onclick=()=>study(Number(b.dataset.study),true))
  sheet.querySelectorAll<HTMLButtonElement>('[data-year]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.year)===year)))
 }
 input.oninput=()=>{query=input.value;results()}
 sheet.querySelectorAll<HTMLButtonElement>('[data-year]').forEach(b=>b.onclick=()=>{year=Number(b.dataset.year);results()})
 results()
}
function study(i:number,fromArchive=false){
 const e=exhibits[i]
 if(!fromArchive&&i===chapter-1&&!fallback()&&Math.abs(p-chapters[chapter].stop)<.044){zoom=i;focused=true}
 openSheet('study',`<div class="studyWrap"><figure><button class="zoom" aria-pressed="false" aria-label="${tr('Zoom image','Zmadho figurën')}"><img src="${e.image}" alt="${e.alt[lang]}"></button></figure>
 <div><div class="eyebrow">${e.date}</div><h2 id="heading">${e.title[lang]}</h2><p>${e.body[lang]}</p>
 ${i===2?`<div class="map" aria-label="${tr('Schematic locator','Hartë skematike')}"><svg viewBox="0 0 400 190" preserveAspectRatio="none"><path fill="#31392f" stroke="none" d="M0 0H400V190H76L66 162 89 128 53 99 68 70 0 25Z"/><path stroke-dasharray="3 4" d="M140 160L108 120 284 29"/></svg>${places.map(([name],j)=>`<button data-place="${j}" style="left:${[35,27,71][j]}%;top:${[84,63,15][j]}%">${name}</button>`).join('')}</div><p id="place" aria-live="polite"></p>`:''}
 <small><a target="_blank" rel="noopener" href="${e.url}">${e.source} ↗</a> · ${e.license==='PD'?tr('Public domain','Domen publik'):e.license}</small>
 <div class="row">${i===1?`<button class="link" id="compare">${tr('Modern reconstruction','Rindërtim modern')}</button>`:''}
 <button class="link" id="back">${fromArchive?tr('Back to archive','Kthehu në arkiv'):tr('Return to exhibition','Kthehu në ekspozitë')} ${arrow}</button></div></div></div>`)
 el('#back').onclick=()=>fromArchive?archive(true):sheet.close()
 if(i===1)el('#compare').onclick=()=>study(5,fromArchive)
 if(focused&&!reduce.matches)el('.studyWrap').animate([{opacity:0},{opacity:0,offset:.32},{opacity:1}],{duration:900});const z=el('.zoom');z.onclick=()=>{const big=z.classList.toggle('big');z.setAttribute('aria-pressed',String(big));if(big){z.scrollLeft=(z.scrollWidth-z.clientWidth)/2;z.scrollTop=(z.scrollHeight-z.clientHeight)/2}}
 if(i===2){
  const buttons=sheet.querySelectorAll<HTMLButtonElement>('[data-place]')
  buttons.forEach((b,j)=>b.onclick=()=>{el('#place').textContent=places[j][1][lang];buttons.forEach((a,k)=>a.setAttribute('aria-pressed',String(k===j)))})
  buttons[1].click()
 }
}
function translateSound(){
 const on=sound.playing&&!sound.muted
 const label=on?tr('Sound on','Zëri aktiv'):tr('Sound off','Pa zë')
 el('#audio').classList.toggle('playing',on);el('#soundLabel').textContent=label
 el('#audio').setAttribute('aria-label',label);const hear=document.querySelector<HTMLElement>('#hear');if(hear)hear.hidden=on;el('#audio').setAttribute('aria-expanded',String(!panel.hidden))
 panel.innerHTML=`<label class="eyebrow" for="volume">${tr('Volume','Volumi')}</label><input id="volume" type="range" min="0" max="100" value="${sound.volume*100}"><div class="row"><button id="mute">${sound.muted?tr('Unmute','Aktivizo'):tr('Mute','Hesht')}</button><button id="pause">${sound.playing?tr('Pause','Ndalo'):tr('Play','Luaj')}</button></div><button class="link" id="toSongs">${tr('Songs','Këngët')} ${arrow}</button>`
 el('#toSongs').onclick=()=>{panel.hidden=true;archive();el('#songs').scrollIntoView()}
 el<HTMLInputElement>('#volume').oninput=e=>{sound.volume=+(e.target as HTMLInputElement).value/100;sound.mix()}
 el('#mute').onclick=()=>{sound.muted=!sound.muted;sound.mix();translateSound();el('#mute').focus()}
 el('#pause').onclick=()=>{if(sound.playing)sound.pause();else sound.start();translateSound();el('#pause').focus()}
}
el('#audio').onclick=()=>{
 if(!sound.playing){sound.start();sound.move(p);panel.hidden=false}
 else if(panel.hidden){sound.muted=false;panel.hidden=false;sound.mix()}
 else {sound.pause();panel.hidden=true}
 translateSound()
}
document.addEventListener('click',e=>{
 const t=e.target as Element
 if(!panel.hidden&&!e.composedPath().some(n=>n===panel||n===el('#audio'))){panel.hidden=true;el('#audio').setAttribute('aria-expanded','false')}
 const nav=t.closest<HTMLElement>('[data-go]');if(nav)go(+nav.dataset.go!)
})
el('#full').hidden=!document.fullscreenEnabled
el('#full').onclick=()=>{if(document.fullscreenElement)void document.exitFullscreen();else void document.documentElement.requestFullscreen().catch(()=>{el('#full').hidden=true})}
el('#menu').onclick=el('#index').onclick=menu
el('#archive').onclick=()=>archive()
el('#home').onclick=()=>go(0)
el('#next').onclick=()=>go((chapter+1)%6)
addEventListener('keydown',e=>{
 if(sheet.open)return
 if(e.key==='Escape'){panel.hidden=true;el('#audio').setAttribute('aria-expanded','false')}
 if(e.target instanceof HTMLInputElement||e.metaKey||e.ctrlKey||e.altKey)return
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();go(Math.min(5,Math.max(0,chapter+(e.key==='ArrowRight'?1:-1))))}
})
const canvas=el<HTMLCanvasElement>('#world')
let busy=false
function failure(){failed=true;invalid=true;canvas.hidden=true;stage.dataset.mode='fallback'}
async function configure(){
 invalid=true
 if(failed||narrow.matches||manualStill||reduce.matches||busy)return
 if(world){world.resize();return}
 busy=true
 try{
  if(!canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'}))return failure()
  const {World}=await import('./World')
  world=new World(canvas,failure,i=>{if(!sheet.open&&chapter===i+1)study(i)})
  await world.init();invalid=true
 }catch{failure()}finally{busy=false}
}
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
function tick(time:number,ms:number){
 const alpha=1-Math.exp(-Math.min(ms,100)/110)
 p=reduce.matches||manualStill?target:p+(target-p)*alpha
 if(Math.abs(p-target)<.00004)p=target
 const diff=Number(focused)-focus;focus=Math.abs(diff)<.001?Number(focused):focus+diff*alpha*.66
 const still=fallback()
 if(!invalid&&p===lastRender&&Math.abs(diff)<.001&&stage.dataset.mode===(still?'fallback':'webgl'))return
 lastRender=p
 stage.dataset.progress=p.toFixed(5)
 const i=chapters.reduce((n,c,j)=>p>=c.start-.000001?j:n,0)
 if(chapter!==i)show(i)
 const arrival=still?Number(!i):1-clamp((p-.056)/.042)
 stage.dataset.mode=still?'fallback':'webgl'
 canvas.hidden=still||arrival===1
 const poster=el('#still')
 poster.hidden=!still||!i
 if(!poster.hidden)poster.style.backgroundImage='url(art/'+(i===5?'horizon':'room-'+(i-1))+'.webp)'
 el('#arrival').style.opacity=String(arrival)
 if(arrival)el('#arrival img').style.transform=still?'none':`scale(${1+p*2.35})`
 el('#title').style.opacity=String(still?Number(!i):1-clamp((p-.018)/.028))
 el('#title').hidden=!!i
 const prologue=el('#prologue')
 prologue.hidden=still||i!==0||p<.047
 prologue.style.opacity=String(Math.min(clamp((p-.047)/.019),clamp((.12-p)/.015)))
 el('#veil').style.opacity=String(still?0:.72*Math.exp(-((p-.078)**2)/.00016))
 el('#track i').style.width=(100*(1+5*p)/6)+'%'
 stage.style.setProperty('--shade',i?'1':'0')
 if(!still&&!canvas.hidden)world!.render(p,focus,zoom,time)
 sound.move(p);invalid=false
}
translate()
ScrollTrigger.create({trigger:'#route',start:'top top',end:'bottom bottom',onUpdate:self=>target=self.progress,onRefresh:()=>{target=pct();invalid=true}})
gsap.ticker.add(tick)
reduce.onchange=narrow.onchange=configure
addEventListener('resize',()=>{world?.resize();invalid=true})
addEventListener('pageshow',()=>{p=target=pct();invalid=true})
addEventListener('pagehide',e=>{if(!e.persisted){world?.dispose();void sound.ctx?.close()}})
void configure()
