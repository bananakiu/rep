import {v,X,Y,Z,rx,ry,rot,side,sides,offset,mid,mix,sine,cosine,down,back} from './math.js'
import {seat,platform} from './equipment.js'

function handleSides(r,hip,lean=0) {
  for(const s of sides){
    const dir=v(s*.19,-.885,.438).normalize()
    const a=r.point('upper_arm'+side(s))
    const center=r.arm(s,offset(a,dir,.492),v(.19*s,-.27,-1),{turn:-85})
    const end=offset(center,Z,-.095)
    r.rod(end,offset(center,Z,.098),.016,'rubber')
    r.rod(end,offset(hip,v(.162*s,-.118,lean),1),.012,'frame')
  }
}

export function legPress(r,m,t) {
  const wide=m.id==='legpress-wide',out=m.id==='legpress-out'
  const hip=v(0,.49,0)
  const travel=v(0,1,1).normalize(),up=v(0,1,-1).normalize()
  const base=offset(hip,up,-.088)
  const ankle=offset(base,travel,.804-.292*t)
  r.body(hip,-45,5)
  seat(r,hip,45)
  handleSides(r,hip)
  const sled=offset(offset(ankle,up,.055),travel,.09)
  r.box(sled,.661,.442,.053,rx(-45),'grit')
  r.box(offset(sled,travel,.032),.605,.371,.04,rx(-45),'frame')
  for(const s of sides){
    const w=wide?.151:.101,turn=out?43:2
    const pole=v(s*(wide?.27:out?.46:.067),1,-1)
    r.leg(s,offset(ankle,X,s*w),pole,rx(-135).multiply(ry(s*(turn-26))))
    const bearing=offset(sled,X,s*.354)
    const railBase=offset(offset(base,up,.055),X,s*.354)
    const a=offset(railBase,travel,-.16),b=offset(railBase,travel,1.12)
    r.rod(a,b,.016,'metal')
    r.rod(offset(bearing,travel,-.083),offset(bearing,travel,.083),.033,'frame')
    r.rod(offset(bearing,travel,-.082),offset(bearing,travel,-.063),.035,'clip')
    r.rod(offset(bearing,X,-.113*s),offset(bearing,X,.2*s),.023,'metal')
    r.rod(offset(bearing,X,.052*s),offset(bearing,X,.1*s),.127,'plate')
    r.rod(offset(bearing,X,.103*s),offset(bearing,X,.115*s),.036,'clip')
    r.rod(a,v(a.x,.031,a.z),.026,'frame')
    r.rod(b,v(b.x,.031,b.z),.024,'frame')
    r.box(v(b.x,.032,(a.z+b.z)/2),.091,.056,b.z-a.z+.159,undefined,'frame')
  }
}

export function splitSquat(r,m,t){
  const inc=m.id==='split-lean'?31:6
  const tilt=inc+4*t
  const hip=v(0,.765-.302*t,.082+.146*t)
  r.body(hip,tilt,-tilt*.61)
  r.leg(-1,v(-.124,.064,.458),v(-.067,0,1),ry(19))
  r.leg(1,v(.109,.432,-.407),v(.03,-1,.44),rx(156).multiply(ry(-21)))
  platform(r,0,-.497,.663,.302,.411)
  for(const s of sides){
    const shoulder=r.point('upper_arm'+side(s))
    r.arm(s,offset(shoulder,v(s*.31,-1,.05).normalize(),.507),back,{grip:.16})
  }
}

export function extensions(r,m,t) {
  const chair=m.id==='extension-chair'
  const hip=v(0,chair?.778:.496,0)
  const tilt=chair?44+63*t:12-19*t
  r.body(hip,tilt,chair?-5:-tilt*.5)
  if(chair){
    const q=rx(45)
    const along=rot(Y,q),normal=rot(Z,q)
    for(const s of sides){
      const ankle=offset(r.point('thigh'+side(s)),along,-.816)
      r.leg(s,ankle,normal,q.clone().multiply(ry(-s*21)))
      r.box(offset(offset(r.point('thigh'+side(s)),along,-.164),normal,.101),.174,.268,.082,q)
    }
    const toe=offset(offset(hip,along,-.906),normal,.055)
    const brace=offset(offset(hip,along,-.752),normal,-.052)
    r.box(toe,.445,.053,.353,q,'grit')
    r.rod(offset(brace,X,-.184),offset(brace,X,.184),.057,'pad')
    const support=offset(offset(hip,along,-.19),normal,.164)
    r.rod(support,toe,.033,'frame')
    r.rod(support,v(0,.038,.224),.032,'frame')
    for(const s of sides)r.rod(offset(brace,X,.174*s),offset(toe,X,.174*s),.016,'metal')
    for(const z of [toe.z,.224])r.box(v(0,.027,z),.464,.054,.095,undefined,'frame')
    r.box(v(0,.038,toe.z/2+.112),.05,.055,.224-toe.z,undefined,'frame')
  }else{
    const flex=1-t
    for(const name of ['spine_01','spine_02','spine_03','spine_04','spine_05'])r.local(name,rx(6.6*flex))
    r.feet(.113,.437)
    seat(r,hip,null)
    r.rod(v(-.21,.601,.297),v(.21,.601,.297),.05,'pad')
    const hinge=v(.26,.494,-.027)
    const contact=offset(r.point('spine_05'),rot(back,rx(tilt+33*flex)),.115)
    r.rod(offset(contact,X,-.236),offset(contact,X,.277),.064,'pad')
    r.rod(offset(contact,X,.26),hinge,.023,'frame')
    r.rod(hinge,v(.26,.03,-.092),.026,'frame')
    r.rod(offset(hinge,X,-.049),offset(hinge,X,.039),.041,'clip')
    r.rod(v(.207,.593,.29),v(.221,.032,.036),.017,'frame')
    r.box(v(.238,.038,-.064),.116,.065,.494,undefined,'frame')
  }
  const sternum=r.point('spine_04')
  const q=rx(chair?tilt:tilt+26*(1-t))
  for(const s of sides) {
    const wrist=sternum.clone().add(rot(v(s*.055,.004+s*.051,.181),q))
    r.arm(s,wrist,rot(v(s*.513,-1,.3),q),{direction:rot(v(-s,.33,.01),q),palm:rot(back,q),grip:.18})
  }
}

export function openThighs(r,m,t){
  const hip=v(0,.539,0)
  r.body(hip,-9,6)
  seat(r,hip,81)
  handleSides(r,hip)
  for(const s of sides) {
    const angle=s*(5+35*t),q=ry(angle)
    const knee=offset(r.point('thigh'+side(s)),rot(Z,q),r.legSize[0])
    const ankle=offset(knee,rot(v(0,-.976,.22).normalize(),q),r.legSize[1])
    r.leg(s,ankle,rot(v(0,1,.53),q),q.clone().multiply(rx(-11)).multiply(ry(-s*19)))
    const pad=offset(offset(knee,rot(X,q),s*.105),rot(Z,q),-.056)
    r.box(pad,.064,.179,.173,q)
    const pivot=v(.09*s,.194,0),lever=offset(pad,Y,-.345)
    r.rod(pivot,lever,.022,'frame')
    r.rod(lever,pad,.021,'frame')
    r.rod(offset(pivot,Y,-.03),offset(pivot,Y,.03),.04,'clip')
    const rest=offset(offset(ankle,Y,-.07),rot(Z,q),.067)
    r.box(rest,.166,.035,.27,q,'grit')
    r.rod(rest,lever,.014,'metal')
  }
}
