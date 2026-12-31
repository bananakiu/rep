import {v,X,Y,Z,rx,ry,side,sides,mix,mid,rot,vec,offset,down,back,sine,cosine,smooth} from './math.js'
import {barbell,seat,post,dumbbell,platform} from './equipment.js'
const middleShoulders=r=>mid(r.point('upper_arm_r'),r.point('upper_arm_l'))
const standingArms=(r,swing=0)=>{
  for(const s of sides){
    const a=r.point('upper_arm'+side(s))
    const dir=v(s*.228,-1,swing*s+.07).normalize()
    r.arm(s,offset(a,dir,.504),v(.05*s,0,-1),{turn:-77,grip:.18})
  }
}

export function squat(r,m,t) {
  const front=m.id==='squat-front',mine=m.id==='squat-landmine',goblet=m.id==='squat-goblet'||mine
  const deep=m.id==='squat-full'
  const maxBend=deep?134:m.id==='squat-half'?86:111
  const bend=7+(maxBend-7)*t
  const shinAngle=(mine?.311:front||goblet?.35:.292)*bend
  const z=.398*sine(shinAngle)-.42*sine(bend-shinAngle)
  const y=.064+.398*cosine(shinAngle)+.42*cosine(bend-shinAngle)
  const lean=(front||goblet?2:6)+(mine?10:front||goblet?18:deep?35:32)*t
  const hip=v(0,y,z)
  r.body(hip,lean,-lean*.64)
  for(const s of sides)r.leg(s,v(.148*s,.064,0),v(s*(.076+.13*t),0,1),ry(-s*11))
  r.shoulders(front?68:goblet?28:40,front?9:goblet?3:-8)
  const q=rx(lean)
  const at=(x,y,z)=>rot(v(x,y,z),q).add(middleShoulders(r))
  if(mine){
    const pivot=v(0,.065,1.931)
    const y=middleShoulders(r).y-.061
    const z=pivot.z-Math.sqrt(1.973**2-(y-pivot.y)**2)
    const c=v(0,y,z),dir=vec(c,pivot).normalize()
    for(const s of sides)r.grab(s,offset(c,X,s*.044),v(.23*s,-1,.074),offset(Y,Z,.58).normalize(),v(-s,0,0))
    r.rod(offset(c,dir,-.055),pivot,.017,'metal')
    r.rod(offset(c,dir,.153),offset(c,dir,.235),.164,'plate')
    r.rod(offset(c,dir,.135),offset(c,dir,.239),.043,'grit')
    r.box(pivot,.242,.13,.138,undefined,'rubber')
  }else if(goblet){
    const c=at(0,-.06,.247)
    for(const s of sides)r.grab(s,offset(c,X,.078*s),v(.12*s,-1,.24),rot(Y,q),v(-s,0,0))
    dumbbell(r,c,rot(Y,q),.088)
  }else if(front){
    const c=at(0,.08,.119)
    for(const s of sides)r.grab(s,offset(c,X,s*.228),rot(v(.10*s,-.055,1),q),rot(back,q),rot(Y,q),.5)
    barbell(r,c,.882,.178)
  }else{
    const c=at(0,.055,-.091)
    for(const s of sides)r.grab(s,offset(c,X,s*.375),rot(v(.42*s,-.96,-.66),q),rot(Y,q),rot(Z,q))
    barbell(r,c,.882,.178)
  }
}

