import * as T from 'three'
import {exercises,byId} from '../src/data/exercises.js'
import {muscles} from '../src/data/muscles.js'
import {loadBody,metadata} from '../src/scene/assets.js'
import {createStudio} from '../src/scene/studio.js'
async function main(){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
  const body=await loadBody()
  const actor=createStudio(body,metadata())
  document.body.append(renderer.domElement)
  let active
  const angles={frontDelt:22,sideDelt:36,rearDelt:151,cuff:137,serratus:45,teres:151,triceps:148,brachioradialis:17,wrists:145,obliques:29,ql:167,gluteSide:150,hipFlexors:20,tfl:44,rotators:160,hams:180,shortHam:151,gastro:180,soleus:173}
  const atlas=location.hash==='#muscles'
  window.draw=function(index,percent,width,height,mode,yaw,elevation,transparent) {
    const key=Object.keys(muscles)[index]
    const move=atlas?{...byId['raise-side'],roles:{main:[key],assist:[],brace:[]}}:exercises[index]
    if(index!==active){
      actor.load(move)
      active=index
    }
    const state=actor.cameraState
    actor.paint(atlas?{mode:'roles',muscle:key,setup:false}: {mode})
    actor.shadows(!transparent)
    renderer.setSize(width,height)
    renderer.setClearColor(0xf2f3ee,transparent?0:1)
    actor.seek(atlas?.08:percent)
    if(atlas){
      const group=muscles[key]
      actor.frame(key)
      const angle=angles[key]??(group.region==='Back'||key==='glutes'?180:0)
      actor.fit(width,height,{...state,yaw:angle,pitch:3,zoom:['abs','deepCore','ql','tibialis','soleus','gastro','rectus','hipFlexors'].includes(key)?.78:1.08})
    }else actor.fit(width,height,{...state,yaw:yaw??state.yaw,pitch:elevation??state.pitch})
    renderer.render(actor.scene,actor.camera)
    return renderer.domElement.toDataURL('image/webp',.91)
  }
  window.entries=atlas?Object.keys(muscles):exercises.map(m=>m.id)
}
main().catch(e=>console.error(e.stack))

