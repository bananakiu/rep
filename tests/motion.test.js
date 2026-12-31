import test from 'node:test'
import assert from 'node:assert/strict'
import {load} from './load.js'
import {angleAt,phaseAt} from '../src/motion/index.js'
import {exercises,byId} from '../src/data/exercises.js'
import {v,side,sides,rot,Z} from '../src/motion/math.js'
import {angleNames} from '../src/ui/notes.js'

const {pose,glb}=await load()

test('all movements have smooth, closed, finite paths with reachable hand and foot targets',t=>{
  let err=0,rotation=0,loop=0,count=0
  for(const m of exercises){
    const start=pose(m,0)
    const reference=start.names.map(name=>start.point(name))
    let prev=null
    const measures=[]
    for(let j=0;j<=100;j++){
      const r=pose(m,j/100)
      count++
      const at=m.id+' @ '+j
      const q=r.names.map(name=>r.rotation(name))
      for(let k=0;k<q.length;k++){
        const name=r.names[k],p=r.point(name)
        if(!Number.isFinite(p.length())||(name!=='root'&&p.y<-.008)||p.length()>4)assert.fail(at+' invalid joint '+name)
        if(Math.abs(q[k].length()-1)>1e-5)assert.fail(at+' non-unit rotation for '+name)
        if(prev)rotation=Math.max(rotation,q[k].angleTo(prev[k])*180/Math.PI)
        if(j===100)loop=Math.max(loop,p.distanceTo(reference[k]))
      }
      prev=q
      for(const c of r.contacts)err=Math.max(err,r.point(c.joint).distanceTo(c.target))
      for(const g of r.gear){
        assert.ok(['rod','box'].includes(g.kind))
        assert.ok(g.size.toArray().every(x=>x>0&&x<4),at+' invalid prop')
        assert.ok(Number.isFinite(g.at.length())&&Number.isFinite(g.rotation.length()))
        if(g.kind==='rod'&&g.finish==='plate')assert.ok(g.at.y-g.size.x>-.016,at+' plate below floor')
      }
      const {value,chain}=angleAt(r,m)
      assert.ok(angleNames[m.angle],at)
      assert.ok(value>=0&&value<=180&&chain.every(p=>Number.isFinite(p.length())),at)
      const phase=phaseAt(m,j/100)
      assert.ok(phase.label&&phase.note.length>18,at)
      measures.push(value)
    }
    const span=Math.max(...measures)-Math.min(...measures)
    if(!m.hold&&m.id!=='bench-fly')assert.ok(span>1,m.id+' no visible motion')
  }
  t.diagnostic(count+' poses. Max target gap '+(1000*err).toFixed(1)+' mm. Loop gap '+(1000*loop).toFixed(1)+' mm. Largest step '+rotation.toFixed(1)+'°.')
  assert.ok(err<.008,'target gap above 8 mm')
  assert.ok(rotation<19,'possible flip at a hinge')
  assert.ok(loop<.001,'loop discontinuity above 1 mm')
})
test('observed model differences have the intended direction',()=>{
  const angle=(id,u=.45)=>angleAt(pose(byId[id],u),byId[id]).value
  const span=id=>Math.abs(angle(id,.44)-angle(id,0))
  assert.ok(angle('squat-full')>angle('squat-half')+35)
  assert.ok(angle('bench-wide')+20<angle('bench-close'))
  assert.ok(span('bench-fly')<3)
  assert.ok(span('bench-db')>90)
  assert.ok(span('legext-recline')>72)
  assert.ok(span('legcurl-prone')>86)
  assert.ok(span('legraise-knee')>80)
  assert.ok(span('fly-neutral')>65)
  assert.ok(span('abduct-machine')>45)
  assert.ok(span('calf-stand')>25)
  assert.ok(angle('crunch')>angle('crunch',0)+30)
  assert.ok(span('shrug-wide')>9)
  assert.ok(angle('extension-machine',0)>angle('extension-machine',.44)+25)
  assert.ok(angle('plank')<.2)
  assert.equal(phaseAt(byId.plank,.37).label,'Hold')
  assert.equal(phaseAt(byId['push-plus'],.87).label,'Reach')
  for(const u of [.12,.35,.43,.82]){
    const spread=id=>Math.abs(pose(byId[id],u).point('hand_l').x)
    assert.ok(spread('bench-wide')>spread('bench-close')+.14)
    assert.ok(spread('push-wide')>spread('push-narrow')+.17)
    const h=id=>pose(byId[id],u).point('hand_l').y
    assert.ok(h('push-incline')>h('push-decline')+.22)
    const separation=id=>Math.abs(pose(byId[id],u).point('foot_l').x)
    assert.ok(separation('dead-sumo')>separation('dead-conventional')+.15)
    assert.ok(separation('legpress-wide')>separation('legpress-normal')+.03)
    const bend=id=>angleAt(pose(byId[id],u),{angle:'knee'}).value
    assert.ok(bend('bridge-close')>bend('bridge-single')+28)
  }
})
test('partial rows meet at the midpoint of the full row and stop beneath the pad',()=>{
  const point=(id,t)=>{
    const r=pose(byId[id],t)
    const bar=r.gear.find(g=>g.kind==='rod'&&g.size.y>1.45)
    const pad=r.gear.find(g=>g.finish==='pad')
    assert.ok(bar.at.y+bar.size.x<pad.at.y-pad.size.y/2)
    return bar.at.clone()
  }
  const bottom=point('row-seal',0),top=point('row-seal',.44)
  assert.ok(top.y>bottom.y+.33)
  const mid=bottom.clone().lerp(top,.5)
  for(const [id,u,target] of [['row-seal-bottom',0,bottom],['row-seal-bottom',.44,mid],['row-seal-top',0,mid],['row-seal-top',.44,top]]){
    assert.ok(point(id,u).distanceTo(target)<.0001)
  }
})
test('fixed grips stay on their supports, including through pelvic roll',()=>{
  for(const id of ['pull-up','pull-neutral','dip-bar','legraise-hang','legraise-knee']) {
    const start=sides.map(s=>pose(byId[id],0).grasp(s))
    for(let j=1;j<=50;j++) {
      const r=pose(byId[id],j/50)
      sides.forEach((s,i)=>assert.ok(r.grasp(s).distanceTo(start[i])<.009,id+' hand moved off support'))
    }
  }
})
test('key poses put the actual mesh at the platform or floor',()=>{
  const bones={},meshes=[]
  glb.scene.traverse(b=>{if(b.isBone)bones[b.name]=b;if(b.isSkinnedMesh)meshes.push(b)})
  const r=pose(byId['bench-30'],0),pt=v()
  const table=new Map(r.data.structures.map(x=>[x.cell,x]))
  for(const id of ['split-lean','split-upright','bridge-close','legpress-normal','legpress-out','dip-bench','plank-side','push-wide','abduct-side']){
    for(const u of [0,.25,.46]){
      const rig=pose(byId[id],u)
      rig.apply(bones)
      glb.scene.updateMatrixWorld(true)
      const plate=id.startsWith('legpress')&&rig.gear.find(g=>g.kind==='box'&&g.finish==='grit')
      const normal=plate&&rot(Z,plate.rotation)
      let ground=Infinity,contact=Infinity
      for(const m of meshes){
        const uv=m.geometry.attributes.uv
        for(let k=0;k<uv.count;k+=6){
          const part=table.get(Math.floor(uv.getX(k)*512))
          if(!part)continue
          m.getVertexPosition(k,pt).applyMatrix4(m.matrixWorld)
          ground=Math.min(ground,pt.y)
          if(part.side==='left'&&/foot|ankle/.test(part.group+' '+part.base)){
            const offset=plate?plate.at.clone().sub(pt).dot(normal)-plate.size.z/2:pt.y
            contact=Math.min(contact,offset)
          }
        }
      }
      if(plate)assert.ok(Math.abs(contact)<.012,id+' plate contact '+contact)
      else assert.ok(Math.abs(ground)<.014,id+' ground contact '+ground)
      if(id.startsWith('split'))assert.ok(Math.abs(contact-.411)<.013,id+' unsupported rear foot')
    }
  }
})

