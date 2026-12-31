// Offline end-to-end checks. These open only the built local file.
// Pass a directory to retain screenshots and example exports outside the build.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {existsSync,mkdirSync,readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {exercises} from '../src/data/exercises.js'
import {muscles} from '../src/data/muscles.js'
import {contrasts} from '../src/data/contrast.js'
import {path} from '../scripts/common.js'

const keep=!!process.argv[2],out=keep?resolve(process.argv[2]):mkdtempSync(join(tmpdir(),'rep-check-'))
mkdirSync(out,{recursive:true})
const entry=pathToFileURL(path('dist/index.html')).href
const errors=[],network=[]
const channel=process.env.REP_BROWSER||(!existsSync(chromium.executablePath())?'chrome':undefined)
const browser=await chromium.launch({channel,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
async function open(width=1320,height=853,hash='',opts={}){
  const p=await browser.newPage({offline:true,viewport:{width,height},deviceScaleFactor:1,
    reducedMotion:opts.play?'no-preference':'reduce',isMobile:!!opts.mobile,hasTouch:!!opts.mobile,
    acceptDownloads:true})
  p.setDefaultTimeout(9000)
  p.on('pageerror',error=>errors.push(error.message))
  p.on('request',r=>{if(/^https?:/i.test(r.url()))network.push(r.url())})
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))})
  if(opts.still)await p.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl2'?null:get.call(this,type,...args)}
  })
  await p.goto((opts.entry||entry)+'#'+hash)
  await ready(p,opts.still)
  return p
}
async function ready(p,still=false){
  await p.waitForFunction(()=>document.body.dataset.rep)
  assert.equal(await p.getAttribute('body','data-rep'),still?'stills':'ready')
  await p.evaluate(()=>document.fonts.ready)
}
async function shot(p,file,fullPage=false) {
  if(!keep)return
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
  await p.screenshot({path:join(out,file+'.png'),fullPage})
}
const button=(p,selector)=>p.locator(selector).first().click()
async function scrub(p,u){
  await p.locator('#scrub').evaluate((el,n)=>{
    el.value=String(n);el.dispatchEvent(new Event('input',{bubbles:true}))
  },u)
}
async function cleanLayout(p,where){
  const result=await p.evaluate(()=>{
    const problems=[]
    if(document.documentElement.scrollWidth>innerWidth+1)problems.push('horizontal document overflow')
    for(const sel of ['.header','.top','.stage-tools','#transport','#angleButton','#tabs','#libFilters','#library','#notes','#noteBody','#results','.pair-grid']){
      const el=document.querySelector(sel)
      if(el?.clientWidth&&el.scrollWidth>el.clientWidth+1)problems.push(sel+' too wide '+el.scrollWidth+' / '+el.clientWidth)
    }
    const space=document.getElementById('space')
    if(space.clientHeight<140)problems.push('small canvas '+space.clientHeight)
    return problems
  })
  assert.deepEqual(result,[],where+' / '+result.join(' '))
}
async function download(p,what,name){
  await button(p,'#export')
  const request=p.waitForEvent('download')
  await button(p,'[data-choice='+what+']')
  const item=await request
  const dest=join(out,name)
  await item.saveAs(dest)
  await item.delete()
  return dest
}
async function checkButtonContrast(p,selector){
  const b=p.locator(selector)
  await b.hover()
  await p.waitForTimeout(160)
  const ratio=await b.evaluate(el=>{
    const css=getComputedStyle(el)
    function luminance(color){
      const [r,g,b,a=1]=color.match(/[0-9.]+/g).map(Number)
      if(a<1)return NaN
      const [x,y,z]=[r,g,b].map(c=>c/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4)
      return .2126*x+.7152*y+.0722*z
    }
    const a=luminance(css.color),b=luminance(css.backgroundColor)
    return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)
  })
  assert.ok(ratio>=4.5,selector+' active hover contrast '+ratio)
}
async function desktop(){
  const p=await open()
  assert.equal(await p.getAttribute('#play','aria-label'),'Play')
  assert.match(await p.innerText('#noteBody'),/upper chest signal/i)
  assert.ok(await p.locator('#port0 .callout').count()>=2)
  await cleanLayout(p,'opening')
  await scrub(p,185)
  await shot(p,'home')
  await checkButtonContrast(p,'#variants button[aria-pressed=true]')
  const high=Number.parseInt(await p.innerText('#currentAngle'))
  await scrub(p,444)
  assert.ok(Number.parseInt(await p.innerText('#currentAngle'))>high+15)
  await button(p,'.callout[data-muscle=triceps]')
  assert.equal(await p.innerText('#noteBody h2'),'Triceps')
  assert.match(await p.innerText('.what-row p'),/straighten the elbows/i)
  assert.match(await p.innerText('.what-row p'),/incline/i)
  await button(p,'#selectedTools [data-isolate]')
  assert.equal(await p.getAttribute('#selectedTools [data-isolate]','aria-pressed'),'true')
  await checkButtonContrast(p,'#selectedTools [data-isolate]')
  await button(p,'#selectedTools [data-frame]')
  await shot(p,'triceps')
  await button(p,'[data-muscle="@triceps_long"]')
  assert.match(await p.innerText('#noteBody'),/long head/i)
  await button(p,'#noteBody [data-clear]')
  await button(p,'[data-filter=assist]')
  assert.equal(await p.locator('.callout[data-muscle=frontDelt]').count(),1)
  await button(p,'#selectedTools [data-clear]')
  await button(p,'#layersButton')
  await button(p,'[data-mode=skeleton]')
  assert.equal(await p.innerText('#layerText'),'Skeleton')
  await button(p,'#layersButton')
  await button(p,'#gear')
  await button(p,'#colorMode')
  await button(p,'[data-mode=roles]')
  assert.ok(await p.locator('html.alternate').count())
  await button(p,'#layersButton')
  await button(p,'#gear')
  await button(p,'#colorMode')
  await button(p,'#layersButton')
  await button(p,'[data-yaw="90"]')
  assert.equal(await p.getAttribute('[data-yaw="90"]','aria-pressed'),'true')
  const c=await p.locator('#port0').boundingBox()
  await p.mouse.move(c.x+c.width*.34,c.y+c.height*.41)
  await p.mouse.down()
  await p.mouse.move(c.x+c.width*.56,c.y+c.height*.41,{steps:5})
  await p.mouse.up()
  assert.equal(await p.getAttribute('[data-yaw="90"]','aria-pressed'),'false')
  await button(p,'#zoomIn')
  await button(p,'#zoomOut')
  await button(p,'#reset')
  await button(p,'#expand')
  assert.ok(await p.locator('.expanded').count())
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('.expanded').count(),0)
  await button(p,'#saveOne')
  await p.reload()
  await ready(p)
  assert.equal(await p.getAttribute('#saveOne','aria-pressed'),'true')
  await button(p,'#saved')
  assert.equal(await p.locator('.lift').count(),1)
  await button(p,'.card-save')
  assert.ok(await p.locator('.empty').count())
  await p.keyboard.press('Escape')
  await p.keyboard.press('Control+k')
  assert.equal(await p.evaluate(()=>document.activeElement.id),'find')
  await p.fill('#find','RDL')
  await p.keyboard.press('Enter')
  assert.match(p.url(),/dead-romanian/)
  await button(p,'#startCompare')
  assert.match(p.url(),/b=dead-conventional/)
  assert.match(await p.innerText('#noteBody'),/conventional deadlifts/)
  await button(p,'#swap')
  assert.match(p.url(),/a=dead-conventional&b=dead-romanian/)
  const totalRows=await p.locator('button.compare-line').count()
  await button(p,'[data-changes]')
  const limited=await p.locator('button.compare-line').count()
  assert.ok(limited>0&&limited<totalRows)
  assert.equal(await p.locator('button.compare-line[data-muscle=grip]').count(),0)
  await button(p,'[data-slot="1"]')
  await p.fill('#find','bench 30')
  await button(p,'[data-exercise=bench-30]')
  assert.match(await p.innerText('#noteBody'),/No head-to-head study/)
  await button(p,'[data-slot="0"]')
  await p.fill('#find','bench 60')
  await button(p,'[data-exercise=bench-60]')
  await button(p,'#swap')
  await scrub(p,215)
  await shot(p,'bench-pair')
  assert.match(await p.innerText('#noteBody'),/front delts/i)
  assert.equal(await p.locator('button.compare-line[data-muscle=upperChest] .cell').first().innerText().then(s=>s.includes('Peak signal')),true)
  await button(p,'.intro [data-paper]')
  assert.match(await p.innerText('#noteBody'),/Five bench angles/)
  assert.equal(await p.getAttribute('#paper-bench a','href'),'https://pubmed.ncbi.nlm.nih.gov/33049982/')
  await shot(p,'study')
  await button(p,'[data-tab=motion]')
  await scrub(p,60)
  await button(p,'[data-pin]')
  await scrub(p,391)
  assert.match(await p.innerText('#diff0'),/\+[0-9]+°/)
  await shot(p,'kinematics')
  await button(p,'[data-pin]')
  assert.equal(await p.locator('#diff0').count(),0)
  await button(p,'[data-tab=muscles]')
  await scrub(p,202)
  const image=await download(p,'image','comparison.png')
  const bytes=readFileSync(image)
  assert.equal(bytes.toString('ascii',1,4),'PNG')
  assert.equal(bytes.readUInt32BE(16),1680)
  assert.ok(bytes.readUInt32BE(20)>840&&bytes.length>40000)
  const example=await download(p,'view','saved-view.html')
  const html=readFileSync(example,'utf8')
  assert.ok(!html.includes(entry)&&!html.includes('file:///Users/'))
  const saved=await open(985,690,'',{entry:pathToFileURL(example).href})
  assert.equal(await saved.inputValue('#scrub'),'202')
  assert.match(await saved.innerText('#pairPickers'),/60° incline/)
  await saved.close()
  await button(p,'#exitCompare')
  await button(p,'[data-variant=bench-fly]')
  await button(p,'.part-row[data-muscle=triceps]')
  assert.match(await p.innerText('#noteBody'),/little active straightening/)
  await button(p,'[data-find=triceps]')
  await p.selectOption('[data-option=role]','main')
  await p.selectOption('[data-option=equipment]','Cable')
  assert.equal(await p.locator('[data-exercise=tri-overhead]').count(),1)
  assert.equal(await p.locator('[data-exercise=bench-fly]').count(),0)
  await button(p,'[data-exercise=tri-overhead]')
  assert.match(await p.innerText('#noteBody'),/long head/)
  await button(p,'#byMuscle')
  await p.fill('#find','latissimus dorsi')
  assert.equal(await p.locator('[data-target=lats]').count(),1)
  await button(p,'[data-target=lats]')
  await button(p,'[data-exercise=row-close]')
  await shot(p,'lat-detail')
  await button(p,'#byMuscle')
  await p.fill('#find','clavicle')
  await button(p,'[data-inspect="@clavicle"]')
  assert.equal(await p.innerText('#noteBody h2'),'Collarbone')
  assert.equal(await p.innerText('#noteBody .latin'),'Clavicula')
  await button(p,'#about')
  assert.match(await p.innerText('#sheetBody'),/Robin Neubauer/)
  await p.keyboard.press('Escape')
  await p.close()
  console.log('Desktop · camera, layers, labels, studies, comparison, charts, bookmarks, PNG and saved HTML passed')
}


