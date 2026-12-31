import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {v,deg,rot,X,Y,Z,side,sides,clamp} from '../motion/math.js'
import {createMotion,angleAt} from '../motion/index.js'
import {createAnatomy} from './anatomy.js'

const finishes={
  metal:[0x9aa5a8,.31,.41],grit:[0x515d60,.74,.16],frame:[0x455152,.53,.2],
  plate:[0x343e40,.65,.1],clip:[0xe6572c,.48,.21],rubber:[0x242c2d,.77,.02],
  pad:[0x415153,.8,.02],steel:[0x7a8586,.51,.18],cable:[0x202628,.86,.06],
}

function gearLibrary() {
  const rod=new T.CylinderGeometry(1,1,1,36)
  const box=new RoundedBoxGeometry(1,1,1,2,.062)
  const material={}
  for(const [name,[color,roughness,metalness]] of Object.entries(finishes))
    material[name]=new T.MeshStandardMaterial({color,roughness,metalness})
  return {rod,box,material}
}

function propPool(scene) {
  const props=new T.Group(),library=gearLibrary(),objects=[]
  scene.add(props)
  function push(gear){
    for(let i=0;i<gear.length;i++) {
      const g=gear[i]
      if(!objects[i]){
        objects[i]=new T.Mesh(library[g.kind],library.material[g.finish])
        props.add(objects[i])
      }
      const target=objects[i]
      target.visible=true
      target.geometry=library[g.kind]
      target.material=library.material[g.finish]
      target.scale.copy(g.size)
      target.quaternion.copy(g.rotation)
      target.position.copy(g.at)
    }
    for(let i=gear.length;i<objects.length;i++)objects[i].visible=false
  }
  function opacity(alpha){
    for(const mat of Object.values(library.material)){
      if(mat.opacity===alpha)continue
      mat.transparent=alpha<1
      mat.opacity=alpha
      mat.depthWrite=alpha===1
      mat.needsUpdate=true
    }
  }
  return {push,props,opacity}
}
function lighting(scene) {
  const softbox=(x,y,z,c,energy)=>{
    const l=new T.DirectionalLight(c,energy)
    l.position.set(x,y,z)
    scene.add(l)
  }
  scene.add(new T.HemisphereLight(0xf0fbff,0xffedda,1.24))
  softbox(3,5,3,0xfff4de,2.03)
  softbox(-3,3,-4,0xeefaff,2.47)
  softbox(-5,1,3,0xe6f1fb,.71)
  softbox(2,1,-4,0xf6fdff,.44)
}
function floor(scene) {
  const cv=document.createElement('canvas')
  cv.width=cv.height=256
  const g=cv.getContext('2d'),grad=g.createRadialGradient(128,128,0,128,128,126)
  for(const [offset,alpha] of [[0,.9],[.3,.68],[.65,.215],[1,0]])grad.addColorStop(offset,'rgba(29,45,47,'+alpha+')')
  g.fillStyle=grad
  g.fillRect(0,0,256,256)
  const texture=new T.CanvasTexture(cv)
  texture.colorSpace=T.SRGBColorSpace
  const base=new T.Group()
  scene.add(base)
  const plane=new T.PlaneGeometry(1,1)
  const marks=[]
  function shadow(i,pos,w,h,opacity) {
    if(!marks[i]){
      marks[i]=new T.Mesh(plane,new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}))
      marks[i].rotation.x=-Math.PI/2
      marks[i].renderOrder=-4
      base.add(marks[i])
    }
    const m=marks[i]
    m.visible=opacity>.002
    m.position.set(pos.x,.0006,pos.z)
    m.scale.set(w,h,1)
    m.material.opacity=opacity
  }
  const contact=['foot_r','foot_l','toes_r','toes_l','hand_r','hand_l','forearm_r','forearm_l','pelvis','neck_01','shin_r','shin_l','spine_03','head']
  function update(pose,center,enabled){
    let n=0
    shadow(n++,center,1.43,1.26,.102)
    for(const key of contact){
      const p=pose.point(key),t=Math.max(0,p.y),size=key.includes('toes')?.253:key.includes('hand')?.328:.414
      shadow(n++,p,size+t*.65,size+t*.64,clamp(.382-t*.92,0,.34))
    }
    if(enabled)for(const item of pose.gear){
      if(item.at.y>.147)continue
      const span=item.kind==='rod'?.24:item.size.x+.31
      shadow(n++,item.at,span,.412,.245)
    }
    while(n<marks.length)marks[n++].visible=false
  }
  return {base,update}
}

// Envelope of possible points and their local padding. Project the same
// envelope as the viewer turns the camera, so the rep never pumps the zoom.
const landmarks={head:.132,neck_01:.095,spine_04:.145,pelvis:.129,spine_02:.122}
for(const s of sides)for(const [key,size] of Object.entries({
  forearm:.048,hand:.055,middle_03:.037,thigh:.103,shin:.064,
  foot:.074,toes:.086,upper_arm:.074,
}))landmarks[key+side(s)]=size

