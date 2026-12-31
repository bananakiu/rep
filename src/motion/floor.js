import {v,X,Y,Z,rx,ry,vec,side,sides,mid,rot,mix,offset,down,sine,cosine,smooth,clamp,deg} from './math.js'
import {platform,straightHandle} from './equipment.js'

const shoulderMid=r=>mid(r.point('upper_arm_r'),r.point('upper_arm_l'))

// The fixed support point defines the trunk angle. Solving for the shoulder
// height keeps a straight line through the hips at every box height.
function prone(r,frontY,footY,knees,reach) {
  const length=knees?.421:.817
  const rear=v(0,knees?.073:footY+.144,0)
  let theta=Math.acos(clamp((frontY-rear.y)/(length+.504),-.98,.98))/deg
  for(let i=0;i<3;i++){
    const hip=offset(rear,rot(Y,rx(theta)),length)
    r.body(hip,theta,-3)
    r.shoulders(74,reach,1)
    theta+=(shoulderMid(r).y-frontY)/((length+.504)*sine(theta)*deg)
  }
  const dir=rot(Y,rx(theta))
  for(const s of sides) {
    const start=r.point('thigh'+side(s))
    const ankle=offset(start,dir,-length).add(v(s*.014,0,0))
    if(knees)ankle.add(v(0,.157,-.366))
    r.leg(s,ankle,rot(Z,rx(theta)),rx(knees?102:66).multiply(ry(-s*23)),knees?5:61)
  }
}

export function pushUp(r,m,t,u) {
  const high=m.id==='push-incline'?.306:0
  const box=m.id==='push-decline'?.306:0
  const knees=m.id==='push-knees'
  const plus=m.id==='push-plus'?smooth(.80,.92,u)*(1-smooth(.94,1,u)):0
  const spread=m.spread??.222
  const height=Math.sqrt(.503**2-(spread-.162)**2)
  const peak=high+.044+height-.008
  prone(r,peak,box,knees,5)
  const z=shoulderMid(r).z-(box?.151:.101)
  r.contacts.length=0
  prone(r,mix(peak,high+(box?.227:knees?.193:.182),t)+.011*plus,box,knees,5-12*t+12*plus)
  for(const s of sides) {
    const target=v(spread*s,high+.04,z)
    const elbow=v(s*(spread<.16?.27:spread>.3?1.34:.59),-.02,-1)
    r.arm(s,target,elbow,{palm:down,direction:Z,grip:0})
  }
  if(box)platform(r,0,0,.487,.33,box)
  if(high)platform(r,0,z+.048,.788,.345,high)
}

export function invertedRow(r,m,t) {
  const theta=-81.96+16.66*t
  const dir=rot(Y,rx(theta))
  const foot=v(0,.066,0)
  r.body(offset(foot,dir,.815),theta,5)
  r.shoulders(84-60*t,9-16*t)
  for(const s of sides){
    r.leg(s,v(.098*s,.066,0),rot(Z,rx(theta)),rx(-52).multiply(ry(-s*22)))
    r.grab(s,v(s*.277,.836,-1.222),v(.49*s,-.68,.852),Y,Z)
  }
  straightHandle(r,v(0,.836,-1.222),.595)
  for(const s of sides)r.rod(v(.56*s,.026,-1.222),v(.56*s,.836,-1.222),.022,'frame')
}

export function plank(r,m,t) {
  if(m.id==='plank-side'){
    const theta=76.21-.25*t
    const q=rx(theta).multiply(ry(90))
    const hip=offset(v(0,.148,0),rot(Y,q),.817)
    r.body(hip,q)
    r.shoulders(59,1)
    for(const s of sides){
      const ankle=offset(r.point('thigh'+side(s)),rot(Y,q),-.81).add(v(0,.039,0))
      r.leg(s,ankle,X,q.clone().multiply(ry(-s*16)))
    }
    const a=r.point('upper_arm_r')
    const wrist=a.clone().add(v(.242,-.268,.012))
    r.arm(-1,wrist,v(-1,-.35,0),{palm:down,direction:X,grip:.04})
    r.arm(1,r.point('thigh_l').add(v(.069,.087,.112)),v(-1,.42,.017),{turn:-77,grip:.1})
  }else{
    prone(r,.315+.006*t,0,m.id==='plank-knee',6)
    for(const s of sides){
      const a=r.point('upper_arm'+side(s))
      r.arm(s,offset(a,v(0,-.268,.245),1),v(0,-1,-.25),{palm:down,direction:Z,grip:.04})
    }
  }
}