async function mobile(){
  const p=await open(390,844,'a=bench-30&t=221',{mobile:true})
  await cleanLayout(p,'phone')
  await shot(p,'phone-home',true)
  await button(p,'#browse')
  await p.fill('#find','push-up')
  await cleanLayout(p,'library')
  await shot(p,'phone-library')
  await button(p,'[data-exercise=push-narrow]')
  await p.tap('#startCompare')
  await scrub(p,225)
  await p.waitForSelector('#space.stacked')
  await cleanLayout(p,'phone horizontal pair')
  await shot(p,'phone-pair',true)
  await p.tap('.pair-pick[data-slot="1"]')
  await p.fill('#find','pull neutral')
  await p.tap('[data-exercise=pull-neutral]')
  await p.waitForSelector('#space:not(.stacked)')
  await button(p,'#exitCompare')
  await button(p,'#byMuscle')
  await shot(p,'phone-muscles')
  await p.fill('#find','soleus')
  await button(p,'[data-target=soleus]')
  await button(p,'[data-exercise=calf-seat]')
  assert.match(await p.innerText('#noteBody'),/Soleus/)
  await button(p,'#selectedTools [data-isolate]')
  await shot(p,'phone-soleus',true)
  await button(p,'#selectedTools [data-clear]')
  await button(p,'#startCompare')
  await button(p,'#angleButton')
  await p.tap('[data-pin]')
  await p.tap('[data-chart="0"]')
  assert.match(await p.innerText('#diff0'),/change/)
  await p.tap('[data-tab=muscles]')
  await p.evaluate(()=>scrollTo(0,0))
  for(const [width,height] of [[320,568],[375,740],[430,932],[768,1024],[861,661],[1010,657]]){
    await p.setViewportSize({width,height})
    await cleanLayout(p,'pair at '+width)
  }
  await p.close()
  console.log('Responsive · phone touch, stacked pairs, muscle finder, pinning and small widths passed')
}