function envelope(pose,move) {
  const points=[],angles=[],box=new T.Box3()
  for(let i=0;i<=48;i++){
    const rig=pose(move,i/48)
    angles.push(angleAt(rig,move).value)
    if(i%3)continue
    for(const [name,size] of Object.entries(landmarks)){
      const p=rig.point(name)
      if(name==='head')p.y+=.032
      points.push([p,size])
      box.expandByPoint(p)
    }
    for(const g of rig.gear){
      if(g.kind==='rod'){
        const axis=rot(Y,g.rotation)
        for(const sign of sides)points.push([g.at.clone().addScaledVector(axis,sign*g.size.y/2),g.size.x])
      }else{
        for(const x of sides)for(const y of sides)for(const z of sides){
          points.push([rot(v(x,y,z).multiply(g.size).multiplyScalar(.5),g.rotation).add(g.at),0])
        }
      }
    }
  }
  return {points,center:box.getCenter(v()),angles}
}

export function createStudio(body,data,cache=new Map()) {
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(-1,1,1,-1,.05,22)
  const mannequin=createAnatomy(body.scene,data)
  const pose=createMotion(data,body.animations)
  scene.add(mannequin.root)
  lighting(scene)
  const props=propPool(scene),floorMarks=floor(scene)
  let move,extent,current,setup=true,selection,focus
  const cameraState={yaw:0,pitch:10,zoom:1}
  function load(next) {
    move=next
    if(!cache.has(move.id))cache.set(move.id,envelope(pose,move))
    extent=cache.get(move.id)
    focus=null
    Object.assign(cameraState,{yaw:move.side?-move.yaw:move.yaw,pitch:move.elevation,zoom:1})
    return extent.angles
  }
  function paint(settings) {
    if(selection!==settings.muscle)focus=null
    selection=settings.muscle
    setup=settings.setup!==false && !(selection&&settings.isolate)
    props.props.visible=setup
    props.opacity(selection?.39:1)
    mannequin.paint(move,settings)
  }
  function seek(u) {
    current=pose(move,u)
    mannequin.apply(current)
    props.push(current.gear)
    floorMarks.update(current,extent.center,setup)
    return angleAt(current,move)
  }
  function frame(key) {
    const box=mannequin.bounds(key,undefined,400)
    if(box.isEmpty())return
    focus={center:box.getCenter(v()),size:box.getSize(v())}
    cameraState.zoom=1
  }
  function fit(w,h,view=cameraState) {
    const yaw=view.yaw*deg,pitch=view.pitch*deg
    const direction=v(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
    const x=v().crossVectors(Y,direction).normalize(),y=v().crossVectors(direction,x).normalize()
    let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity
    for(const [p,r] of extent.points) {
      const xc=x.dot(p),yc=y.dot(p)
      minX=Math.min(minX,xc-r);maxX=Math.max(maxX,xc+r)
      minY=Math.min(minY,yc-r);maxY=Math.max(maxY,yc+r)
    }
    const ratio=Math.max(.05,w/h)
    const center=x.clone().multiplyScalar(.5*(minX+maxX)).addScaledVector(y,.5*(minY+maxY))
    center.addScaledVector(direction,direction.dot(extent.center))
    let span=Math.max((maxX-minX)/ratio,maxY-minY)*1.08
    if(focus) {
      center.copy(focus.center)
      span=Math.max(focus.size.x,focus.size.y,focus.size.z,.105)*1.56/Math.min(1,ratio)
    }
    const half=span*.5
    camera.position.copy(center).addScaledVector(direction,6)
    camera.lookAt(center)
    camera.zoom=view.zoom
    camera.left=-half*ratio
    camera.right=half*ratio
    camera.top=half
    camera.bottom=-half
    camera.updateMatrixWorld()
    camera.updateProjectionMatrix()
  }
  function selectionCenter(key,preferred,onRight=false) {
    const centers=(preferred?[preferred]:['left','right']).map(side=>mannequin.bounds(key,side))
      .filter(box=>!box.isEmpty()).map(box=>box.getCenter(v()))
    if(centers.length<2)return centers[0]||null
    const [a,b]=centers
    const pa=a.clone().project(camera),pb=b.clone().project(camera)
    if(Math.abs(pa.x-pb.x)<.08)return pa.z<=pb.z?a:b
    return (pa.x>pb.x)===onRight?a:b
  }
  return {scene,camera,cameraState,load,paint,seek,frame,fit,selectionCenter,
    pick:ndc=>mannequin.pick(ndc,camera),point:key=>current.point(key),
    resetFocus:()=>{focus=null},
    measure:()=>angleAt(current,move),
    shadows:on=>floorMarks.base.visible=on}
}

