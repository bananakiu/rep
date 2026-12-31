import {v,X,Y,Z,rx,ry,rot,side,sides,offset,sine,cosine,down} from './math.js'
import {pullUp} from './upper.js'
import {openThighs} from './machines.js'

export function legRaise(r,m,t) {
  const hanging=m.id==='legraise-hang'||m.id==='legraise-knee'
  const knee=m.id==='legraise-knee'
  if(hanging){
    pullUp(r,{id:'pull-up'},0)
    r.contacts=r.contacts.filter(c=>!c.joint.startsWith('foot'))
    // Let the pelvis roll as the thighs rise while the hands stay anchored.
    const shoulder=r.point('upper_arm_l')
    const roll=(knee?14:19)*t
    r.local('pelvis',rx(-roll))
    for(const k of ['spine_01','spine_02','spine_03'])r.local(k,rx(roll/3))
    r.root.add(shoulder.sub(r.point('upper_arm_l')))
  }
  else{
    r.body(v(0,.106,0),-90,6)
    for(const s of sides){
      const a=r.point('upper_arm'+side(s))
      const wrist=offset(a,v(s*.27,-.112,.958).normalize(),.51)
      r.arm(s,wrist,v(.12*s,.55,0),{palm:down,direction:Z,grip:.049})
    }
  }
  for(const s of sides){
    const step=s===1&&m.id==='legraise-single'?0:t
    const angle=hanging?7+(knee?101:82)*step:90+82*step
    const thigh=v(.012*s,-cosine(angle),sine(angle)).normalize()
    const shinAngle=knee?1+4*t:angle-6.5
    const shin=v(.012*s,-cosine(shinAngle),sine(shinAngle)).normalize()
    const end=offset(offset(r.point('thigh'+side(s)),thigh,r.legSize[0]),shin,r.legSize[1])
    const plane=(angle+shinAngle)/2
    r.leg(s,end,v(0,sine(plane),cosine(plane)),rx(17-shinAngle).multiply(ry(-s*17)))
  }
}

export function abduction(r,m,t) {
  if(m.id==='abduct-machine')return openThighs(r,m,t)
  const q=rx(-90).multiply(ry(90))
  r.body(v(0,.222,0),q,-2)
  const clam=m.id==='abduct-clam'
  r.arm(-1,v(.156,.397,-.13),v(.429,.657,-.08),{turn:-78,grip:.2})
  r.arm(1,v(.002,.069,-.945),v(.57,.03,-.533),{direction:v(-.25,.02,-1),palm:down,grip:.088})
  r.box(v(0,.058,-.716),.307,.116,.29,undefined,'pad')
  for(const s of sides) {
    const hip=r.point('thigh'+side(s)),top=s===-1
    if(clam) {
      // A shared foot position leaves the knee free to sweep upward.
      const foot=v(-.025,top?.171:.061,.605)
      const theta=top?5+37*t:0
      r.leg(s,foot,v(cosine(theta),sine(theta),0),q.clone().multiply(rx(49)).multiply(ry(-s*17)))
    }else{
      const theta=top?-1+35*t:-5.5
      const foot=offset(hip,v(-.08,sine(theta),cosine(theta)).normalize(),.818)
      r.leg(s,foot,X,rx(-theta).multiply(q).multiply(ry(-s*21)))
    }
  }
}
