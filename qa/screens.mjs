// Curated README screenshots. Needs the site running (MUSEUM_URL, default the preview port used by verify.mjs).
import {chromium} from 'playwright'
import sharp from 'sharp'
import fs from 'node:fs/promises'
const out='docs/screenshots/';await fs.mkdir(out,{recursive:true})
const copy=async(from,to)=>sharp(from).jpeg({quality:88,mozjpeg:true}).toFile(out+to)
for(const [a,b] of [['1440/1-start','prologue'],['1440/2-middle','origins'],['1440/3-middle','return'],['1440/4-middle','unification'],['1440/5-middle','legacy'],['1440/6-start','immortality']])await copy('qa/'+a+'.jpg',b+'.jpg')
async function sheet(size,cols,w,h,to){
 const files=[];for(let c=1;c<7;c++)for(const s of ['start','middle','end'])files.push(`qa/${size}/${c}-${s}.jpg`)
 const composite=await Promise.all(files.map(async(f,i)=>({input:await sharp(f).resize(w,h).toBuffer(),left:(i%cols)*(w+8),top:Math.floor(i/cols)*(h+8)})))
 const rows=Math.ceil(files.length/cols)
 await sharp({create:{width:cols*(w+8)-8,height:rows*(h+8)-8,channels:3,background:'#080908'}}).composite(composite).jpeg({quality:84,mozjpeg:true}).toFile(out+to)
}
await sheet(1440,3,640,400,'desktop-sheet.jpg')
await sheet(390,6,260,563,'mobile-sheet.jpg')
const phones=['1-start','3-middle','5-middle','6-middle']
await sharp({create:{width:4*390+3*24,height:844,channels:3,background:'#080908'}}).composite(phones.map((f,i)=>({input:`qa/390/${f}.jpg`,left:i*414,top:0}))).jpeg({quality:88,mozjpeg:true}).toFile(out+'mobile.jpg')
const b=await chromium.launch({channel:process.env.CHANNEL||'chrome'})
const page=await b.newPage({viewport:{width:1440,height:900}})
await page.goto(process.env.MUSEUM_URL??'http://localhost:5187');await page.waitForTimeout(2500)
await page.click('#archive');await page.waitForTimeout(1200)
await page.screenshot({path:out+'archive.jpg',type:'jpeg',quality:88})
await page.keyboard.press('Escape');await page.click('#langs button:nth-of-type(2)')
await page.click('#rail button[data-go="4"]');await page.waitForTimeout(2200)
await page.screenshot({path:out+'legacy-sq.jpg',type:'jpeg',quality:88})
await page.click('#inspect');await page.waitForTimeout(2200)
await page.screenshot({path:out+'study-sq.jpg',type:'jpeg',quality:88})
await b.close()