async function fallback(){
  const p=await open(400,830,'a=legcurl-seat&b=legcurl-prone',{mobile:true,still:true})
  assert.equal(await p.locator('#ports img').count(),2)
  assert.ok(await p.locator('#transport').isHidden())
  assert.ok(await p.locator('[data-tab=motion]').isHidden())
  assert.match(await p.innerText('#noteBody'),/grew more/)
  await shot(p,'still-comparison')
  await button(p,'#exitCompare')
  await button(p,'[data-variant=legcurl-prone]')
  await button(p,'.part-row[data-muscle=hams]')
  await p.waitForFunction(()=>document.querySelector('.map-still')?.naturalWidth>0)
  await p.waitForFunction(()=>document.querySelector('#port0 img')?.naturalWidth===660)
  await cleanLayout(p,'WebGL fallback')
  await button(p,'[data-tab=research]')
  assert.ok(await p.locator('#paper-legCurl').isVisible())
  await p.close()
  console.log('WebGL disabled · real images, comparison and research still work')
}

async function directory(){
  const p=await open(1260,871,'a=bench-30&t=300')
  await button(p,'#browse')
  await button(p,'[data-library=pairs]')
  assert.equal(await p.locator('.duo').count(),contrasts.length)
  await shot(p,'comparison-directory')
  await p.fill('#find','RDL vs conventional')
  assert.equal(await p.locator('.duo').count(),1)
  await p.press('#find','Enter')
  assert.equal(await p.getAttribute('.intro [data-paper]','data-paper'),'dead')
  await button(p,'#pairs')
  await p.fill('#find','soleus')
  await p.selectOption('[data-option=kind]','growth')
  assert.equal(await p.locator('.duo').count(),1)
  await button(p,'.duo')
  assert.equal(await p.getAttribute('.intro [data-paper]','data-paper'),'calf')
  await button(p,'#pairs')
  await p.selectOption('[data-option=kind]','force')
  assert.ok(await p.locator('.duo').count())
  await p.selectOption('[data-option=region]','Chest')
  assert.ok(await p.locator('[data-pair="push-knees push-standard"]').count())
  await p.fill('#find','nonexistent-exercise-xyz')
  assert.match(await p.innerText('#results'),/No matches/)
  await button(p,'.empty [data-clear-filters]')
  assert.equal(await p.locator('.duo').count(),contrasts.length)
  for(const w of [1024,861,768,502,397,375,360,320]){
    await p.setViewportSize({width:w,height:w>500?780:682})
    await cleanLayout(p,'directory at '+w)
    const ok=await p.evaluate(()=>{const el=document.querySelector('.lib-title');return el.scrollWidth<=el.clientWidth+1})
    assert.ok(ok,'directory tabs overflow at '+w)
  }
  await p.fill('#find','flat vs incline')
  await shot(p,'directory-small')
  await button(p,'[data-pair="bench-db bench-db-45"]')
  assert.equal(await p.getAttribute('.intro [data-paper]','data-paper'),'dbAngles')
  await p.close()
  console.log('Directory · outcome filters, two-sided searches, empty state, 320–1024 px and selection passed')
}
async function targeted(){
  const p=await open(1250,854,'a=bench-30&t=279')
  await button(p,'.part-row[data-muscle=upperChest]')
  assert.ok(await p.locator('.muscle-pairs').count())
  await button(p,'[data-partner=bench-60]')
  assert.equal(await p.innerText('#noteBody h2'),'Upper chest')
  assert.equal(await p.locator('.what-row').count(),2)
  const [firstJob,secondJob]=await p.locator('.what-row p').allTextContents()
  assert.notEqual(firstJob,secondJob)
  assert.match(secondJob,/overhead/)
  assert.match(await p.innerText('.what-row:has(.observed)'),/Peak signal/)
  assert.match(await p.innerText('.insight'),/front delts/)
  await button(p,'#swap')
  assert.equal(await p.locator('.what-row').nth(0).locator('.observed').count(),0)
  assert.equal(await p.locator('.what-row').nth(1).locator('.observed').count(),1)
  await shot(p,'specific-muscle')
  await button(p,'.insight')
  assert.ok(await p.locator('#paper-bench').isVisible())
  await button(p,'[data-tab=muscles]')
  await button(p,'.back[data-clear]')
  await button(p,'.compare-line[data-muscle=cuff]')
  assert.equal(await p.locator('.observed,.insight').count(),0)
  await cleanLayout(p,'muscle on pair')
  await p.close()
  console.log('Muscle detail · switching to a relevant pair, swapping, citation and unmeasured roles passed')
}

