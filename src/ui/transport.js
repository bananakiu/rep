import {$,text,icon,pressed} from './base.js'
import {angleNames,updateReadout} from './notes.js'
import {comparison} from '../data/contrast.js'
import {phaseAt} from '../motion/index.js'
import {clamp} from '../motion/math.js'

export function transport(s,viewport){
  let pairNotes
  let lastTime=null,previousKey=null,speed=1
  function play(on){
    s.playing=!!on && !s.fallback
    const name=s.playing?'Pause':'Play'
    $('play').innerHTML=icon(name.toLowerCase(),22)
    $('play').title=name+' (Space)'
    $('play').setAttribute('aria-label',name)
    lastTime=null
  }
  function update(){
    const {ratio:u,a,b}=s
    $('scrub').value=Math.round(u*1000)
    $('scrub').style.setProperty('--pct',(100*u).toFixed(2)+'%')
    const p=phaseAt(a,u)
    const q=b?phaseAt(b,u):null
    const key=[a.id,b?.id,p.label,q?.label].join(' ')
    const mobile=window.innerWidth<571
    if(previousKey!==key){
      previousKey=key
      const phase=q&&p.label!==q.label?p.label+' / '+q.label:p.label
      text($('phase'),phase)
      const cue=$('cue')
      if(b&&(pairNotes?.a!==a||pairNotes?.b!==b)){
        const {phaseFindings,paper}=comparison(a,b)
        pairNotes={a,b,phaseFindings,paper}
      }
      const moment=b&&pairNotes?.phaseFindings?.[a.phases.indexOf(p)]
      if(moment){
        const link=document.createElement('button')
        link.dataset.paper=pairNotes.paper.key
        link.className='phase-link'
        link.textContent='Study ↗'
        link.setAttribute('aria-label','Read this phase finding · '+pairNotes.paper.author)
        cue.replaceChildren(link,document.createTextNode(moment))
      }else{
        text(cue,!b||p.note===q.note?p.note:'A · '+p.label+'    /    B · '+q.label+'    ·    Both follow the same rep progress.')
      }
      $('scrub').setAttribute('aria-label','Repetition progress · '+phase)
    }
    const time=b?Math.round(100*u)+'%':(a.seconds*u).toFixed(1)+(mobile?'s':' / '+a.seconds.toFixed(1)+'s')
    text($('timing'),time)
    const values=viewport.values()
    if(!values.length)return
    text($('currentAngle'),values.map(n=>Math.round(n)+'°').join(' / '))
    const metric=[a,b].filter(Boolean).map(m=>angleNames[m.angle]).join(' / ')
    if($('angleButton').dataset.metric!==metric){
      $('angleButton').title=metric+' · View joint motion'
      $('angleButton').dataset.metric=metric
      $('angleButton').setAttribute('aria-label','Show joint motion · '+metric)
    }
    pressed($('angleButton'),s.tab==='motion')
    updateReadout(s,values)
  }
  function seek(u,pause=true) {
    if(pause&&s.playing)play(false)
    s.ratio=clamp(u,0,1)
    viewport.seek(s.ratio)
    viewport.draw()
    update()
  }
  function tick(now){
    if(!document.hidden&&viewport.available()){
      if(s.playing&&!document.querySelector('dialog[open]')){
        const elapsed=lastTime?Math.min(.15,(now-lastTime)/1000):0
        const duration=s.b?Math.max(s.a.seconds,s.b.seconds):s.a.seconds
        s.ratio=(s.ratio+speed*elapsed/duration)%1
        viewport.seek(s.ratio)
        viewport.draw()
        update()
      }else viewport.draw()
    }
    lastTime=now
    requestAnimationFrame(tick)
  }
  const onChart=(ev,chart)=>{
    const box=chart.querySelector('svg').getBoundingClientRect()
    seek(((ev.clientX-box.left)*320/box.width-12)/296)
  }
  $('noteBody').addEventListener('pointerdown',ev=>{
    const chart=ev.target.closest('[data-chart]')
    if(!chart||ev.button!==0)return
    chart.setPointerCapture(ev.pointerId)
    onChart(ev,chart)
    chart.onpointermove=move=>{if(chart.hasPointerCapture(move.pointerId))onChart(move,chart)}
  })
  $('play').onclick=()=>play(!s.playing)
  $('speed').onchange=()=>speed=Number($('speed').value)
  $('scrub').oninput=ev=>seek(+ev.target.value/1000)
  $('scrub').onpointerdown=()=>play(false)
  $('scrub').onkeydown=ev=>{
    if(['ArrowLeft','ArrowRight'].includes(ev.key)){
      ev.stopPropagation()
      ev.preventDefault()
      seek(s.ratio+(ev.key==='ArrowRight'?1:-1)*(ev.shiftKey?.1:.02))
    }
  }
  document.addEventListener('visibilitychange',()=>lastTime=null)
  play(s.playing)
  requestAnimationFrame(tick)
  return {play,seek,update}
}