export function deadlift(r,m,t) {
  const rom=m.id==='dead-romanian',sumo=m.id==='dead-sumo'
  // Start every hinge at lockout so that depth is aligned when comparing.
  const bend=rom?t:smooth(0,.99,t)
  const sit=rom?bend:smooth(.27,1,t)
  const hip=v(0,.879-(rom?.125:sumo?.416:.355)*sit-(sumo?.042:0)*(1-sit),
                mix(-.018,rom?-.306:sumo?-.202:-.302,bend))
  const lean=3+(rom?68:sumo?48:57)*bend
  r.body(hip,lean,-lean*.59)
  for(const s of sides){
    r.leg(s,v(s*(sumo?.345:.133),.064,0),v(s*(sumo?.815:.07),0,1),ry(s*(sumo?15:-16)))
  }
  r.shoulders(lean,4+3*bend,0)
  const a=r.point('upper_arm_l'),w=sumo?.191:.266
  const z=(rom?.128:.115)+.033*Math.sin(bend*Math.PI)
  const dz=z+.029-a.z
  const drop=Math.sqrt(Math.max(.06,.5173**2-dz*dz-(w-.002-a.x)**2))
  const center=v(0,a.y-drop-.073,z)
  for(const s of sides)r.grab(s,offset(center,X,s*w),v(.17*s,0,-1),down,back)
  barbell(r,center,.902,.19)
}

export function lunge(r,m,t) {
  const fixed=m.id==='lunge-static',lean=m.id==='lunge-lean'
  const step=fixed?1:smooth(0,.48,t)
  const bend=fixed?t:smooth(.32,1,t)
  const leanAngle=3+(lean?34:8)*bend
  const hip=v(0,.878-.085*step-.337*bend-.025*Math.sin(step*Math.PI),.286*step+.153*bend)
  r.body(hip,leanAngle,-.62*leanAngle)
  r.leg(-1,v(-.118,.064+.107*Math.sin(step*Math.PI),.659*step),v(-.038,0,1),ry(19))
  const heel=25*step+34*bend
  r.leg(1,v(.112,.064+.129*sine(heel),.127*(1-cosine(heel))),v(.064,0,1),rx(heel).multiply(ry(-20)),heel)
  r.shoulders(8)
  standingArms(r,.141*step)
}

export function bridge(r,m,t) {
  const bench=m.id==='thrust-bar',two=m.id==='bridge-floor'||bench
  const near=m.id==='bridge-close'
  const angle=bench?-61-29*t:-89-31*t
  const pivot=v(0,bench?.435:.105,0)
  const hip=pivot.clone().sub(rot(v(0,.504,-.004),rx(angle)))
  r.body(hip,angle,bench?16-6*t:7)
  if(!bench){
    // Flex through the upper back instead of forcing the head through the floor.
    r.local('spine_05',rx(31*t))
    r.root.add(vec(middleShoulders(r),pivot))
    hip.copy(mid(r.point('thigh_l'),r.point('thigh_r')))
  }
  const distance=bench?.921:near?.641:.934
  r.leg(-1,v(-.098,.064,distance),v(-.03,0,1),ry(16))
  if(two)r.leg(1,v(.098,.064,distance),v(.03,0,1),ry(-16))
  else{
    const a=r.point('thigh_l')
    r.leg(1,offset(a,v(.068,.58,.81).normalize(),.817),v(0,1,-.65),rx(-58).multiply(ry(-20)))
  }
  if(bench){
    platform(r,0,-.061,.835,.278,.34)
    const bar=offset(hip,Y,.133)
    barbell(r,bar,.858,.172)
    r.rod(offset(bar,X,-.169),offset(bar,X,.169),.041,'pad')
    for(const s of sides)r.grab(s,offset(bar,X,s*.188),v(s,.21,.04),Z,down)
  }else{
    for(const s of sides){
      const a=r.point('upper_arm'+side(s))
      r.arm(s,offset(a,v(.21*s,-.091,.97).normalize(),.514),v(s,.38,0),{palm:down,direction:Z,grip:.075})
    }
  }
}

