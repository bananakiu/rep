// Render reproducible local thumbnails or pose sheets without a web server.
import {chromium} from 'playwright'
import {writeFileSync,mkdirSync,mkdtempSync,rmSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {tmpdir} from 'node:os'
import {models,script} from './common.js'
const [folder,pattern='.',width='448',height='360',samples='.43',angles='auto',mode='roles']=process.argv.slice(2)
if(!folder)throw Error('Specify a folder for WebP frames')
mkdirSync(folder,{recursive:true})
const work=mkdtempSync(resolve(tmpdir(),'poses-'))
const target=resolve(work,'index.html')
writeFileSync(target,'<!DOCTYPE html><html><body>'+models()+'<script>'+await script('tests/render-main.js')+'</script></body></html>')
const channel=process.env.REP_BROWSER||(!existsSync(chromium.executablePath())?'chrome':undefined)
const browser=await chromium.launch({channel,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({offline:true})
 page.on('pageerror',x=>console.error(x.message))
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,450))})
 await page.goto(pathToFileURL(target).href+(mode==='muscles'?'#muscles':''))
 await page.waitForFunction(()=>window.entries)
 const list=await page.evaluate(()=>window.entries)
 const patternRegex=new RegExp(pattern)
 const poster=process.argv.includes('--transparent')
 for(let i=0;i<list.length;i++){
  const id=list[i]
  if(!patternRegex.test(id))continue
  for(const aim of angles.split(',')){
   const [yaw,pitch]=aim==='auto'?[null,null]:aim.split(':').map(Number)
   for(const frame of samples.split(',')) {
    const u=frame==='preview'?(id==='side-bend'?.245:id.startsWith('bench-')?.284:id.startsWith('curl-')?.252:id.startsWith('push-')?.258:.348):+frame
    const data=await page.evaluate(args=>window.draw(...args),[i,u,+width,+height,mode,yaw,pitch,poster])
    const out=resolve(folder,id+(samples.includes(',')?'-'+frame:'')+(angles.includes(',')?'-'+aim:'')+'.webp')
    writeFileSync(out,Buffer.from(data.split(',')[1],'base64'))
   }
  }
  console.log('Rendered',id)
 }
}finally{
 await browser.close()
 rmSync(work,{recursive:true})
}

