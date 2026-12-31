import {v,X,Y,Z,rx,ry,rot,side,sides,mix,mid,offset,vec,sine,cosine,smooth,down,back} from './math.js'
import {barbell,dumbbell,bench,seat,post,pulley,rope,straightHandle} from './equipment.js'

export function benchPress(r,m,t) {
  const incline=m.tilt
  const hips=v(0,incline<0?.656:.517,0)
  const up=1-t
  r.body(hips,incline-90,4)
  if(incline<0) {
    r.feet(.137,.573,.303)
    declineBench(r,hips,incline)
  }else{
    r.feet(.176,.401)
    bench(r,hips,incline)
  }
  r.shoulders(42+.46*incline+up*(41+.44*incline),-6+3*up)
  let bar
  for(const s of sides) {
    const a=r.point('upper_arm'+side(s))
    if(m.id==='bench-fly'){
      // A constant mild bend and an arc centered on each shoulder.
      const phi=101*t-5
      const dir=v(s*sine(phi),cosine(phi),.085).normalize()
      const c=r.arm(s,offset(a,dir,.494),v(.04*s,-.03,-1),{turn:-74})
      dumbbell(r,c,Z,.071)
      continue
    }
    const db=m.equipment==='Dumbbells'
    const x=db?mix(.162,.317,t):(m.grip??.297)
    const near=Math.abs(x-Math.abs(a.x))
    const wz=mix(.028,.096*cosine(incline)+.14*sine(incline),t)
    const height=Math.sqrt(Math.max(.094,.516**2-(near-.002)**2-.028**2))
    const bottom=.178*cosine(incline)-.051*sine(incline)+(incline<0?.021:0)
    const wy=mix(height,bottom-.073,t)
    const c=v(x*s,a.y+wy+.073,a.z+wz+.045)
    const elbow=v(s*(x<.24?.38:.77),-.86,.68)
    const actual=r.grab(s,c,elbow,Y,Z)
    if(db)dumbbell(r,actual)
    else bar=v(0,c.y,c.z)
  }
  if(bar)barbell(r,bar,.864,.147)
}

export function standingOrSeated(r,seated=false) {
  const hip=v(0,seated?.491:.882,0)
  r.body(hip,seated?-8:-3,seated?8:3)
  r.feet(seated?.137:.136,seated?.44:.004)
  if(seated)seat(r,hip,82)
}

export function overheadPress(r,m,t) {
  standingOrSeated(r,m.seated)
  r.shoulders(60+108*t,-4+6*t,1+6*t)
  const db=m.equipment==='Dumbbells'
  let bar
  for(const s of sides){
    const a=r.point('upper_arm'+side(s))
    const x=db?mix(.35,.19,t):.277
    const forward=db?.108*(1-t):.165*(1-smooth(.37,1,t))+.024
    const top=Math.sqrt(Math.max(.11,.516**2-(x-.002-Math.abs(a.x))**2-.041**2))
    const c=v(s*x,a.y+.073+mix(db?.082:.043,top,t),a.z+forward+.045)
    const actual=r.grab(s,c,v(.82*s,-.98,.56),Y,Z)
    if(db)dumbbell(r,actual)
    else bar=v(0,c.y,c.z)
  }
  if(bar)barbell(r,bar,.754,.132)
}

export function raise(r,m,t) {
  standingOrSeated(r)
  const front=m.id==='raise-front',bent=m.id==='raise-bent'
  const a=(front?7:12)+(front?84:78)*t
  r.shoulders(a,-2+4*t,2*t)
  for(const s of sides) {
    const start=r.point('upper_arm'+side(s))
    const dir=front?v(.16*s,-cosine(a),sine(a)):v(s*sine(a),-cosine(a),.102)
    const palm=front?v(0,-sine(a),-cosine(a)):v(-s*cosine(a),-sine(a),0)
    if(bent) {
      const target=offset(offset(start,dir.normalize(),r.armSize[0]),Z,.243)
      const handle=r.arm(s,target,dir.clone().sub(Z),{direction:Z,palm})
      dumbbell(r,handle,dir,.063)
    }else{
      const target=offset(start,dir.normalize(),.511)
      const handle=r.arm(s,target,front?v(0,-sine(a),-cosine(a)):back,{palm,direction:dir})
      dumbbell(r,handle,front?X:Z,.067)
    }
  }
}

