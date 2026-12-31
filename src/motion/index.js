import {Rig} from './rig.js'
import {v,X,Y,Z,rot,deg,vec,side,fraction,smooth,clamp} from './math.js'
import {benchPress,overheadPress,raise,armCurl,triceps,pulldown,pullUp,cableRow,bentRow,sealRow} from './upper.js'
import {squat,deadlift,lunge,bridge,legMachine,calf} from './lower.js'
import {pushUp,invertedRow,plank} from './floor.js'
import {dip,dbCurl,reverseFly,shrug} from './accessories.js'
import {legPress,splitSquat,extensions} from './machines.js'
import {legRaise,abduction} from './hips.js'
import {straightHandle} from './equipment.js'

const poseByFamily={
  bench:benchPress,push:pushUp,pull:pullUp,pulldown,row:cableRow,press:overheadPress,
  raise,curl:armCurl,tri:triceps,squat,dead:deadlift,lunge,bridge,legext:legMachine,
  legcurl:legMachine,calf,core:plank,
  dip,fly:reverseFly,'db-curl':dbCurl,shrug,'leg-press':legPress,split:splitSquat,
  abduct:abduction,'leg-raise':legRaise,extension:extensions,
}
const exceptions={'row-inverted':invertedRow,'row-bar':bentRow,
  'row-seal':sealRow,'row-seal-top':sealRow,'row-seal-bottom':sealRow}

// Align the two halves of each source take with the timeline's first
// movement, turnaround, second movement and recovery.
const clipTimes={
  push_up:[2,2.3,3.3],chin_up:[1.5,2,4.7],squat:[1.8,2.1,3.5],
  crunch:[1.4,1.55,3.1],pike_push_up:[2,2.3,3.8],handstand_push_up:[2.4,2.7,4.2],
  jumping_jack:[.5,.5,1],
}
const bendJoints={
  knee:['thigh','shin','foot'],
  elbow:['upper_arm','forearm','hand'],
  hip:['neck_01','thigh','shin'],
  ankle:['shin','foot','toes'],
  shoulder:['pelvis','upper_arm','forearm'],
  trunk:['pelvis','spine_03','neck_01'],
  abduction:['shin_l','pelvis','shin_r'],
  sweep:['pelvis','upper_arm','forearm'],
  girdle:['pelvis','clavicle','acromion'],
}
export function angleAt(r,m) {
  const chain=bendJoints[m.angle].map(name=>r.point(r.joints[name]?name:name+side(-1)))
  const [a,b,c]=chain
  // Offset the torso axis to pass through the tracked joint. This prevents
  // shoulder or hip width from adding a false bend to a straight posture.
  if(m.angle==='shoulder'||m.angle==='hip'){
    const axis=vec(r.point('pelvis'),r.point('neck_01'))
    a.copy(b).addScaledVector(axis,m.angle==='shoulder'?-1:1)
  }
  if(m.angle==='sweep')a.copy(b).addScaledVector(Z,.295)
  if(m.angle==='girdle'){
    a.copy(b).addScaledVector(X,-.19)
    c.z=b.z
  }
  if(m.angle==='trunk'){
    // Compare the pelvic and upper trunk axes, so natural spinal curvature
    // does not make a crunch appear first to straighten and then to bend.
    a.copy(b).addScaledVector(rot(Y,r.rotation('pelvis')),-.205)
    c.copy(b).addScaledVector(rot(Y,r.rotation('spine_05')),.303)
  }
  if(m.angle==='abduction'){
    const left=r.point('thigh_l'),right=r.point('thigh_r')
    b.copy(left).lerp(right,.5)
    a.add(vec(left,b))
    c.add(vec(right,b))
  }
  const included=vec(b,a).angleTo(vec(b,c))/deg
  const bend=['knee','elbow','trunk','hip'].includes(m.angle)
  return {value:bend?180-included:included,chain,bend}
}
export function phaseAt(m,u) {
  if(m.hold)return m.phases[0]
  if(m.clip==='side_bend'){
    if(u>=.5)u-=.5
    return m.phases[u>.26?1:0]
  }
  if(m.extra && u>=.80)return m.extra
  if(u<.44)return m.phases[0]
  if(u<.52 && !['squat-body','jack'].includes(m.id))return {label:'Turn',note:m.phases[1].note}
  return m.phases[1]
}
function sampleClip(r,clip,u){
  const t=clipTimes[clip.name]
  const seconds=t?(u<=.44 ? u/.44*t[0] : u<=.52 ? t[0]+(t[1]-t[0])*(u-.44)/.08 :
    u<=.96 ? t[1]+(t[2]-t[1])*(u-.52)/.44 : t[2]+(clip.duration-t[2])*(u-.96)/.04):u*clip.duration
  for(const {name,channel,sample} of clip.tracks){
    const dest=channel==='position'?r.root:r.joints[name].rotation
    dest.fromArray(sample.evaluate(seconds))
  }
  if(clip.name==='chin_up')straightHandle(r,v(0,2.3,0),.605)
}

export function createMotion(data,animations) {
  const clips=new Map(animations.map(c=>[c.name,{
    name:c.name,duration:c.duration,tracks:c.tracks.map(track=>{
      const [name,channel]=track.name.split('.')
      return {name,channel,sample:track.createInterpolant()}
    }),
  }]))
  const rig=new Rig(data)
  return function pose(move,ratio) {
    rig.begin()
    const u=clamp(ratio,0,1)
    if(move.clip){
      sampleClip(rig,clips.get(move.clip),u)
      return rig
    }
    const t=move.extra?smooth(0,.39,u)*(1-smooth(.45,.8,u)):fraction(u)
    const generate=exceptions[move.id]||poseByFamily[move.family]
    generate(rig,move,t,u)
    return rig.finish()
  }
}