export function legMachine(r,m,t) {
  const prone=m.id==='legcurl-prone',curl=m.family==='legcurl'
  const tilt=prone?90:m.id==='legext-recline'?-50:0
  const hip=v(0,prone?.61:.617,0)
  r.body(hip,tilt,prone?-15:5)
  const a=prone?94+106*t:curl?89-98*t:1+87*t
  const dir=prone?v(0,-cosine(a),-sine(a)):v(0,-cosine(a),sine(a))
  const upper=prone?v(0,.006,-.422):v(0,.001,.422)
  const roller=prone?v(0,sine(a),-cosine(a)):v(0,sine(a),cosine(a)).multiplyScalar(curl?-1:1)
  let knee,at
  for (const s of sides) {
    knee=r.point('thigh'+side(s)).add(upper)
    const ankle=offset(knee,dir,.399)
    const legPole=prone?v(0,-1,-.58):v(0,.8,1)
    r.leg(s,ankle,legPole,rx(prone?a+11:-a+6).multiply(ry(-s*21)))
    at=offset(offset(knee,dir,.316),roller,.09)
  }
  if(prone) {
    r.box(v(0,.48,.244),.351,.091,1.218)
    post(r,0,-.206,.46,.447)
    post(r,0,.695,.46,.447)
    for(const s of sides)r.arm(s,v(.25*s,.421,.821),v(s,-.76,-.45),{turn:-78,grip:.3})
  }else {
    seat(r,hip,90+tilt)
    for(const s of sides) {
      const a=r.point('upper_arm'+side(s))
      const wrist=offset(a,v(s*.19,-.88,.413),.479)
      r.arm(s,wrist,v(.18*s,-.17,-1),{turn:-86,grip:.56})
      const handle=r.grasp(s)
      r.rod(offset(handle,Z,-.095),offset(handle,Z,.096),.015,'rubber')
      r.rod(offset(handle,Z,-.095),v(.175*s,hip.y-.12,-.072),.013,'frame')
    }
    if(curl)r.rod(v(-.243,.708,.297),v(.243,.708,.297),.048,'pad')
  }
  const rail=prone?-.422:.422
  r.rod(v(-.206,at.y,at.z),v(.206,at.y,at.z),.058,'pad')
  r.rod(v(-.22,at.y,at.z),v(.284,at.y,at.z),.019,'metal')
  r.rod(v(.277,at.y,at.z),v(.277,knee.y,rail),.026,'frame')
  r.rod(v(.252,knee.y,rail),v(.304,knee.y,rail),.049,'clip')
  r.rod(v(.28,knee.y,rail),v(.28,.033,rail),.026,'frame')
}

export function calf(r,m,t) {
  const sitting=m.id==='calf-seat',angle=-10+38*t
  const dir=rx(angle)
  // Rotate about the balls of the feet so raising the heels cannot skate the toes.
  const floor=.096
  const ankleY=floor+.064*cosine(angle)+.128*sine(angle)
  const ankleZ=.128-.128*cosine(angle)+.064*sine(angle)
  const hip=sitting?v(0,.575,0):v(0,ankleY+.815,ankleZ)
  r.body(hip,sitting?2:1,-2)
  for(const s of sides){
    r.leg(s,v(.122*s,ankleY,ankleZ+(sitting?.419:0)),v(.061*s,.07,1),dir.clone().multiply(ry(-s*19)),angle)
  }
  platform(r,0,sitting?.57:.15,.474,.126,floor)
  if(sitting) {
    seat(r,hip,null)
    const knee=r.point('shin_l')
    r.rod(v(-.244,knee.y+.097,knee.z-.075),v(.244,knee.y+.097,knee.z-.075),.055,'pad')
    r.rod(v(0,.049,.25),v(0,knee.y+.1,knee.z-.075),.027,'metal')
    for(const s of sides)r.arm(s,v(.241*s,.675,.283),v(.41*s,-.64,-.56),{turn:-75,grip:.37})
  }else{
    standingArms(r)
    for(const s of sides) {
      const shoulder=r.point('upper_arm'+side(s))
      r.box(v(s*.133,shoulder.y+.111,shoulder.z),.125,.082,.29)
      r.rod(v(s*.133,shoulder.y+.108,-.165),v(s*.133,shoulder.y+.108,-.312),.024,'frame')
      r.rod(v(s*.133,.025,-.312),v(s*.133,1.799,-.312),.019,'metal')
      r.rod(v(s*.133,shoulder.y+.036,-.312),v(s*.133,shoulder.y+.179,-.312),.032,'frame')
    }
    r.box(v(0,.026,-.311),.55,.052,.091,undefined,'frame')
  }
}