async function variations(){
  const p=await open(1240,810,'a=bench-db&b=bench-db-45&t=300')
  assert.match(await p.innerText('#cue'),/higher on the incline/)
  await scrub(p,700)
  assert.match(await p.innerText('#cue'),/disagrees with its abstract/)
  await button(p,'#swap')
  assert.match(await p.innerText('#cue'),/disagrees with its abstract/)
  await shot(p,'phase-result')
  await button(p,'#cue [data-paper=dbAngles]')
  assert.match(await p.innerText('#paper-dbAngles'),/4.5 kg/)
  await button(p,'[data-tab=muscles]')
  await button(p,'#exitCompare')
  await button(p,'[data-variant=bench-decline]')
  await button(p,'#startCompare')
  assert.equal(await p.locator('#cue .phase-link').count(),0)
  await button(p,'#exitCompare')
  await button(p,'[data-variant=bench-30]')
  await button(p,'#startCompare')
  assert.equal(await p.locator('.study-links button').count(),2)
  await button(p,'[data-paper=benchTiming]')
  assert.match(await p.innerText('#paper-benchTiming'),/26%/)
  await button(p,'#exitCompare')
  await button(p,'#browse')
  await p.fill('#find','chest supported rows')
  assert.equal(await p.locator('[data-exercise]').count(),3)
  await button(p,'[data-exercise=row-seal-top]')
  await button(p,'#startCompare')
  await scrub(p,350)
  assert.match(await p.innerText('#noteBody'),/average lat signal/)
  await shot(p,'supported')
  await p.setViewportSize({width:373,height:820})
  await p.waitForSelector('#space.stacked')
  await cleanLayout(p,'supported row pair')
  await shot(p,'supported-phone',true)
  await p.close()
  console.log('Variations · phase-specific findings, second study, search and partial rows passed')
}
async function playback(){
  const p=await open(1380,900,'a=squat-full&b=squat-half',{play:true})
  const before=await p.inputValue('#scrub')
  await p.waitForFunction(v=>document.querySelector('#scrub').value!==v,before)
  await button(p,'#play')
  const paused=await p.inputValue('#scrub')
  await p.waitForTimeout(161)
  assert.equal(await p.inputValue('#scrub'),paused)
  await p.selectOption('#speed','.5')
  await scrub(p,444)
  await button(p,'[data-tab=motion]')
  assert.ok(Number.parseInt(await p.innerText('#degrees0'))>Number.parseInt(await p.innerText('#degrees1'))+35)
  await shot(p,'squat-angles')
  await p.close()
  console.log('Playback · automatic mode, pause, scrub, speed and deep squat angles passed')
}
async function allMovements(){
  const p=await open(1160,735)
  const go=async hash=>{
    await p.evaluate(h=>new Promise(resolve=>{
      if(location.hash===h){resolve();return}
      window.addEventListener('hashchange',()=>requestAnimationFrame(()=>resolve()),{once:true})
      location.hash=h
    }),hash)
  }
  for(const m of exercises){
    await go('#a='+m.id+'&t=334')
    assert.equal(await p.getAttribute('[data-variant][aria-pressed=true]','data-variant'),m.id)
    assert.ok(await p.locator('.role-block').count()>=1)
    assert.match(await p.innerText('#currentAngle'),/^\d+°$/)
    assert.equal(await p.getAttribute('body','data-rep'),'ready')
    await cleanLayout(p,m.id)
  }
  for(const c of contrasts){
    await go('#a='+c.a+'&b='+c.b+'&t=404')
    assert.equal(await p.getAttribute('.intro [data-paper]','data-paper'),c.study)
    assert.equal(await p.locator('.compare-line[data-muscle]').count()>0,true)
    assert.equal(await p.locator('#port1').isVisible(),true)
    await cleanLayout(p,c.study)
  }
  for(const key of Object.keys(muscles)){
    const example=exercises.find(m=>Object.values(m.roles).some(arr=>arr.includes(key)))
    await go('#a='+example.id+'&muscle='+key+'&t=229')
    assert.equal(await p.locator('.intro h2').innerText(),muscles[key].name)
    assert.equal(await p.locator('[data-find]').count(),1)
    await cleanLayout(p,key)
  }
  await p.close()
  console.log('Catalog · '+exercises.length+' movements, '+contrasts.length+' annotated pairs and '+Object.keys(muscles).length+' muscle details opened in 3D')
}

try {
  const cases={desktop,mobile,playback,fallback,variations,directory,targeted,allMovements}
  for(const name of (process.env.REP_CHECK?process.env.REP_CHECK.split(','):Object.keys(cases)))await cases[name]()
  assert.deepEqual(errors,[])
  assert.deepEqual(network,[])
  console.log('Passed with networking disabled, 0 external requests and 0 browser errors')
} catch(err) {
  if(errors.length)console.error('Browser errors:',errors.slice(0,8))
  if(keep){
    const p=browser.contexts()[0]?.pages()[0]
    if(p)await shot(p,'failure').catch(()=>{})
  }
  throw err
} finally {
  await browser.close()
  if(!keep)rmSync(out,{recursive:true,force:true})
}

