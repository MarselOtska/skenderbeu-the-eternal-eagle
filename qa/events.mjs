// Prints every interaction slower than 100 ms, with the element and phase that caused it.
import {chromium} from 'playwright'
const b=await chromium.launch({channel:'chrome',headless:true})
const page=await b.newPage({viewport:{width:1440,height:900}})
await page.addInitScript(()=>{window.slow=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>slow.push({name:e.name,ms:e.duration,wait:Math.round(e.processingStart-e.startTime),run:Math.round(e.processingEnd-e.processingStart),at:Math.round(e.startTime),target:e.target?.id||e.target?.className||e.target?.tagName}))).observe({type:'event',durationThreshold:16})
 new PerformanceObserver(l=>l.getEntries().forEach(e=>slow.push({name:'longtask',ms:Math.round(e.duration),at:Math.round(e.startTime)}))).observe({type:'longtask',buffered:true})})
await page.goto(process.env.MUSEUM_URL??'http://localhost:5187',{waitUntil:'networkidle'})
const ready=()=>page.waitForSelector('#stage[data-mode="webgl"]',{timeout:25000})
await ready();await page.waitForTimeout(+(process.argv[2]??0))
for(const s of ['#langs button[lang=sq]','#langs button[lang=en]','#menu','#sheet [data-go="2"]']){await page.locator(s).first().click();await page.waitForTimeout(400)}
await page.waitForTimeout(2500)
await page.click('#inspect');await page.waitForTimeout(1200);await page.click('.zoom');await page.waitForTimeout(400);await page.click('.zoom');await page.click('.close');await page.waitForTimeout(500)
await page.click('#audio');await page.waitForTimeout(400);await page.click('#mute');await page.waitForTimeout(400)
console.log((await page.evaluate(()=>slow)).filter(e=>e.ms>=100).map(e=>JSON.stringify(e)).join('\n'))
await b.close()