export function armCurl(r,m,t) {
  standingOrSeated(r)
  const neutral=m.id==='curl-hammer',reverse=m.id==='curl-reverse'
  const hands=[]
  for(const s of sides) {
    const a=r.point('upper_arm'+side(s))
    // The forearm rotates around the elbow. Hand orientation is a separate
    // axial rotation, so a change of grip cannot change the elbow path.
    const upper=v(s*.186,-.976,.078).normalize()
    const elbow=offset(a,upper,r.armSize[0])
    const bend=19+116*t
    const axis=v(0,-cosine(bend),sine(bend))
    const target=offset(elbow,axis,r.armSize[1])
    const palm=neutral?v(-s,0,0):v(0,sine(bend),cosine(bend)).multiplyScalar(reverse?-1:1)
    hands.push(r.arm(s,target,vec(a,elbow),{palm,direction:axis}))
  }
  const anchor=v(0,.085,.655)
  const center=mid(...hands)
  if(neutral)rope(r,...hands,anchor)
  else {
    straightHandle(r,center,.301)
    pulley(r,anchor,center)
  }
}

export function triceps(r,m,t) {
  const high=m.id==='tri-overhead'
  r.body(v(0,.878,0),high?7:9,high?-7:-9)
  r.feet(.14,.01)
  r.shoulders(high?160:4,high?5:-4,high?4:0)
  const hands=[]
  for(const s of sides) {
    const a=r.point('upper_arm'+side(s))
    const dir=high?v(.157*s,.986,-.035):v(.14*s,-1,.135)
    const elbow=offset(a,dir.normalize(),r.armSize[0])
    const angle=high?(-98+104*t):(81-76*t)
    const fore=v(-.102*s,(high?1:-1)*cosine(angle),sine(angle)).normalize()
    const wrist=offset(elbow,fore,r.armSize[1])
    hands.push(r.arm(s,wrist,dir,{palm:v(-s,0,0),direction:fore}))
  }
  rope(r,...hands,high?v(0,.56,-.76):v(0,2.03,.649))
}

export function pulldown(r,m,t) {
  const wide=m.id==='pulldown-wide',under=m.id==='pulldown-under'
  const hip=v(0,.493,0)
  r.body(hip,-11-5*t,3)
  r.feet(.115,.451)
  seat(r,hip,null)
  r.rod(v(-.298,.588,.266),v(.298,.588,.266),.045,'pad')
  r.rod(v(0,.554,.266),v(0,.115,.266),.021,'frame')
  r.shoulders(165-129*t,3-11*t,9-13*t)
  const w=wide?.408:.208
  const a=r.point('upper_arm_l')
  const height=Math.sqrt(Math.max(.11,.514**2-(w-a.x)**2-(under?.17:.115)**2))
  const center=v(0,a.y+mix(height+.073,.015,t),a.z+.144+.031*t)
  for(const s of sides)r.grab(s,offset(center,X,w*s),under?v(.08*s,-.91,.92):v(.964*s,-1,.15),Y,under?back:Z)
  straightHandle(r,center,w+.077)
  pulley(r,v(0,1.97,.061),center)
}

export function pullUp(r,m,t) {
  const neutral=m.id==='pull-neutral'
  const width=neutral?.237:.303
  const axis=neutral?Z:X
  const hang=-5-11*t
  r.body(v(0,1.16+.578*t,-.036-.039*t),hang,-6)
  r.shoulders(170-139*t,1-10*t,13-18*t)
  const a=r.point('upper_arm_l')
  // Keep the grip fixed by translating the whole linked system, not the bar.
  const topReach=Math.sqrt(Math.max(.085,.513**2-(width-a.x+(neutral?.029:-.002))**2-(neutral?.079:.046)**2))
  const target=v(0,a.y+mix(topReach+.073,.081,t),a.z+mix(.076,.185,t))
  r.root.add(vec(target,v(0,2.3,0)))
  for(const s of sides) {
    const ankle=offset(r.point('thigh'+side(s)),v(-s*.022,-.98,.072),.812)
    r.leg(s,ankle,v(.018*s,0,1),rx(31).multiply(ry(-s*21)))
    const handle=v(width*s,2.3,0)
    r.grab(s,handle,v((neutral?.4:.97)*s,-.86,-.46),Y,neutral?v(-s,0,0):Z)
    if(neutral){
      r.rod(offset(handle,axis,-.18),offset(handle,axis,.18),.015,'rubber')
      r.rod(offset(handle,axis,-.18),v(s*width,2.3,-.227),.016,'metal')
    }
  }
  const bearer=v(0,2.3,neutral?-.22:0)
  straightHandle(r,bearer,.605)
}

