import {Quaternion} from 'three'
import {v,X,Y,Z,rx,ry,down,deg,vec,mid,side,sides,align,hinge,clamp,rot,spin} from './math.js'

const identity=new Quaternion()
const fingerNames=['index','middle','ring','little']
const lengths = (a,b,c)=>[a.distanceTo(b),b.distanceTo(c)]

// Pose the skeleton in metres. +Z looks forward, +X is the body's left.
// Local quaternions are relative to the neutral positions in the anatomy file.
// The same implementation drives the viewport and the headless contact checks.
export class Rig {
  constructor(data) {
    this.data=data
    this.joints={}
    this.names=data.joints.map(j=>j.name)
    this.root=v()
    for(const j of data.joints){
      const rest=v(...j.position)
      this.joints[j.name]={...j,rotation:new Quaternion(),rest,
        axes:Object.fromEntries(Object.entries(j.dof).map(([k,p])=>[k,v(...p).normalize()])),
        offset:j.parent ? vec(this.joints[j.parent].rest,rest):v()}
    }
    const j=this.joints
    this.helpers=Object.values(j).filter(a=>a.ease||a.keeps)
    this.hipCenter=mid(j.thigh_r.rest,j.thigh_l.rest)
    this.armSize=lengths(j.upper_arm_r.rest,j.forearm_r.rest,j.hand_r.rest)
    this.legSize=lengths(j.thigh_r.rest,j.shin_r.rest,j.foot_r.rest)
    this.vectors={}
    for(const s of sides){
      const k=side(s)
      const dir=(a,b)=>vec(j[a+k].rest,j[b+k].rest)
      this.vectors[k]={ upper:dir('upper_arm','forearm'), fore:dir('forearm','hand'),
        palm:dir('hand','middle_01'),elbowAxis:j['forearm'+k].axes.flexion,
        thigh:dir('thigh','shin'),shin:dir('shin','foot'),kneeAxis:j['shin'+k].axes.flexion }
    }
    this.begin()
  }
  begin() {
    for(const name of this.names)this.joints[name].rotation.identity()
    this.root.set(0,0,0)
    this.gear=[]
    this.contacts=[]
    return this
  }
  pose(name) {
    const pose=this.data.poses[name]
    this.root.set(...pose.rootTranslation)
    for(const [n,q] of Object.entries(pose.rotations))this.joints[n].rotation.fromArray(q)
  }
  // Compose on demand. This avoids mutating the GL scene or invalidating
  // cached matrices when a reach is corrected inside one frame.
  rotation(name) {
    let out=identity.clone()
    while(name){
      const j=this.joints[name]
      out.premultiply(j.rotation)
      name=j.parent
    }
    return out
  }
  point(name,delta=v()) {
    const pos=delta.clone()
    while(name) {
      const j=this.joints[name]
      pos.applyQuaternion(j.rotation).add(j.offset)
      name=j.parent
    }
    return pos.add(this.root)
  }
  local(name,q) { this.joints[name].rotation.copy(q) }
  world(name,q) { this.local(name,this.rotation(this.joints[name].parent).invert().multiply(q)) }
  bend(name,angles) {
    const j=this.joints[name]
    const q=j.rotation.identity()
    for(const [kind,angle] of Object.entries(angles))if(angle)q.multiply(spin(j.axes[kind],angle))
  }
  body(center,tilt=0,head=0) {
    const q=typeof tilt==='number'?rx(tilt):tilt
    this.local('root',q)
    this.root.copy(center).sub(rot(this.hipCenter,q))
    this.local('neck_01',rx(head*.45))
    this.local('head',rx(head*.55))
  }
  shoulders(raise=0,reach=0,shrug=0) {
    // Split scapular and clavicular rhythm using the rig's driver coefficients.
    const rule=this.data.drivers.shoulder_rhythm
    const upward=clamp((raise-rule.from)*rule.share,0,rule.limit)
    for(const s of sides){
      const k=side(s)
      this.bend('girdle'+k,{lift:upward*rule.split['girdle.lift']})
      this.bend('shoulder'+k,{elevation:shrug})
      this.bend('acromion'+k,{level:-.85*shrug,turn:upward*rule.split['acromion.turn']})
      this.bend('scapula'+k,{protraction:reach})
      const start=this.point('clavicle'+k),end=this.point('acromion'+k)
      const rest=vec(this.joints['clavicle'+k].rest,this.joints['acromion'+k].rest)
      this.local('clavicle'+k,new Quaternion().setFromUnitVectors(rest.normalize(),vec(start,end).applyQuaternion(this.rotation('shoulder'+k).invert()).normalize()))
    }
  }
  // footQ orients the sole in the world. A small inward correction accounts
  // for the angle between the ankle and the toes in the unposed scan.
  leg(s,ankle,pole=Z,footQ=ry(-s*17),toe=0) {
    const k=side(s),r=this.vectors[k],base=this.point('thigh'+k)
    const {joint,end,normal}=hinge(base,ankle,pole,...this.legSize)
    this.world('thigh'+k,align(r.thigh,r.kneeAxis,vec(base,joint),normal))
    this.world('shin'+k,align(r.shin,r.kneeAxis,vec(joint,end),normal))
    this.world('foot'+k,footQ)
    this.bend('toes'+k,{extension:toe})
    this.contacts.push({joint:'foot'+k,target:ankle})
  }
  feet(width=.104,z=0,y=.064,turn=9) {
    for(const s of sides)this.leg(s,v(width*s,y,z),v(s*.012,0,1),ry(s*(turn-26)))
  }
  fingers(s,grip=1) {
    const k=side(s)
    for(let i=0;i<4;i++) {
      const n=fingerNames[i]
      for(const [j,a] of [70,79,39].entries())this.bend(n+'_0'+(j+1)+k,{flexion:(a+i*1.45)*grip})
    }
    this.bend('thumb_01'+k,{flexion:-3*grip,abduction:27*grip,rotation:-5*grip})
    this.bend('thumb_02'+k,{flexion:25*grip})
    this.bend('thumb_03'+k,{flexion:47*grip})
  }
  arm(s,wrist,pole,options={}) {
    const k=side(s),r=this.vectors[k],base=this.point('upper_arm'+k)
    const {joint,end,normal}=hinge(base,wrist,pole,...this.armSize)
    this.world('upper_arm'+k,align(r.upper,r.elbowAxis,vec(base,joint),normal))
    const fore=align(r.fore,r.elbowAxis,vec(joint,end),normal)
    this.world('forearm'+k,fore)
    const direction=options.direction || vec(joint,end)
    if(options.palm){
      const hand=align(r.palm,Z,direction,options.palm)
      // Send axial rotation to the radius instead of twisting the wrist.
      const twist=fore.clone().invert().multiply(hand)
      const axis=this.joints['radius'+k].axes.supination
      let angle=2*Math.atan2(axis.dot(twist),twist.w)/deg
      while(angle>94)angle-=360
      while(angle< -266)angle+=360
      this.bend('radius'+k,{supination:clamp(angle,-167,10)})
      this.world('hand'+k,hand)
    }else{
      this.bend('radius'+k,{supination:options.turn??-75})
      this.bend('hand'+k,{flexion:options.flex??0})
    }
    this.fingers(s,options.grip??1)
    this.contacts.push({joint:'hand'+k,target:wrist})
    return this.grasp(s)
  }
  grasp(s) { return this.point('hand'+side(s),v(.010*s,-.063,.045)) }
  // Grip a bar whose center is fixed in space. Compensate once for the
  // small off-axis shift of the radius in the anatomical skeleton.
  grab(s,center,pole,direction,palm,grip=1) {
    const k=side(s)
    const hand=align(this.vectors[k].palm,Z,direction,palm)
    const target=center.clone().sub(rot(v(.010*s,-.063,.045),hand))
    const opt={direction,palm,grip}
    const actual=this.arm(s,target,pole,opt)
    this.contacts.pop()
    target.add(vec(actual,center))
    return this.arm(s,target,pole,opt)
  }
  finish() {
    for(const j of this.helpers) {
      if(j.ease)j.rotation.copy(identity).slerp(this.joints[j.ease.of].rotation,j.ease.share)
      else this.world(j.name,this.rotation(j.keeps))
    }
    return this
  }
  apply(bones) {
    bones.root.position.copy(this.root)
    for(const key of this.names)bones[key].quaternion.copy(this.joints[key].rotation)
  }
  add(kind,at,size,rotation=identity,finish='steel') {
    this.gear.push({kind,at,size,rotation,finish})
  }
  rod(a,b,radius,finish='steel') {
    const d=vec(a,b)
    this.add('rod',mid(a,b),v(radius,d.length(),radius),new Quaternion().setFromUnitVectors(Y,d.normalize()),finish)
  }
  box(at,w,h,d,rotation=identity,finish='pad') { this.add('box',at,v(w,h,d),rotation,finish) }
}

