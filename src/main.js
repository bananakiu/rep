import {$,escape as e,icon,icons,pressed,text,tell,storeItem,readItem} from './ui/base.js'
import {readRoute,hashFor} from './ui/route.js'
import {createLibrary} from './ui/library.js'
import {renderNotes,letter,modes,partName,groupOf} from './ui/notes.js'
import {setupSheets} from './ui/sheets.js'
import {transport} from './ui/transport.js'
import {metadata} from './scene/assets.js'
import {createViewport} from './scene/viewport.js'
import {byId,familyByKey,roleOf} from './data/exercises.js'
import {groupForBase} from './data/muscles.js'

const data=metadata()
const bases=new Map(data.structures.map(x=>[x.base,x]))
const contents=id=>JSON.parse($(id).textContent)
const stills=contents('stills'),maps=contents('maps')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const compact=matchMedia('(max-width:860px)')
const initial=readRoute(location.hash||document.body.dataset.view||'',bases)
const stored=readItem('saved',[])
const s={
  maps,a:initial.a,b:initial.b,tab:initial.tab,ratio:initial.ratio,playing:!initial.hold&&!reduced.matches,
  canPlay:false,fallback:false,changed:false,pins:[],pinnedAt:null,
  saved:Array.isArray(stored)?[...new Set(stored.filter(id=>typeof id==='string'&&Object.hasOwn(byId,id)))]:[],
  settings:{mode:'roles',muscle:initial.muscle,filter:null,isolate:false,colorblind:!!readItem('colorblind',false),
    setup:!!readItem('setup',true),labels:!!readItem('labels',true),angles:initial.tab==='motion',comparing:!!initial.b},
}
const settings=s.settings
const viewport=createViewport({
  data,stills,
  onPick:hit=>{
    if(!hit){if(settings.muscle||settings.filter)clear();return}
    const key=groupForBase.get(hit.base)||'@'+hit.base
    inspect(key)
  },
  onCamera:yaw=>{
    for(const el of $('presets').children)pressed(el,yaw===+el.dataset.yaw)
  },
  onLost:()=>{
    s.canPlay=false
    s.fallback=true
    if(s.tab==='motion')s.tab='muscles'
    settings.angles=false
    settings.filter=null
    settings.isolate=false
    document.documentElement.classList.remove('alternate')
    $('offlineNote').hidden=false
    clock.play(false)
    renderNotes(s,bases,viewport)
  },
})
const clock=transport(s,viewport)
const library=createLibrary({state:s,bases,stills,maps,choose,inspect,bookmark,
  loadPair:(a,b)=>setPair(a,b,{tab:'muscles',ratio:.29})})
