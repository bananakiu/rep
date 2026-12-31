import {v,X,Y,Z,rx,rot,offset,vec,mid,sides} from './math.js'

export function barbell(r,center,half=.855,plate=.172,plates=true){
  const end=d=>offset(center,X,d)
  r.rod(end(-half),end(half),.0145,'metal')
  for(const s of sides){
    const from=half*.70
    r.rod(end(s*(from-.2)),end(s*(from-.055)),.0155,'grit')
    r.rod(end(s*from),end(s*half),.024,'metal')
    r.rod(end(s*from),end(s*(from+.019)),.043,'grit')
    if(plates) {
      const x=from+.053
      r.rod(end(s*(x-.033)),end(s*(x+.033)),plate*.93,'plate')
      r.rod(end(s*(x-.03)),end(s*(x+.03)),plate,'rubber')
      r.rod(end(s*(x+.033)),end(s*(x+.036)),plate*.7,'grit')
      r.rod(end(s*(x+.036)),end(s*(x+.039)),plate*.63,'plate')
      r.rod(end(s*(x+.039)),end(s*(x+.05)),.043,'metal')
      r.rod(end(s*(x+.051)),end(s*(x+.073)),.031,'clip')
    }
    r.rod(end(s*(half-.005)),end(s*(half+.001)),.025,'plate')
  }
}

export function dumbbell(r,center,axis=X,radius=.079){
  const end=d=>offset(center,axis,d)
  r.rod(end(-.126),end(.126),.014,'metal')
  for(const s of sides){
    r.rod(end(.073*s),end(.088*s),.03,'grit')
    r.rod(end(.085*s),end(.153*s),radius,'plate')
    r.rod(end(.152*s),end(.158*s),radius*.86,'rubber')
    r.rod(end(.158*s),end(.16*s),radius*.48,'grit')
  }
}

export function platform(r,cx,cz,w,d,h){
  r.box(v(cx,h/2,cz),w,h,d,undefined,'frame')
  r.box(v(cx,h-.016,cz),w+.006,.032,d+.006)
  r.box(v(cx,.014,cz),w+.015,.028,d+.015,undefined,'rubber')
}

export function post(r,x,z,h,width=.31) {
  r.box(v(x,h/2,z),.052,h,.058,undefined,'frame')
  r.box(v(x,.036,z),width,.052,.058,undefined,'frame')
  for (const s of sides)r.box(v(x+s*(width/2-.025),.03,z),.061,.06,.07,undefined,'rubber')
}

// Angle is elevation above the floor. The upper surface of the pad contacts
// the back of the pelvis a little behind the modeled hip joint.
export function bench(r,hip,angle=0,length=.95,seat=.32,width=.289){
  const q=rx(angle-90)
  const axis=rot(Y,q),normal=rot(Z,q)
  const pad=hip.clone().addScaledVector(normal,-.13).addScaledVector(axis,length*.5-.058)
  r.box(pad,width,length,.07,q,'pad')
  r.box(offset(pad,normal,-.047),width*.85,length*.955,.025,q,'frame')
  r.box(v(0,hip.y-.119,hip.z+seat*.5+.012),width,.07,seat)
  const h=hip.y-.172, start=hip.z-.06
  const end=hip.z-Math.max(.26,Math.abs(axis.z)*length*.78)
  post(r,0,hip.z+seat*.65,h,.41)
  post(r,0,end,h,.447)
  r.box(v(0,h,(end+hip.z+seat*.82)*.5),.07,.06,hip.z+seat*.82-end,undefined,'frame')
  if(angle>3)r.rod(v(0,h,end),offset(offset(pad,axis,.08),normal,-.045),.029,'frame')
  r.rod(v(-.105,h,start),v(.105,h,start),.039,'metal')
}
export function seat(r,hip,backAngle=90){
  if(backAngle)bench(r,hip,backAngle,.79,.33,.35)
  else{
    r.box(v(0,hip.y-.12,hip.z+.089),.37,.07,.46)
    post(r,0,hip.z+.088,hip.y-.15,.50)
  }
}
export function pulley(r,anchor,handle){
  // Only the working section of the cable shows, so the tower cannot hide the anatomy.
  r.rod(anchor,handle,.004,'cable')
  r.rod(offset(anchor,X,-.024),offset(anchor,X,.024),.044,'plate')
  r.rod(offset(anchor,X,-.03),offset(anchor,X,.03),.016,'metal')
  const dir=vec(handle,anchor).normalize()
  r.rod(handle,offset(handle,dir,.036),.012,'grit')
  r.rod(offset(handle,dir,.036),offset(handle,dir,.061),.012,'clip')
}
export function straightHandle(r,c,w) {
  r.rod(offset(c,X,-w),offset(c,X,w),.014,'metal')
  for(const s of sides){
    r.rod(offset(c,X,s*(w-.16)),offset(c,X,s*w),.016,'rubber')
    r.rod(offset(c,X,s*w),offset(c,X,s*(w+.014)),.022,'clip')
  }
}
export function rope(r,a,b,anchor) {
  const center=mid(a,b),join=offset(center,vec(center,anchor).normalize(),.177)
  for(const c of [a,b]){
    const u=vec(join,c).normalize()
    r.rod(join,offset(c,u,.057),.0155,'grit')
    r.rod(offset(c,u,.052),offset(c,u,.09),.031,'plate')
  }
  pulley(r,anchor,join)
}

