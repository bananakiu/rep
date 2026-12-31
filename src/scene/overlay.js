import {Quaternion} from 'three'
import {v,mid,clamp} from '../motion/math.js'
import {muscles} from '../data/muscles.js'
import {roleOf} from '../data/exercises.js'
import {escape} from '../ui/base.js'

const paths=[['head','neck_01','pelvis'],...['l','r'].flatMap(s=>[
  ['neck_01','upper_arm_'+s,'forearm_'+s,'hand_'+s],
  ['pelvis','thigh_'+s,'shin_'+s,'foot_'+s,'toes_'+s]
])]
export function takePin(actor) {
  const keys=new Set(paths.flat())
  return {value:actor.measure().value,points:Object.fromEntries([...keys].map(k=>[k,actor.point(k)]))}
}
export function makeOverlay(port) {
  const canvas=document.createElement('canvas')
  canvas.setAttribute('aria-hidden','true')
  const labels=document.createElement('div')
  labels.className='labels'
  port.append(canvas,labels)
  const pen=canvas.getContext('2d')
  let w,h,cam,dpr,signature=''
  function size(width,height,ratio=Math.min(2,window.devicePixelRatio)) {
    dpr=ratio
    w=width;h=height
    canvas.width=Math.round(w*dpr)
    canvas.height=Math.round(h*dpr)
    pen.setTransform(dpr,0,0,dpr,0,0)
    pen.lineCap='round';pen.lineJoin='round'
  }
  function project(p) {
    const n=p.clone().project(cam)
    return [(1+n.x)*w*.5,(1-n.y)*h*.5]
  }
  function path(coords,color,width,dash=[]) {
    pen.strokeStyle=color
    pen.setLineDash(dash)
    pen.lineWidth=width
    pen.beginPath()
    for(let i=0;i<coords.length;i++)pen[i?'lineTo':'moveTo'](...coords[i])
    pen.stroke()
    pen.setLineDash([])
  }
  function dot([x,y],color,r) {
    pen.fillStyle=color
    pen.beginPath();pen.arc(x,y,r,0,2*Math.PI);pen.fill()
  }
  function drawAngles(actor,pin) {
    if(pin)for(const row of paths) {
      const coords=row.map(k=>project(pin.points[k]))
      path(coords,'#ffffffce',3.5)
      path(coords,'#007a71',1.9,[4,4])
      coords.forEach(p=>dot(p,'#007a71',2.85))
    }
    const {chain,value,bend}=actor.measure()
    const [a,b,c]=chain,coords=chain.map(project)
    const ab=a.clone().sub(b),cb=c.clone().sub(b)
    const size=.33*Math.min(ab.length(),cb.length(),.4)
    ab.normalize();cb.normalize()
    if(bend){
      ab.negate()
      const extension=[coords[1],project(b.clone().addScaledVector(ab,size*1.55))]
      path(extension,'#ffffffe0',3.8)
      path(extension,'#314643',1.6,[3,3])
    }
    const rotation=new Quaternion().setFromUnitVectors(ab,cb)
    const arc=[]
    for(let i=0;i<=24;i++){
      const axis=ab.clone().applyQuaternion(new Quaternion().slerp(rotation,i/24))
      arc.push(project(b.clone().addScaledVector(axis,size)))
    }
    path(coords,'#ffffffec',5);path(coords,'#193130',2.3)
    path(arc,'#fff',5);path(arc,'#ee5127',3)
    coords.forEach(p=>{dot(p,'#fff',4.9);dot(p,'#142525',3.3)})
    dot(coords[1],'#ec562d',4.6)
    const [x,y]=coords[1]
    const destX=clamp(x+(x>w*.53?-1:1)*Math.min(87,w*.26),26,w-28)
    const destY=clamp(y+(y<h*.46?1:-1)*36,23,h-22)
    path([[x,y],[destX,destY]],'#46504b',1.6,[3,4])
    pen.fillStyle='#20302e'
    pen.beginPath();pen.roundRect(destX-23,destY-13,46,26,6);pen.fill()
    pen.textAlign='center';pen.textBaseline='middle';pen.fillStyle='#fff'
    pen.font='13px DMMono, monospace'
    pen.fillText(Math.round(value)+'°',destX,destY+.5)
  }
  function draw(actor,move,settings,pin) {
    cam=actor.camera
    pen.clearRect(0,0,w,h)
    if(settings.angles)drawAngles(actor,pin)
    const group=settings.muscle
    const allowed=!settings.angles && settings.labels && settings.mode==='roles' && !settings.comparing
    const lead={
      bench:['upperChest','triceps','chest'],pull:['lowTrap','biceps','lats'],
      pulldown:['lowTrap','biceps','lats'],row:['midTrap','rearDelt','lats'],
      push:['triceps','chest','serratus'],squat:['glutes','quads','magnus'],
      'leg-press':['glutes','quads','rectus'],dead:['glutes','quads','hams'],
      'leg-raise':['hipFlexors','abs','rectus'],
    }[move.family]
    const named=move.family==='bench'&&move.tilt>=45?['frontDelt','triceps','upperChest']:lead
    const ordered=named?.filter(key=>roleOf(move,key))
    const raw=group?[group]:settings.filter?move.roles[settings.filter]:ordered?.length>=2?ordered:[...move.roles.main,...move.roles.assist]
    const keys=allowed&&w>305&&h>185?raw.filter(k=>muscles[k]).slice(0,Math.min(w<580||h<335?2:3,raw.length)):[]
    const id=keys.join('|')+'-'+move.id+'-'+w+'-'+h
    if(signature!==id){
      signature=id
      labels.innerHTML=keys.map((key,i)=>'<button data-muscle="'+key+'" class="callout '+(i%2?'right':'left')+'"><b class="dot '+(roleOf(move,key)||'neutral')+'"></b>'+escape(muscles[key].name)+'</button>').join('')
    }
    const anchors=keys.map((key,i)=>actor.selectionCenter(key,move.side,i%2===1))
    const projected=anchors.map(point=>point&&project(point))
    for(const [i,button] of Array.from(labels.children).entries()){
      const p=projected[i]
      const right=i%2
      if(!p||p[0]<4||p[0]>w-4||p[1]<3||p[1]>h-4){button.hidden=true;continue}
      const margin=w<620?12:Math.max(18,w*.048)
      const bw=button.offsetWidth||110
      const x=right?w-margin:margin
      const dist=w<600?.115:.20
      let y=i===0?h*dist:i===1?h*(w<620?.83:.35):h*.77
      if(group)y=clamp(p[1]-60,32,h-45)
      const edge=right?x-bw:x+bw
      const dx=p[0]-edge
      if(Math.abs(dx)<13&&Math.abs(p[1]-y)<24)y+=45
      button.hidden=false
      button.style.transform='translate('+Math.round(right?x-bw:x)+'px,'+Math.round(y-15)+'px)'
      const join=edge+Math.sign(dx)*Math.min(37,Math.abs(dx)*.34)
      const points=[[edge,y],[join,y],p]
      path(points,'rgba(255,255,255,.68)',2.6)
      path(points,'rgba(42,56,56,.76)',1.15)
      dot(p,'#263531',4.3);dot(p,'white',3)
    }
  }
  return {size,draw}
}