const sheets=setupSheets({s,bases,data,viewport,stills,notices:contents('notices'),preference})
icons()
if(!/Mac|iPhone|iPad/.test(navigator.platform))text($('mod'),'Ctrl K')
let previousHash=location.hash
function route(push=false){
  const next=hashFor(s)
  if(next===previousHash)return
  try{
    history[push?'pushState':'replaceState'](null,'',next)
    previousHash=next
  }catch{} // Embedded sandboxes can block writing to location.
}
function goTop(){
  if(compact.matches&&!$('work').classList.contains('expanded'))window.scrollTo({top:0,behavior:'instant'})
}
function markSaved(){
  const saved=s.saved.includes(s.a.id)
  text($('saveCount'),String(s.saved.length))
  $('saveCount').hidden=!s.saved.length
  $('saveOne').title=saved?'Remove from saved':'Save exercise'
  $('saveOne').setAttribute('aria-label',$('saveOne').title)
  pressed($('saveOne'),saved)
}
function bookmark(id){
  const removed=s.saved.includes(id)
  s.saved=removed?s.saved.filter(k=>k!==id):[id,...s.saved]
  const ok=storeItem('saved',s.saved)
  markSaved()
  if(!$('library').open)tell(!ok?'Storage unavailable. This change lasts until reload.':removed?'Removed from saved':'Saved in this browser')
}
function visibleVariation(){
  const active=$('variants').querySelector('[aria-pressed="true"]')
  if(!active||s.b)return
  const list=$('variants')
  const left=active.getBoundingClientRect().left-list.getBoundingClientRect().left
  if(left<4||left+active.offsetWidth>list.clientWidth-4){
    list.scrollLeft+=left+active.offsetWidth/2-list.clientWidth/2
  }
}
function headers() {
  const {a,b}=s
  $('singleHead').hidden=!!b
  $('doubleHead').hidden=!b
  $('work').classList.toggle('comparing',!!b)
  document.title=(b?a.name+' vs '+b.name:a.name)+' | Rep'
  if(!b) {
    $('kicker').innerHTML=e(a.region)+'<i>/</i>'+e(a.equipment)
    const heading=(a.family==='core'||a.family==='inverted'||a.full?.includes('Chin-up')||a.id==='thrust-bar'||a.id==='bench-fly'||a.id.startsWith('row-seal')||a.id.startsWith('bench-db'))?a.name.split(' · ')[0]:a.title
    $('title').innerHTML=e(heading)+icon('down',23)
    $('title').setAttribute('aria-label',heading+' · change exercise')
    $('variants').innerHTML=familyByKey[a.family].variations.map(m=>{
      const label=m.short||m.label.replace(' incline','').replace('Dumbbell fly','Fly').replace(' grip','')
      return '<button data-variant="'+m.id+'" title="'+e(m.name)+'" aria-label="'+e(m.label)+'" aria-pressed="'+(a===m)+'">'+e(label)+'</button>'
    }).join('')
    $('variants').hidden=familyByKey[a.family].variations.length<2
    $('variants').scrollLeft=0
    visibleVariation()
  }else{
    $('pairPickers').innerHTML=[a,b].map((m,i)=>{
      const heading=m.name.split(' · ')
      const name=heading.shift()
      return '<button class="pair-pick" data-slot="'+i+'" aria-label="Change '+(i?'B':'A')+' · '+e(m.name)+'">'+letter(i)+
        '<span><b>'+e(name)+icon('down',17)+'</b><small>'+e(heading[0]||m.equipment)+'</small></span></button>'
    }).join('')
  }
  markSaved()
}
function flags(){
  document.documentElement.classList.toggle('alternate',!s.fallback&&settings.colorblind)
  text($('layerText'),modes[settings.mode])
  $('layersButton').setAttribute('aria-label','Layers · '+modes[settings.mode])
  $('space').classList.toggle('picking',!!(settings.muscle||settings.filter)&&!s.fallback)
  pressed($('labelChip'),settings.labels)
  $('labelChip').hidden=!!s.b||settings.angles||settings.mode!=='roles'
  const check=(el,on)=>{
    pressed(el,on)
    if(on&&!el.querySelector('svg'))el.insertAdjacentHTML('beforeend',icon('check',16))
    if(!on)el.querySelector('svg')?.remove()
  }
  for(const item of $('layers').querySelectorAll('[data-mode]'))check(item,item.dataset.mode===settings.mode)
  check($('gear'),settings.setup)
  check($('labelsToggle'),settings.labels)
  $('labelsToggle').hidden=$('labelChip').hidden
  check($('colorMode'),settings.colorblind)
  const selected=settings.muscle,filter=settings.filter
  $('selectedTools').hidden=!selected&&!filter
  $('selectedTools').innerHTML=!selected&&!filter?'':'<span>'+e(selected?partName(selected,bases):({main:'Main movers',assist:'Assists',brace:'Stabilizers'})[filter])+'</span>'+
    (selected?'<button data-frame>'+icon('frame',15)+'Focus</button><button data-isolate aria-pressed="'+settings.isolate+'">'+icon('eye',15)+'Isolate</button>':'')+
    '<button aria-label="Clear selection" data-clear>'+icon('close',16)+'</button>'
}
function refresh({reset=true,paint=true,write=true}={}){
  flags()
  if(paint)viewport.paint(settings)
  if(s.canPlay)viewport.draw()
  renderNotes(s,bases,viewport,reset)
  if(write)route()
  clock.update()
}
function setPair(a,b=null,{muscle=null,tab=s.tab,ratio=s.ratio,history=true,autoscroll=true}={}){
  if(!a||a===b)return
  s.a=a;s.b=b;s.tab=s.fallback&&tab==='motion'?'muscles':tab
  s.pins=[];s.pinnedAt=null;s.changed=false
  Object.assign(settings,{muscle,filter:null,isolate:false,comparing:!!b,angles:s.tab==='motion'})
  if(muscle)settings.mode='roles'
  headers()
  viewport.setMoves(b?[a,b]:[a],settings)
  clock.seek(ratio,false)
  refresh({paint:false,write:false})
  if(history)route(true)
  if(autoscroll)goTop()
}
function choose(move,slot=0,muscle=null){
  const tab=muscle?'muscles':s.tab
  if(slot&&s.b)setPair(s.a,move,{muscle,tab})
  else setPair(move,s.b,{muscle,tab})
}
function compare(other=byId[s.a.pair]){
  setPair(s.a,other,{tab:'muscles'})
}
function inspect(key){
  if(key===settings.muscle){clear();return}
  s.tab='muscles'
  Object.assign(settings,{muscle:key,isolate:false,filter:null,angles:false,mode:'roles'})
  refresh()
  goTop()
}
function clear(){
  Object.assign(settings,{muscle:null,filter:null,isolate:false})
  refresh()
}
function setTab(tab){
  if(tab==='motion'&&!s.canPlay)return
  s.tab=tab
  settings.angles=tab==='motion'
  if(settings.angles){
    Object.assign(settings,{muscle:null,filter:null,isolate:false})
  }
  refresh()
}
function preference(key){
  settings[key]=!settings[key]
  storeItem(key,settings[key])
  flags()
  viewport.paint(settings)
}
function popup(open){
  $('layers').hidden=!open
  $('layersButton').setAttribute('aria-expanded',String(open))
}
function expand(){
  const on=$('work').classList.toggle('expanded')
  $('expand').innerHTML=icon(on?'shrink':'expand',16)
  $('expand').title=on?'Exit expanded view':'Expand viewer'
  $('expand').setAttribute('aria-label',$('expand').title)
  $('notes').inert=on
  document.querySelector('.header').inert=on
  document.body.style.overflow=on?'hidden':''
  viewport.fit()
}
$('home').onclick=()=>{
  settings.mode='roles'
  setPair(byId['bench-30'],null,{tab:'muscles',ratio:.28})
}
$('title').onclick=$('browse').onclick=()=>library.open()
$('quick').onclick=()=>library.open('exercises',{focus:true})
$('byMuscle').onclick=()=>library.open('muscles')
$('pairs').onclick=()=>library.open('pairs')
$('saved').onclick=()=>library.open('saved')
$('saveOne').onclick=()=>bookmark(s.a.id)
$('startCompare').onclick=()=>compare()
$('exitCompare').onclick=()=>setPair(s.a)
$('swap').onclick=()=>setPair(s.b,s.a,{muscle:settings.muscle})
$('about').onclick=sheets.about
$('export').onclick=sheets.share
$('zoomIn').onclick=()=>viewport.zoom(1.23)
$('zoomOut').onclick=()=>viewport.zoom(1/1.23)
$('reset').onclick=()=>viewport.reset()
$('expand').onclick=expand
$('layersButton').onclick=()=>popup($('layers').hidden)
$('gear').onclick=()=>preference('setup')
$('colorMode').onclick=()=>preference('colorblind')
$('labelChip').onclick=$('labelsToggle').onclick=()=>preference('labels')
$('angleButton').onclick=()=>{
  setTab(s.tab==='motion'?'muscles':'motion')
  if(!compact.matches)return
  if(s.tab==='motion'&&!$('work').classList.contains('expanded'))$('transport').scrollIntoView({block:'start'})
}
document.addEventListener('pointerdown',ev=>{
  if(!ev.target.closest('.popup-wrap'))popup(false)
})
for(const dialog of document.querySelectorAll('dialog')){
  dialog.addEventListener('click',ev=>{
    if(ev.target.closest('[data-dismiss]'))dialog.close()
    if(ev.target!==dialog)return
    const r=dialog.getBoundingClientRect()
    if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)dialog.close()
  })
}
document.addEventListener('click',ev=>{
  const el=ev.target.closest('button')
  if(!el||el.closest('dialog'))return
  const d=el.dataset
  if(d.variant){
    const keep=settings.muscle&&roleOf(byId[d.variant],groupOf(settings.muscle))
    choose(byId[d.variant],0,keep?settings.muscle:null)
    if(ev.detail===0)$('variants').querySelector('[aria-pressed="true"]')?.focus({preventScroll:true})
  }
  if('yaw' in d)viewport.reset(+d.yaw)
  if('slot' in d)library.open('exercises',{slot:+d.slot})
  if(d.muscle)inspect(d.muscle)
  if(d.tab)setTab(d.tab)
  if(d.mode){
    Object.assign(settings,{mode:d.mode,muscle:null,filter:null,isolate:false})
    popup(false)
    refresh()
  }
  if(d.filter){
    Object.assign(settings,{mode:'roles',filter:settings.filter===d.filter?null:d.filter})
    refresh({reset:false})
  }
  if('clear' in d)clear()
  if('frame' in d&&settings.muscle){
    clock.play(false)
    viewport.draw()
    viewport.frame(settings.muscle)
    goTop()
  }
  if('isolate' in d){
    settings.isolate=!settings.isolate
    refresh({reset:false})
    goTop()
  }
  if(d.find)library.open('exercises',{muscle:d.find})
  if(d.with)compare(byId[d.with])
  if(d.partner)setPair(s.a,byId[d.partner],{tab:'muscles',muscle:settings.muscle})
  if(d.paper){
    setTab('research')
    const section=$('paper-'+d.paper)
    if(section) {
      section.scrollIntoView({behavior:'instant',block:'start'})
      section.tabIndex=-1
      section.focus({preventScroll:true})
    }
  }
  if('changes' in d){
    s.changed=!s.changed
    refresh({reset:false,paint:false})
  }
  if('pin' in d&&s.canPlay){
    clock.play(false)
    viewport.draw()
    s.pins=viewport.pin()
    s.pinnedAt=s.pins.length?s.ratio:null
    refresh({reset:false,paint:false})
  }
})

