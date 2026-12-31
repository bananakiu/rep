import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

// The body is embedded at build time. No fetch, storage or runtime SDK.
export async function loadBody() {
  const tag=document.querySelector('#body-data')
  const text=atob(tag.textContent.trim())
  const bytes=new Uint8Array(text.length)
  for(let i=0;i<text.length;i++)bytes[i]=text.charCodeAt(i)
  // Colors come from the anatomical UVs, not the model's default palette.
  const loader=new GLTFLoader().register(parser=>{
    for(const m of parser.json.materials)delete m.pbrMetallicRoughness.baseColorTexture
    return {name:'RepMaterial'}
  })
  return loader.parseAsync(bytes.buffer,'')
}
export function metadata(){
  return JSON.parse(document.querySelector('#metadata').textContent)
}

