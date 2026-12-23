import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const url=process.env.MUSEUM_URL??'http://localhost:5187'
const b=await chromium.launch({channel:process.env.CHANNEL||'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const tests=[],errors=[],metrics=[]
const check=(condition,name)=>{assert.ok(condition,name);tests.push(name);console.log('PASS',name)}
async function open(width=1440,height=900,mode=''){
 const page=await b.newPage({viewport:{width,height},reducedMotion:mode==='reduce'?'reduce':'no-preference',hasTouch:width<600})
 page.on('pageerror',e=>errors.push(String(e)))
 page.on('console',m=>{if(m.type()==='error'&&mode!=='failure')errors.push(m.text().slice(0,350))})
 if(mode==='nowebgl')await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl2'?null:get.call(this,type,...args)}})
 if(mode==='failure')await page.route('**/bay-0.glb',r=>r.abort())
 await page.addInitScript(()=>{
  window.qa={lcp:0,cls:0,longestEvent:0,frames:[]}
  for(const [type,cb]of [['largest-contentful-paint',e=>qa.lcp=e.startTime],['layout-shift',e=>{if(!e.hadRecentInput)qa.cls+=e.value}],['event',e=>qa.longestEvent=Math.max(qa.longestEvent,e.duration)]]){
   new PerformanceObserver(l=>l.getEntries().forEach(cb)).observe({type,buffered:true,durationThreshold:16})
  }
 })
 await page.goto(url+(mode==='cinema'?'?quality=cinema':''),{waitUntil:'networkidle'})
 await page.evaluate(()=>document.fonts.ready)
 if(width>900&&!['reduce','nowebgl','failure'].includes(mode))await page.waitForSelector('#stage[data-mode="webgl"]',{timeout:25000})
 return page
}
async function seek(page,p){
 await page.evaluate(p=>window.scrollTo({top:(document.documentElement.scrollHeight-innerHeight)*p,behavior:'instant'}),p)
 await page.waitForFunction(p=>Math.abs(Number(document.querySelector('#stage').dataset.progress)-p)<.00015,p,{timeout:16000})
 await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.playState==='running'&&a.effect.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{}))))
}
async function capture(page,file){
 await page.screenshot({path:'qa/'+file+'.jpg',quality:90,timeout:18000})
}
async function profile(page,width){
 await seek(page,.15)
 const m=await page.evaluate(async()=>{
  const canvas=document.querySelector('canvas'),gl=canvas.getContext('webgl2'),ext=gl?.getExtension('WEBGL_debug_renderer_info')
  const gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'still'
  const start=performance.now(),frames=[];let last=start
  await new Promise(resolve=>{function tick(t){const u=Math.min(1,(t-start)/2500);if(t>last)frames.push(t-last);last=t;scrollTo(0,(.15+.16*u)*(document.documentElement.scrollHeight-innerHeight));if(u<1)requestAnimationFrame(tick);else resolve()}requestAnimationFrame(tick)})
  frames.sort((a,b)=>a-b)
  return {...window.qa,frames:frames.length,gpu,medianMs:frames[Math.floor(frames.length*.5)],p95Ms:frames[Math.floor(frames.length*.95)],fps:frames.length*1000/(last-start),transfer:performance.getEntriesByType('resource').reduce((a,e)=>a+e.transferSize,0)}
 })
 metrics.push({width,...m});console.log('PROFILE',width,m.fps)
}
async function interactions(){
 const page=await open()
 page.setDefaultTimeout(7500)
 const click=s=>page.locator(s).first().click()
 const key=k=>page.keyboard.press(k)
 check(await page.locator('#soundLabel').innerText()==='SOUND OFF','Audio is opt-in')
 await click('#langs button[lang=sq]');check(await page.locator('html').getAttribute('lang')==='sq','Albanian language')
 await click('#langs button[lang=en]');await key('Tab')
 check(await page.evaluate(()=>document.activeElement.tagName==='BUTTON'),'Keyboard focus')
 await click('#menu');await click('#sheet [data-go="2"]');await seek(page,.36);await capture(page,'raw')
 await page.mouse.click(1050,390);await page.waitForSelector('dialog[open]')
 check(await page.locator('#heading').textContent()==='Portrait of Skënderbeu','Raycast selects portrait')
 await click('.zoom');await key('Escape');check(await page.locator('dialog').isVisible(),'Escape exits magnification first')
 await click('#compare');check((await page.locator('#heading').textContent()).includes('reconstruction'),'Modern reconstruction disclosed')
 await key('Escape');await page.waitForTimeout(650)
 check(Math.abs(await page.evaluate(()=>scrollY/(document.documentElement.scrollHeight-innerHeight))-.36)<.001,'Study returns to prior scroll position')
 await page.mouse.move(1020,400);await page.mouse.down();await page.mouse.move(1100,410);await page.mouse.up()
 check(!await page.locator('dialog').isVisible(),'Drag does not select')
 await click('#archive');await page.fill('#search','no example');check(await page.locator('#results p').isVisible(),'Empty search')
 await page.fill('#search','pareto');await click('[data-study="2"]');await click('[data-place="2"]')
 check((await page.locator('#place').innerText()).includes('Niš'),'Interactive map changes place')
 await click('#back');check(await page.inputValue('#search')==='pareto','Preserve search on return')
 await page.fill('#search','');await click('[data-year="2"]');check((await page.locator('#results p').textContent()).includes('Lezhë'),'Timeline changes year')
 await key('Escape');await click('#audio');await page.locator('#volume').fill('24');await click('#mute')
 check((await page.locator('#soundLabel').innerText())==='SOUND OFF','Mute and volume')
 await click('#mute');await click('#pause');check(await page.locator('#pause').innerText()==='PLAY','Pause')
 await key('Escape');await click('#menu');await click('#motion');await page.waitForSelector('#stage[data-mode=fallback]');await click('#menu');await click('#motion');await page.waitForSelector('#stage[data-mode=webgl]')
 tests.push('Manual still view and resume')
 await profile(page,1440);await page.close()
 for(const mode of ['nowebgl','failure','reduce','cinema']){
  const page=await open(1440,900,mode)
  await seek(page,.36)
  const expected=mode==='cinema'?'webgl':'fallback'
  check(await page.locator('#stage').getAttribute('data-mode')===expected,mode+' renderer')
  await capture(page,mode);await page.click('#inspect');check(await page.locator('#heading').isVisible(),mode+' study')
  await page.keyboard.press('Escape');await page.close()
 }
 const phone=await open(390,844)
 await phone.tap('#next');await phone.waitForSelector('#stage[data-chapter="1"]');await phone.tap('#inspect')
 check(await phone.locator('#heading').isVisible(),'Touch opens study');await phone.tap('.close')
 await profile(phone,390);await phone.close()
}
async function matrix(){
 const bounds=[0,.12,.28,.44,.60,.8,1]
 for(const [w,h] of [[1920,1080],[1440,900],[1024,768],[768,1024],[390,844]]){
  const page=await open(w,h);await fs.mkdir('qa/'+w,{recursive:true})
  for(let i=0;i<6;i++)for(const [part,p] of [['start',bounds[i]+(i?.0004:0)],['middle',(bounds[i]+bounds[i+1])/2],['end',bounds[i+1]-(i===5?0:.0004)]]){
   await seek(page,p)
   const result=await page.evaluate(()=>{
    const r=document.querySelector('#label').getBoundingClientRect()
    return [document.querySelector('#stage').dataset.chapter,document.documentElement.scrollWidth<=innerWidth, r.bottom<=innerHeight+1&&r.top>=-1]
   })
   assert.equal(result[0],String(i),[w,i,part,p,'chapter',result])
   assert.ok(result[1]&&result[2],[w,i,part,'overflow',result])
   await capture(page,w+'/'+(i+1)+'-'+part)
  }
  console.log('CAPTURED',w);await page.close()
 }
}
try{
 if(!process.argv.includes('--captures'))await interactions()
 if(!process.argv.includes('--checks'))await matrix()
 check(errors.length===0,'No unexpected browser errors')
}finally{
 console.log('ERRORS',errors.slice(0,6))
 await fs.writeFile('qa/'+(process.argv.includes('--captures')?'matrix':'checks')+'.json',JSON.stringify({tests,errors,metrics,browser:b.version()},null,2))
 await b.close()
}