document.addEventListener('keydown',ev=>{
  if(ev.defaultPrevented||ev.isComposing)return
  const dialog=document.querySelector('dialog[open]')
  const search=(ev.metaKey||ev.ctrlKey)&&ev.key.toLowerCase()==='k'
  if(search){
    ev.preventDefault()
    if(dialog===$('library'))$('find').focus()
    else if(!dialog)library.open('exercises',{focus:true})
    return
  }
  if(dialog||ev.altKey||ev.ctrlKey||ev.metaKey||ev.target.closest('select,textarea,input,[contenteditable]'))return
  if(ev.key==='Escape'){
    if(!$('layers').hidden){popup(false);$('layersButton').focus()}
    else if($('work').classList.contains('expanded'))expand()
    else if(settings.muscle||settings.filter)clear()
    else if(s.b)setPair(s.a)
  }else if(ev.key==='/'){
    ev.preventDefault()
    library.open('exercises',{focus:true})
  }else if(ev.key.toLowerCase()==='c'){
    if(s.b)setPair(s.a)
    else compare()
  }else if(ev.key.toLowerCase()==='f'&&s.canPlay)expand()
  else if(ev.code==='Space'&&s.canPlay&&(!ev.target.closest('button')||!ev.target.matches(':focus-visible'))){
    ev.preventDefault()
    clock.play(!s.playing)
  }else if(s.canPlay&&['ArrowLeft','ArrowRight'].includes(ev.key)){
    ev.preventDefault()
    clock.seek(s.ratio+(ev.key==='ArrowLeft'?-1:1)*(ev.shiftKey?.1:.02))
  }
})
window.addEventListener('hashchange',()=>{
  if(location.hash===previousHash)return
  const next=readRoute(location.hash,bases)
  previousHash=location.hash
  if(next.hold)clock.play(false)
  setPair(next.a,next.b,{...next,history:false})
})
reduced.addEventListener('change',event=>{if(event.matches)clock.play(false)})
const smallScreen=matchMedia('(max-width:570px)')
function sizeControls(){
  const tools=$('cameraTools')
  if(smallScreen.matches)$('stageTools').append(tools)
  else $('space').insertBefore(tools,$('selectedTools'))
  visibleVariation()
  viewport.fit()
}
smallScreen.addEventListener('change',sizeControls)
sizeControls()
window.addEventListener('resize',()=>{visibleVariation();viewport.fit()})
setPair(s.a,s.b,{...initial,history:false,autoscroll:false})
viewport.start().then(()=>{
  s.canPlay=viewport.available()
  refresh({paint:false,write:false})
  document.body.dataset.rep=s.canPlay?'ready':'stills'
})
