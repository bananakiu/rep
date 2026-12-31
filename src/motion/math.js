import { MathUtils, Vector3, Quaternion, Matrix4 } from 'three'
export const deg = Math.PI/180
export const {clamp,lerp:mix} = MathUtils
export const v = (x=0,y=0,z=0)=>new Vector3(x,y,z)
export const X=v(1),Y=v(0,1),Z=v(0,0,1),down=v(0,-1),back=v(0,0,-1)
export const spin=(axis,angle)=>new Quaternion().setFromAxisAngle(axis,angle*deg)
export const rx=a=>spin(X,a), ry=a=>spin(Y,a), rz=a=>spin(Z,a)
export const rot=(point,q)=>point.clone().applyQuaternion(q)
export const offset=(point,dir,amount)=>point.clone().addScaledVector(dir,amount)
export const mid=(a,b)=>a.clone().lerp(b,.5)
export const vec=(a,b)=>b.clone().sub(a)
export const sine=a=>Math.sin(deg*a),cosine=a=>Math.cos(deg*a)
export const range=(a,b,t)=>clamp((t-a)/(b-a),0,1)
export const smooth=(a,b,t)=>{const x=range(a,b,t);return x*x*(3-2*x)}
export const side=s=>s<0?'_r':'_l'
export const sides=[-1,1]
export const reflect=(x,s)=>v(x.x*s,x.y,x.z)

function basis(direction,secondary) {
  const u=direction.clone().normalize()
  const w=u.clone().cross(secondary)
  if(w.lengthSq()<1e-12)w.crossVectors(u,Math.abs(u.x)<.95?X:Y)
  w.normalize()
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(u,w.clone().cross(u),w))
}
export function align(a,b,c,d) {
  return basis(c,d).multiply(basis(a,b).invert())
}

// Two rigid segments, specified by endpoint and the plane in which to bend.
// Preserve length for unreachable targets, so bad poses are detectable.
export function hinge(origin,target,pole,proximal,distal) {
  const axis=vec(origin,target)
  const distance=clamp(axis.length(),Math.abs(proximal-distal)+.00001,proximal+distal-.00003)
  axis.normalize()
  const along=(distance*distance+proximal*proximal-distal*distal)/(2*distance)
  const out=pole.clone().addScaledVector(axis,-axis.dot(pole)).normalize()
  const joint=offset(origin,axis,along).addScaledVector(out,Math.sqrt(Math.max(0,proximal*proximal-along*along)))
  return {joint,end:offset(origin,axis,distance),normal:out.cross(axis).normalize()}
}
export function fraction(phase) {
  return phase<.44 ? smooth(0,.44,phase) : 1-smooth(.52,.96,phase)
}

