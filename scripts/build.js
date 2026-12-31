import {mkdirSync,writeFileSync,renameSync,watch,readdirSync} from 'node:fs'
import {models,base64,script,text,path} from './common.js'
import {exercises} from '../src/data/exercises.js'
import {muscles,roleDefinition,roleName} from '../src/data/muscles.js'
import {papers,references,evidenceTypes} from '../src/data/evidence.js'
import {findings} from '../src/data/findings.js'
import {jobFor} from '../src/data/roles.js'
import {muscleKeys} from '../src/data/exercises.js'
import {contrasts} from '../src/data/contrast.js'

function save(file,content){
  const dest=path('dist',file)
  writeFileSync(dest+'.tmp',content)
  renameSync(dest+'.tmp',dest)
}
function data(id,obj) {
  return '<script type="application/json" id="'+id+'">'+JSON.stringify(obj).replaceAll('<','\\u003c')+'</script>'
}
function font(name,weight) {
  const url='data:font/woff2;base64,'+base64('assets/type/'+name+'.woff2')
  return '@font-face{font-family:'+name+';src:url('+url+') format("woff2");font-style:normal;font-weight:'+weight+';font-display:swap}'
}
function posters(dir,ids) {
  return Object.fromEntries(ids.map(id=>[id,'data:image/webp;base64,'+base64('assets/'+dir+'/'+id+'.webp')]))
}
async function run() {
  mkdirSync(path('dist'),{recursive:true})
  const code=await script('src/main.js')
  const css=['base','stage','notes','library','mobile'].map(k=>text('src/ui/'+k+'.css')).join('\n')
  const notices={'Rep · MIT':text('LICENSE'),'human-muscle-rig':text('assets/rig/human-muscle-rig.NOTICE.md')}
  for(const file of readdirSync(path('licenses')).sort())if(file.endsWith('.txt'))notices[file.slice(0,-4)]=text('licenses/'+file)
  const assets=models()+data('stills',posters('stills',exercises.map(e=>e.id)))+data('maps',posters('muscles',Object.keys(muscles)))+data('notices',notices)
  const template=text('src/index.html')
    .replace('/*TYPE*/',()=>font('Figtree','300 900')+font('DMMono','400'))
    .replace('/*STYLE*/',()=>css)
  const body=template.replace('/*CODE*/',()=>code)
    .replace('<!--ASSETS-->',()=>assets+data('shell',template))
  save('index.html',body)
  const info=JSON.parse(text('package.json'))
  save('rep-library.json',JSON.stringify({
    version:info.version,license:'MIT',credit:'Copyright (c) 2026 Rep contributors',licenseText:text('LICENSE'),
    note:'Educational roles for a modeled movement. No activation scores. See each source for the tested setup and outcome.',
    roleName,roleDefinition,evidenceTypes,muscles,
    exercises:exercises.map(m=>({...m,jobs:Object.fromEntries(muscleKeys(m).map(key=>[key,jobFor(m,key)]))})),
    papers,contrasts,findings,references,
    modelNote:'Anatomy base IDs refer to human-muscle-rig. Its CC BY 4.0 assets ship separately from this data file.',
    attribution:JSON.parse(text('assets/rig/human-muscle-rig.json')).attribution,
  },null,2)+'\n')
  console.log('Rep · '+exercises.length+' exercises · '+Object.keys(muscles).length+' groups · '+papers.length+' papers · '+(Buffer.byteLength(body)/1048576).toFixed(2)+' MiB · dist/index.html')
}

await run()
if(process.argv.includes('--watch')) {
  let timer,running=Promise.resolve()
  watch(path('src'),{recursive:true},()=>{
    clearTimeout(timer)
    timer=setTimeout(()=>{running=running.then(run).catch(console.error)},130)
  })
  console.log('Watching src. Reload dist/index.html after changes.')
}
