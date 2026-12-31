import {$,icon,escape as e,tell} from './base.js'
import {exercises,families} from '../data/exercises.js'
import {contrasts} from '../data/contrast.js'
import {papers} from '../data/evidence.js'
import {muscles} from '../data/muscles.js'
import {hashFor} from './route.js'
import {describe,exportImage} from './export.js'
import {link} from './notes.js'

const row=(key,glyph,title,note)=>'<button class="export-row" data-choice="'+key+'">'+icon(glyph,21)+'<span><strong>'+e(title)+'</strong><small>'+e(note)+'</small></span>'+icon('next')+'</button>'
export function setupSheets(ctx) {
  const {s,data,notices}=ctx,dialog=$('sheet'),body=$('sheetBody')
  const hosted=()=>/^https?:$/.test(location.protocol)
  function show(title,markup){
    $('sheetTitle').textContent=title
    body.innerHTML=markup
    dialog.showModal()
    body.scrollTop=0
  }
  function about(){
    const license=Object.entries(notices).map(([name,notice])=>'<details><summary>'+e(name)+'</summary><pre>'+e(notice)+'</pre></details>').join('')
    show('About Rep','<h3 style="margin-top:0">A free, open-source muscle atlas</h3><p>'+exercises.length+' movements in '+families.length+' families, '+Object.keys(muscles).length+' muscle groups, '+contrasts.length+' studied pairs and '+papers.length+' research papers. The viewer runs locally. No accounts or tracking.</p>'+
    '<h3>How to explore</h3><p>Select a muscle on the moving model or in the list. Try <b>Isolate</b> to see deep structures. Choose <b>Compare</b> in the exercise library to browse studied pairs. To compare any two movements, use <b>Compare</b> beside the exercise name and change either side.</p>'+
    '<p>The colors describe typical roles over a complete movement. Gray regions can still work. Positions and angles are illustrations. The app cannot measure your activity, assess your technique or provide medical guidance.</p>'+
    '<h3>Controls</h3><p class="fine">Drag to rotate. Pinch or scroll on the model to zoom. Use the layers button to hide equipment, change the palette or see the skeleton.</p>'+
    [['Find an exercise','/'],['Play or pause','Space'],['Step through a rep','← →'],['Compare','C'],['Expand the viewer','F'],['Close or go back','Esc']].map(([label,key])=>'<div class="keys"><span>'+label+'</span><kbd>'+key+'</kbd></div>').join('')+
    '<h3>Privacy</h3><p>Bookmarks and display preferences stay in this browser when local storage is available. Opening a study takes you to its publisher or PubMed. No connection is needed to read the summaries.</p>'+
    '<h3>Credits &amp; licenses</h3><p>Rep’s original code and written content are available under MIT. The 3D anatomy and adaptations use CC BY 4.0. Rep changes the colors and timing, adds movements and pairs the model with equipment.</p>'+
    '<p class="fine">'+e(data.attribution)+'</p>'+link('https://github.com/robin38n/human-muscle-rig/releases/tag/v'+data.version,'Model v'+data.version)+' &nbsp; '+link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')+license)
  }
  function share(){
    show('Share & save','<p>'+e(s.a.name)+(s.b?' &nbsp; / &nbsp; '+e(s.b.name):'')+'</p>'+
      row('image','image','Save image','A PNG of this view with muscle roles and research credits.')+
      row('notes','book','Copy notes','Exercise details, muscle roles and the study link when available.')+
      (hosted()?row('link','link','Copy link','Open this combination and pause at the same point in the rep.'):
        row('view','download','Save this view','An offline HTML copy of Rep that opens on this selection.'))+
      '<p class="fine">Nothing is posted or uploaded.</p>')
  }
  async function copy(text) {
    try{
      await navigator.clipboard.writeText(text)
      dialog.close()
      tell('Copied')
    }catch{
      if(!$('copyFallback'))body.insertAdjacentHTML('beforeend','<p class="fine">Select and copy the text below.</p><textarea id="copyFallback" readonly rows="5" aria-label="Text to copy"></textarea>')
      const el=$('copyFallback')
      el.value=text
      el.select()
    }
  }
  body.addEventListener('click',async ev=>{
    const btn=ev.target.closest('[data-choice]')
    if(!btn)return
    btn.disabled=true
    try{
      const key=btn.dataset.choice
      if(key==='view'){
        await downloadView(hashFor(s,true))
        dialog.close()
      }
      if(key==='notes')await copy(describe(s))
      if(key==='link')await copy(location.origin+location.pathname+hashFor(s,true))
      if(key==='image'){await exportImage(ctx);dialog.close()}
    }catch(error){
      console.warn(error.message)
      btn.querySelector('small').textContent='The browser could not export this view. You can still copy the notes.'
    }finally{btn.disabled=false}
  })
  return {about,share}
}

// Save a clean page without any current DOM, browser path or saved list.
import {saveBlob} from './export.js'
async function downloadView(hash){
  const shell=$('shell')
  if(!shell)throw Error('Unavailable in this build')
  const source=JSON.parse(shell.textContent)
  const safeTag=element=>element.outerHTML
  const code=$('runtime').textContent
  const tags=['metadata','body-data','stills','maps','notices','shell'].map(id=>safeTag($(id))).join('')
  const html=source.replace('<body>','<body data-view="'+e(hash)+'">')
    .replace('/*CODE*/',()=>code)
    .replace('<!--ASSETS-->',()=>tags)
  saveBlob(new Blob([html],{type:'text/html'}),'Rep.html')
}