export function cableRow(r,m,t) {
  const wide=m.id==='row-wide'
  const hip=v(0,.432,0)
  r.body(hip,9-14*t,-5+6*t)
  r.feet(.122,.719,.126)
  seat(r,hip,null)
  for(const s of sides)r.box(v(.133*s,.036,.793),.197,.051,.287,rx(-.1),'grit')
  r.shoulders(69*(1-t)+18,14-23*t)
  const shoulder=r.point('upper_arm_l')
  const x=wide?.354:.111
  const center=v(0,shoulder.y-mix(.164,wide?.11:.26,t),shoulder.z+mix(wide?.52:.55,wide?.183:.16,t))
  for(const s of sides){
    const c=offset(center,X,x*s)
    r.grab(s,c,v((wide?1:.53)*s,wide?-.38:-1,-.85),Z,wide?down:v(-s,0,0))
    if(!wide)r.rod(offset(c,Z,-.087),offset(c,Z,.087),.016,'rubber')
  }
  if(wide)straightHandle(r,center,x+.082)
  else r.rod(offset(center,X,-x),offset(center,X,x),.012,'metal')
  pulley(r,v(0,.625,1.06),center)
}

export function bentRow(r,m,t) {
  r.body(v(0,.777,-.187),55,-22)
  r.feet(.139,.012)
  r.shoulders(60-52*t,8-17*t)
  const shoulder=r.point('upper_arm_l')
  const center=v(0,shoulder.y+mix(-.549,-.258,t),shoulder.z+mix(.018,-.04,t))
  for(const s of sides)r.grab(s,offset(center,X,s*.294),v(.44*s,.28,-1),down,back)
  barbell(r,center,.803,.144)
}


// A decline pad continues under the thighs. Two padded rollers support the
// knee crease and hold the lower leg without a level frame crossing the pad.
function declineBench(r,hips,incline){
  const q=rx(incline-90)
  const along=rot(Y,q),normal=rot(Z,q)
  const pad=offset(offset(hips,normal,-.13),along,.273)
  r.box(pad,.299,1.224,.07,q)
  r.box(offset(pad,normal,-.047),.237,1.208,.025,q,'frame')
  for(const distance of [-.51,.474]){
    const at=offset(offset(pad,along,distance),normal,-.055)
    post(r,0,at.z,at.y,.456)
  }
  const knee=r.point('shin_l'),ankle=r.point('foot_l')
  const a=v(0,knee.y-.091,knee.z-.036)
  const b=v(0,ankle.y+.067,ankle.z+.09)
  const mount=offset(offset(pad,along,-.53),normal,-.046)
  r.rod(mount,a,.026,'frame')
  r.rod(a,b,.025,'frame')
  for(const c of [a,b]){
    r.rod(offset(c,X,-.24),offset(c,X,.24),.019,'metal')
    for(const s of sides)r.rod(offset(c,X,.058*s),offset(c,X,.227*s),.053,'pad')
  }
}

export function sealRow(r,m,t){
  // All three versions follow one bar trajectory. Cutting at its midpoint
  // changes the working interval without changing the bench or grip.
  const lift=mix(m.range[0],m.range[1],t)
  const y=.966
  r.body(v(0,y,0),90,-7)
  for(const s of sides) {
    const hip=r.point('thigh'+side(s))
    const aim=v(.033*s,.009,-1).normalize()
    r.leg(s,offset(hip,aim,.8205),down,rx(64).multiply(ry(-s*17)))
  }
  const pad=y-.136
  r.box(v(0,pad,-.036),.279,.06,1.208)
  r.box(v(0,pad-.04,-.036),.21,.022,1.202,undefined,'frame')
  for(const z of [-.493,.182])post(r,0,z,pad-.049,.576)
  r.shoulders(86-72*lift,11-21*lift)
  const center=v(0,mix(y-.598,pad-.071,lift),mix(.504,.417,lift))
  for(const s of sides)r.grab(s,offset(center,X,.274*s),v(.51*s,.23,-1),down,back)
  barbell(r,center,.837,.153)
}
