import {chromium} from 'playwright'
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const page=await b.newPage({viewport:{width:1440,height:900}})
page.on('pageerror',console.error)
page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,350))})
await page.goto('http://localhost:5187',{waitUntil:'networkidle'})
console.log(await page.locator('#stage').evaluate(e=>e.dataset.mode))
for(const [w,h,p] of [[1440,900,0],[1440,900,.36],[1440,900,.52],[1440,900,.88],[1440,900,.12],[390,844,0],[390,844,.36],[768,1024,0],[1024,768,0]]){
 await page.setViewportSize({width:w,height:h})
 await page.evaluate(p=>window.scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*p),p)
 await page.waitForTimeout(1150)
 await page.screenshot({path:'/tmp/test-'+w+'-'+p+'.jpg',quality:90})
}
await b.close()
