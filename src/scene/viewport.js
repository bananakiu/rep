import * as T from 'three'
import {createStudio} from './studio.js'
import {loadBody} from './assets.js'
import {takePin,makeOverlay} from './overlay.js'
import {clamp} from '../motion/math.js'
import {$} from '../ui/base.js'

const lowProfile=m=>m.id.startsWith('row-seal')||m.family==='push'||m.family==='bridge'||['abduct-side','abduct-clam','legraise-single','legraise-both'].includes(m.id)||['crunch','plank','plank-knee','plank-side','row-inverted','legcurl-prone'].includes(m.id)

function pointerControls(element,actions) {
  const pointers=new Map()
  let tap=null
  const distance=()=>{
    const [a,b]=pointers.values()
    return Math.hypot(a.x-b.x,a.y-b.y)
  }
  element.addEventListener('pointerdown',e=>{
    if(e.button!==0||e.target.closest('button'))return
    element.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    tap=pointers.size===1?{x:e.clientX,y:e.clientY}:null
  })
  element.addEventListener('pointermove',e=>{
    const previous=pointers.get(e.pointerId)
    if(!previous)return
    const x=e.clientX,y=e.clientY,n=pointers.size
    const before=n===2?distance():0
    pointers.set(e.pointerId,{x,y})
    if(tap && Math.hypot(x-tap.x,y-tap.y)>5)tap=null
    if(n===1)actions.drag((x-previous.x)/element.clientWidth,(y-previous.y)/element.clientHeight)
    if(n===2 && before>3)actions.zoom(clamp(distance()/before,.75,1.25))
  })
  element.addEventListener('pointerup',e=>{
    if(!pointers.delete(e.pointerId))return
    if(tap){
      const b=element.getBoundingClientRect()
      actions.pick(new T.Vector2((e.clientX-b.left)*2/b.width-1,1-(e.clientY-b.top)*2/b.height))
    }
    tap=null
  })
  for(const ev of ['pointercancel','lostpointercapture'])element.addEventListener(ev,e=>{
    if(pointers.delete(e.pointerId))tap=null
  })
  element.addEventListener('wheel',e=>{
    if(!e.deltaY)return
    e.preventDefault()
    actions.zoom(Math.exp(-clamp(e.deltaY,-120,120)*.0026))
  },{passive:false})
  element.onkeydown=e=>{
    if(e.target!==element)return
    const delta={ArrowLeft:[.04,0],ArrowRight:[-.04,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[e.key]
    if(delta){actions.drag(...delta);e.preventDefault()}
  }
}

export function createViewport({data,stills,onPick,onCamera,onLost}){
  const space=$('space'),host=$('world'),ports=[$('port0'),$('port1')]
  const cache=new Map(),actors=[],overlays=ports.map(makeOverlay)
  let gl,body,ratio=0,settings={},moves=[],pins=[],dirty=true,resize=true,loaded=false,failed=false
  let boxes=[],height=0,angles=[]
  function arrange(){
    const stack=moves.length===2&&space.clientWidth<=570&&moves.every(lowProfile)
    space.classList.toggle('stacked',stack)
    ports.forEach((port,i)=>{
      if(stack)port.dataset.letter=i?'B':'A'
      else delete port.dataset.letter
    })
  }
  const each=fn=>{if(loaded)moves.forEach((move,i)=>fn(actors[i],i,move))}
  const invalidate=()=>{dirty=true}
  const fit=()=>{resize=true;invalidate()}
  const setZoom=z=>{
    each(a=>a.cameraState.zoom=clamp(a.cameraState.zoom*z,.58,5))
    fit()
  }
  const reset=(yaw=null)=>{
    each((a,i,m)=>{
      a.resetFocus()
      Object.assign(a.cameraState,{yaw:yaw??(m.side?-m.yaw:m.yaw),pitch:yaw===null?m.elevation:5,zoom:1})
    })
    onCamera(yaw);fit()
  }
  function showFallback(){
    loaded=false
    failed=true
    $('stage').classList.add('static')
    for(const el of ports){el.removeAttribute('tabindex');el.removeAttribute('aria-label')}
    $('loading').hidden=true
    for(const [i,move] of moves.entries()) {
      let img=ports[i].querySelector('img')
      if(!img){img=new Image();ports[i].append(img)}
      img.alt=move.name+' muscle map, still image'
      img.src=stills[move.id]
    }
    onLost()
  }
  function layout(){
    if(!space.clientWidth||!space.clientHeight)return false
    height=space.clientHeight
    const w=space.clientWidth
    arrange()
    boxes=moves.map((_,i)=>{
      const p=ports[i]
      return {x:p.offsetLeft,y:height-p.offsetTop-p.offsetHeight,w:p.offsetWidth,h:p.offsetHeight}
    })
    const density=Math.min(devicePixelRatio||1,2,2200/Math.max(w,height))
    if(gl.getPixelRatio()!==density)gl.setPixelRatio(density)
    if(gl.domElement.width!==Math.floor(w*density)||gl.domElement.height!==Math.floor(height*density))gl.setSize(w,height,false)
    each((actor,i)=>{
      const {w,h}=boxes[i]
      if(overlays[i].sizeKey!==w+'/'+h){
        overlays[i].size(w,h)
        overlays[i].sizeKey=w+'/'+h
      }
      actor.fit(w,h)
    })
    resize=false
    return true
  }
  function draw(force=false){
    if(!loaded||(!dirty&&!force)||!moves.length)return
    if(resize&&!layout())return
    gl.setScissorTest(false)
    gl.clear()
    gl.setScissorTest(true)
    each((actor,i,move)=>{
      actor.seek(ratio)
      const {x,y,w,h}=boxes[i]
      gl.setScissor(x,y,w,h)
      gl.setViewport(x,y,w,h)
      gl.render(actor.scene,actor.camera)
      overlays[i].draw(actor,move,settings,pins[i])
    })
    gl.setScissorTest(false)
    dirty=false
  }
  function paint(next){
    settings=next
    each(a=>a.paint(next))
    fit()
  }
  function setMoves(next,options) {
    moves=next
    settings=options
    pins=[]
    ports[1].hidden=moves.length===1
    arrange()
    moves.forEach((m,i)=>ports[i].setAttribute('aria-label',m.name+'. Drag or use arrow keys to rotate.'))
    if(failed){showFallback();return}
    if(!loaded)return
    angles=moves.map((m,i)=>{
      if(!actors[i])actors[i]=createStudio(body,data,cache)
      return actors[i].load(m)
    })
    paint(settings)
    reset()
  }
  async function start(){
    new ResizeObserver(()=>{if(failed)arrange();else fit()}).observe(space)
    try{
      const canvas=document.createElement('canvas')
      const options={alpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true}
      const context=canvas.getContext('webgl2',options)
      if(!context){showFallback();return}
      gl=new T.WebGLRenderer({canvas,context,...options})
      gl.autoClear=false
      gl.setClearColor(0x000000,0)
      gl.domElement.id='viewer'
      gl.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();showFallback()})
      host.replaceChildren(gl.domElement)
      body=await loadBody()
      loaded=true
      for(let i=0;i<2;i++){
        const port=ports[i]
        port.tabIndex=0
        port.setAttribute('role','group')
        pointerControls(port,{
          drag:(x,y)=>{
            each(a=>{
              const c=a.cameraState
              c.yaw-=195*x
              c.pitch=clamp(c.pitch+116*y,-83,83)
            })
            fit();onCamera(null)
          },
          zoom:setZoom,pick:pt=>{if(actors[i]&&loaded)onPick(actors[i].pick(pt))}
        })
      }
      setMoves(moves,settings)
      draw(true)
      $('loading').hidden=true
    }catch(e){
      console.warn('Rep is using still views.',e.message)
      showFallback()
    }
  }
  return {
    start,setMoves,paint,reset,fit,draw,zoom:setZoom,
    available:()=>loaded,
    seek(t){ratio=t;invalidate()},
    traces:()=>angles,
    values:()=>loaded?moves.map((_,i)=>actors[i].measure().value):[],
    pin(){pins=pins.length?[]:actors.slice(0,moves.length).map(takePin);invalidate();return pins},
    clearPin(){pins=[];invalidate()},
    frame(key){each(a=>a.frame(key));fit()},
    capture(width=1750){
      if(!loaded)return null
      draw(true)
      const canvas=document.createElement('canvas')
      const cell=Math.floor(width/moves.length)
      const targetH=Math.round(clamp(cell*boxes[0].h/boxes[0].w,630,1150))
      canvas.width=width
      canvas.height=targetH
      const g=canvas.getContext('2d')
      g.fillStyle='#f1f3ed'
      g.fillRect(0,0,width,targetH)
      // Re-render at card resolution so a phone export retains the anatomy.
      try{
        gl.setPixelRatio(1)
        gl.setSize(width,targetH,false)
        gl.setScissorTest(false)
        gl.clear()
        gl.setScissorTest(true)
        each((actor,i)=>{
          actor.fit(cell,targetH)
          gl.setScissor(i*cell,0,cell,targetH)
          gl.setViewport(i*cell,0,cell,targetH)
          gl.render(actor.scene,actor.camera)
        })
        g.drawImage(gl.domElement,0,0)
        if(settings.angles)each((actor,i,m)=>{
          const holder=document.createElement('div')
          const overlay=makeOverlay(holder)
          overlay.size(cell/2,targetH/2,2)
          overlay.draw(actor,m,settings,pins[i])
          g.drawImage(holder.querySelector('canvas'),i*cell,0)
        })
        return canvas
      } finally {
        fit()
        draw(true)
      }
    },
  }
}
