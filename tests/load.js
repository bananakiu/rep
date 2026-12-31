import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {readFile} from 'node:fs/promises'
import data from '../assets/rig/human-muscle-rig.json' with {type:'json'}
import {createMotion} from '../src/motion/index.js'

// The app supplies its own anatomical colors. Omit the embedded color texture
// in Node so checks never require a browser or a graphical session.
export async function load() {
  const loader=new GLTFLoader().register(p=>{
    for(const m of p.json.materials)delete m.pbrMetallicRoughness.baseColorTexture
    return {name:'motion-only'}
  })
  const b=await readFile(new URL('../assets/rig/human-muscle-rig.glb',import.meta.url))
  const glb=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
  return {glb,pose:createMotion(data,glb.animations)}
}

