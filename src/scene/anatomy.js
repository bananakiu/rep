import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {groupForBase} from '../data/muscles.js'
import {roleOf} from '../data/exercises.js'

export const palette={main:'#ff512a',assist:'#ffb31f',brace:'#17aaa0'}
const rest={bones:'#f1e2c9',connective:'#d4cbbc',muscles:'#929b99',shell:'#a8aea9'}

function layerMaterial(name) {
  return new T.MeshStandardMaterial({name,vertexColors:true,roughness:.69,metalness:.02})
}
function makeTable(data) {
  const byId=new Map(data.structures.map(s=>[s.id,s]))
  const table=new Map(data.structures.map(s=>[s.cell,s]))
  for(const patch of data.patches)table.set(patch.cell,byId.get(patch.covering))
  return table
}
function partFor(mesh,table,samples) {
  const geometry=mesh.geometry.clone()
  mesh.geometry=geometry
  const uv=geometry.attributes.uv
  const color=new T.BufferAttribute(new Float32Array(uv.count*3),3)
  geometry.setAttribute('color',color)
  const cells=new Uint16Array(uv.count)
  const value=new Float32Array(uv.count)
  // UV columns in the CC BY model identify individual anatomical structures.
  // The second coordinate stores the original baked surface shading.
  for(let i=0;i<uv.count;i++) {
    const cell=Math.floor(uv.getX(i)*512)
    cells[i]=cell
    value[i]=.46+.54*T.MathUtils.clamp((uv.getY(i)*8-.5)/7,0,1)
    const structure=table.get(cell)
    if(!structure)continue
    if(!samples.has(structure.id))samples.set(structure.id,{mesh,vertices:[]})
    samples.get(structure.id).vertices.push(i)
  }
  const triangles=new Map()
  const index=geometry.index.array
  for(let i=0;i<index.length;i+=3){
    const structure=table.get(cells[index[i]])
    if(!structure)continue
    if(!triangles.has(structure.id))triangles.set(structure.id,[])
    triangles.get(structure.id).push(index[i],index[i+1],index[i+2])
  }
  const layer=mesh.material.name
  mesh.material=layerMaterial(layer)
  mesh.frustumCulled=false
  mesh.renderOrder=layer==='bones'?1:2
  const extra=new T.BufferGeometry()
  for(const [k,attribute] of Object.entries(geometry.attributes))extra.setAttribute(k,attribute)
  const focus=new T.SkinnedMesh(extra,layerMaterial('selected'))
  focus.bind(mesh.skeleton,mesh.bindMatrix)
  focus.frustumCulled=false
  focus.visible=false
  focus.renderOrder=-2
  return {mesh,focus,cells,value,color,triangles,layer}
}
export function createAnatomy(source,data) {
  const root=clone(source), table=makeTable(data)
  const parts=[],bones={},samples=new Map()
  root.traverse(object=>{
    if(object.isBone)bones[object.name]=object
    if(object.isSkinnedMesh)parts.push(partFor(object,table,samples))
  })
  for(const p of parts)p.mesh.parent.add(p.focus)
  const members=new Map()
  for(const item of data.structures) {
    for(const group of [groupForBase.get(item.base),'@'+item.base]){
      if(!group)continue
      if(!members.has(group))members.set(group,[])
      members.get(group).push(item)
    }
  }

  function paint(move,{mode='roles',muscle=null,filter=null,colorblind=false,isolate=false}={}) {
    const selected=new Set((members.get(muscle)||[]).map(x=>x.id))
    const active=selected.size>0
    const swatches=[]
    for(const [cell,s] of table) {
      const group=groupForBase.get(s.base),role=group&&roleOf(move,group)
      let code=rest[s.layer]
      const opposite=move.side && s.side && s.side!==move.side && ['glutes','gluteSide','hams','quads','rectus','soleus','magnus','ql','obliques'].includes(group)
      const allowed=!filter||filter===role
      const accents=colorblind?{main:'#3268ee',assist:'#f39413',brace:'#ae55ac'}:palette
      if(mode==='anatomy' && s.layer==='muscles')code='#b85a48'
      if(mode==='roles'&&role&&allowed&&!opposite)code=accents[role]
      if(active) {
        code=selected.has(s.id)?(role?accents[role]:'#4974a8'):s.layer==='bones'?'#dddcd5':'#a6aeac'
      }
      swatches[cell]=new T.Color(code)
    }
    for(const {mesh,focus,cells,value,color,triangles,layer} of parts) {
      for(let i=0;i<cells.length;i++){
        const ink=swatches[cells[i]]
        if(!ink)continue
        const l=value[i]
        color.setXYZ(i,ink.r*l,ink.g*l,ink.b*l)
      }
      color.needsUpdate=true
      const bone=layer==='bones'
      const alpha=!active?1:bone?.33:.105
      mesh.visible=mode==='skeleton'?bone:!active||!isolate||bone
      if(active&&isolate&&[...selected].some(id=>triangles.has(id)))mesh.visible=false
      mesh.material.opacity=alpha
      mesh.material.transparent=active
      mesh.material.depthWrite=!active
      mesh.material.needsUpdate=true
      const ids=active?Array.from(selected).flatMap(id=>triangles.get(id)||[]):[]
      focus.visible=ids.length>0
      if(ids.length)focus.geometry.setIndex(ids)
    }
  }

  const temp=new T.Vector3()
  function bounds(key,side,limit=50) {
    const box=new T.Box3()
    for(const member of members.get(key)||[]){
      if(side&&['right','left'].includes(member.side)&&side!==member.side)continue
      const item=samples.get(member.id)
      if(!item)continue
      const {vertices,mesh}=item
      const step=Math.max(1,Math.floor(vertices.length/limit))
      for(let j=0;j<vertices.length;j+=step){
        mesh.getVertexPosition(vertices[j],temp).applyMatrix4(mesh.matrixWorld)
        box.expandByPoint(temp)
      }
    }
    return box
  }
  const ray=new T.Raycaster()
  function pick(ndc,camera) {
    ray.setFromCamera(ndc,camera)
    const visible=parts.flatMap(({mesh,focus})=>[mesh,focus]).filter(m=>m.visible)
    for(const m of visible)m.computeBoundingSphere()
    const hit=ray.intersectObjects(visible,false)[0]
    return hit&&table.get(Math.floor(hit.uv.x*512))
  }
  function apply(rig) {
    rig.apply(bones)
    root.updateMatrixWorld(true)
  }
  return {root,bones,apply,bounds,paint,pick}
}
