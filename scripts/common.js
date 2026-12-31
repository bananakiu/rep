import { build } from 'esbuild'
import { readFileSync as read } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { createHash } from 'node:crypto'

export const root=fileURLToPath(new URL('..',import.meta.url))
export const path=(...names)=>resolve(root,...names)
export const text=file=>read(path(file),'utf8')
export const base64=file=>read(path(file)).toString('base64')
export function models() {
  const dir='assets/rig/'
  for(const row of text(dir+'SHA256SUMS').trim().split('\n')){
    const [sha,name]=row.split(/\s+/)
    if(createHash('sha256').update(read(path(dir+name))).digest('hex')!==sha)throw Error('Rig checksum mismatch for '+name)
  }
  const raw=JSON.parse(text(dir+'human-muscle-rig.json'))
  const {joints,structures,patches,groups,drivers,attribution,version}=raw
  const data=JSON.stringify({version,joints,structures,patches,groups,drivers,attribution}).replaceAll('<','\\u003c')
  return '<script id="metadata" type="application/json">'+data+'</script><script id="body-data" type="application/octet-stream">'+base64(dir+'human-muscle-rig.glb')+'</script>'
}
export async function script(file) {
  const result=await build({entryPoints:[path(file)],bundle:true,write:false,minify:true,target:'es2022',format:'iife',legalComments:'inline'})
  return result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
}

