import {v,X,Y,Z,rx,ry,rot,side,sides,mid,offset,vec,sine,cosine,down,back} from './math.js'
import {bench,dumbbell,platform,seat} from './equipment.js'

export function dip(r,m,t) {
  const low=m.id==='dip-bench',ring=m.id==='dip-ring'
  const barY=low?.438:1.173
  const reach=low?.212:ring?.248+.016*t:.267
  const lean=low?1+7*t:6+21*t
  r.body(v(0,0,0),lean,-lean*.65)
  r.shoulders(12,-2-7*t,-8+11*t)
  const axis=r.point('upper_arm_l')
  const shoulder=v(0,barY+(low?.523-.21*t:.554-.26*t),low?.136+.116*t:.042+.188*t)
  axis.x=0
  r.root.add(vec(axis,shoulder))
  if(low)platform(r,0,-.137,.85,.303,barY)
  for(const s of sides){
    const handle=v(s*reach,barY,0)
    const elbow=v(s*.32,-.1,-1)
    if(low){
      r.leg(s,v(s*.114,.064,.78),v(.021*s,.88,.49),rx(-62).multiply(ry(-s*17)))
      r.arm(s,v(s*reach,barY+.05,-.047),elbow,{direction:Z,palm:down,grip:.72})
      continue
    }
    const knee=offset(r.point('thigh'+side(s)),v(.005*s,-1,.03-.14*t).normalize(),r.legSize[0])
    const ankle=offset(knee,v(-.024*s,-.57,-.82).normalize(),r.legSize[1])
    r.leg(s,ankle,v(.06*s,-.15,1),rx(69).multiply(ry(-s*18)))
    r.grab(s,handle,elbow,down,v(-s,0,0))
    if(!ring) {
      r.rod(offset(handle,Z,-.56),offset(handle,Z,.56),.019,'metal')
      r.rod(offset(handle,Z,-.139),offset(handle,Z,.139),.021,'rubber')
      for(const k of sides){
        const a=offset(handle,Z,k*.418)
        r.rod(a,offset(a,Y,-barY+.027),.023,'frame')
      }
      r.box(v(reach*s,.025,0),.132,.05,1.12,undefined,'frame')
    }else{
      const circle=d=>v(reach*s,barY+.108*(1-cosine(d)),.108*sine(d))
      for(let i=0;i<24;i++)r.rod(circle(i*15-1),circle((i+1)*15+1),.014,'grit')
      const top=circle(180)
      r.rod(top,v(s*.268,2.08,0),.01,'rubber')
      r.box(top,.035,.061,.04,undefined,'clip')
    }
  }
}
export function dbCurl(r,m,t) {
  const incline=m.id==='db-curl-incline',supported=m.id==='db-curl-preacher'
  const tilt=incline?-37:supported?7:0
  const hip=v(0,incline||supported?.497:.88,0)
  r.body(hip,tilt,-tilt*.4)
  r.feet(.124,supported?.478:incline?.43:0)
  if(incline)bench(r,hip,53)
  if(supported)seat(r,hip,null)
  r.shoulders(supported?42:9,supported?5:-2)
  const slope=supported?48:0
  for(const s of sides){
    const upper=r.point('upper_arm'+side(s))
    const axis=v(.168*s,-cosine(slope),sine(slope)).normalize()
    const elbow=offset(upper,axis,r.armSize[0])
    const angle=slope+11+115*t
    const fore=v(.025*s,-cosine(angle),sine(angle)).normalize()
    const wrist=offset(elbow,fore,r.armSize[1])
    const at=r.arm(s,wrist,axis,{direction:fore,palm:v(0,sine(angle),cosine(angle))})
    dumbbell(r,at,X,.068)
    if(supported&&s===1){
      const pad=offset(mid(upper,elbow),v(0,-sine(slope),-cosine(slope)),.09)
      pad.x=0
      pad.addScaledVector(axis,.04)
      r.box(pad,.593,.337,.067,rx(-slope),'pad')
      r.rod(offset(pad,Z,-.041),v(0,.071,pad.z+.104),.031,'frame')
      r.box(v(0,.04,pad.z+.105),.454,.063,.113,undefined,'frame')
    }
  }
}

export function reverseFly(r,m,t) {
  const hip=v(0,.486,0),neutral=m.id==='fly-neutral'
  r.body(hip,4,-3)
  r.feet(.132,.45)
  seat(r,hip,null)
  r.shoulders(85,14-24*t,1.3)
  const pad=v(0,.836,.183)
  r.box(pad,.207,.256,.079,rx(4))
  r.rod(v(0,.05,.263),v(0,.89,.233),.026,'frame')
  r.box(v(0,.032,.331),.46,.06,.236,undefined,'frame')
  const sweep=3+t*86
  for(const s of sides){
    const shoulder=r.point('upper_arm'+side(s))
    const dir=v(s*sine(sweep),-.073,cosine(sweep)).normalize()
    const axis=neutral?Y:v(s*cosine(sweep),0,-sine(sweep))
    const palm=neutral?v(-s*cosine(sweep),0,sine(sweep)):down
    const center=r.arm(s,offset(shoulder,dir,.504),v(s*cosine(sweep),-.5,-sine(sweep)),{direction:dir,palm})
    const pivot=v(.153*s,1.377,.107)
    const tip=offset(center,axis,.106)
    const arm=v(tip.x,pivot.y,tip.z)
    r.rod(offset(center,axis,-.111),tip,.016,'rubber')
    r.rod(tip,arm,.013,'metal')
    r.rod(arm,pivot,.018,'frame')
    r.rod(offset(pivot,Y,-.015),offset(pivot,Y,.029),.036,'clip')
    r.rod(pivot,v(.054*s,1.377,.275),.019,'frame')
    r.rod(v(.054*s,1.377,.275),v(.054*s,.051,.263),.019,'frame')
  }
}

export function shrug(r,m,t) {
  const out=m.id==='shrug-wide'
  r.body(v(0,.878,0))
  r.feet(.131)
  r.shoulders(out?34:8,-2,1+25*t)
  for(const s of sides){
    const a=r.point('upper_arm'+side(s)),angle=out?30:8
    const axis=v(s*sine(angle),-cosine(angle),.054).normalize()
    r.arm(s,offset(a,axis,.516),back,{direction:axis,palm:v(-s,0,0),grip:.235})
  }
}
