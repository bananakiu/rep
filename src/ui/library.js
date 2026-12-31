import {$,escape as e,icon,pressed} from './base.js'
import {byId,exercises,normalize,matchesMuscle,searchMoves,roleOf} from '../data/exercises.js'
import {groupForBase,muscles,roles,roleName,regionOrder} from '../data/muscles.js'
import {searchPairs,kinds,pairRegions} from '../data/directory.js'
import {studiesFor,evidenceTypes} from '../data/evidence.js'
import {targetGroups} from '../data/search.js'
import {sectionNames} from './notes.js'

const equipment=[...new Set(exercises.map(m=>m.equipment))].sort()
const targetRegions=[...new Set(exercises.map(m=>m.region))]
const availableKeys=Object.keys(muscles)
const emptyFilters=()=>({role:'',muscle:'',region:'',equipment:'',kind:''})
const kindLabels=Object.fromEntries(kinds.map(key=>[key,evidenceTypes[key][0]]))
const makeFilter=(key,label,list,active,labels={})=>'<label class="select" title="'+label+'"><select aria-label="'+label+'" data-option="'+key+'"><option value="">'+label+'</option>'+
  list.map(v=>'<option value="'+e(v)+'"'+(active===v?' selected':'')+'>'+e(labels[v]||v)+'</option>').join('')+'</select>'+icon('down',14)+'</label>'

function searchScore(move,query,muscle,anchor) {
  const normalized=normalize(query)
  const name=normalize(move.name)
  let total=normalized?(name===normalized?500:name.startsWith(normalized)?200:name.includes(normalized)?140:0):0
  if(muscle)total+=({main:60,assist:35,brace:10})[roleOf(move,muscle)]||0
  if(anchor){
    if(studiesFor(move.id,anchor.id).length)total+=14
    if(move.family===anchor.family)total+=24
    if(move.id===anchor.pair)total+=4
  }
  return total
}
export function createLibrary({state:s,bases,stills,maps,choose,inspect,bookmark,loadPair}){
  const dialog=$('library'),find=$('find'),results=$('results')
  let page,filters,slot,anchor
  function open(next='exercises',options={}) {
    slot=options.slot??(s.b?1:0)
    anchor=s.b?(slot?s.a:s.b):null
    page=next
    filters={...emptyFilters(),muscle:options.muscle||''}
    find.value=options.query||''
    paint()
    if(!dialog.open)dialog.showModal()
    if(options.focus||matchMedia('(pointer:fine)').matches)find.focus({preventScroll:true})
    else dialog.querySelector('[data-library][aria-pressed="true"]').focus({preventScroll:true})
  }
  function paint() {
    for(const el of dialog.querySelectorAll('[data-library]'))pressed(el,page===el.dataset.library)
    const atlas=page==='muscles',pairs=page==='pairs'
    find.placeholder=pairs?'Search comparisons…':atlas?'Search names, e.g. lats or soleus…':page==='saved'?'Search saved exercises…':'Search exercises or muscles…'
    $('filterOptions').innerHTML=(pairs?
      makeFilter('region','All regions',pairRegions,filters.region)+makeFilter('kind','All outcomes',kinds,filters.kind,kindLabels):
      (filters.muscle?
      '<button id="clearMuscle" class="chip" aria-label="Clear selected muscle">'+e(muscles[filters.muscle].name)+icon('close',14)+'</button>'+
      makeFilter('role','All roles',roles,filters.role,sectionNames):makeFilter('region','All regions',atlas?regionOrder:targetRegions,filters.region))+
      (atlas?'':makeFilter('equipment','All equipment',equipment,filters.equipment)))+
      (find.value||Object.values(filters).some(Boolean)?'<button data-clear-filters class="subtle">Clear</button>':'')
    populate()
  }
  function exerciseCard(m) {
    const saved=s.saved.includes(m.id),active=m===(slot?s.b:s.a)
    const activeTarget=filters.muscle||targetGroups(find.value.trim()).find(key=>roleOf(m,key))
    const role=activeTarget&&roleOf(m,activeTarget)
    const detail=role?'<span class="dot '+role+'"></span>'+roleName[role]+' · '+m.equipment:m.equipment
    const tag=anchor&&studiesFor(m.id,anchor.id).length
    return '<article class="lift-card">'+
      '<button class="lift" data-exercise="'+m.id+'" aria-pressed="'+active+'">'+
        '<img decoding="async" loading="lazy" alt="" src="'+stills[m.id]+'">'+
        (tag?'<span class="shared-study">'+icon('book',13)+'Shared study</span>':active?'<span class="shared-study">'+icon('check',13)+'Selected</span>':'')+
        '<span class="tile-title">'+e(m.name)+'</span><small>'+detail+'</small></button>'+
      '<button type="button" class="card-save" data-bookmark="'+m.id+'" aria-pressed="'+saved+'" title="'+(saved?'Unsave':'Save')+'" aria-label="'+(saved?'Unsave ':'Save ')+e(m.name)+'">'+icon('bookmark',17)+'</button></article>'
  }
  function atlasCard(key) {
    const group=muscles[key]
    const count=searchMoves({muscle:key}).length
    return '<button class="atlas-card" '+(count?'data-target="'+key+'"':'data-inspect="'+key+'"')+'><img decoding="async" loading="lazy" alt="" src="'+maps[key]+'"><span><strong>'+e(group.name)+'</strong><small>'+e(group.term)+'</small>'+
      '<em>'+(count?count+' exercise'+(count===1?'':'s'):'View anatomy')+icon('arrow',14)+'</em></span></button>'
  }
  function muscleResults(query) {
    const keys=availableKeys.filter(key=>(!filters.region||filters.region===muscles[key].region)&&matchesMuscle(key,query))
    const needle=normalize(query)
    const targets=targetGroups(query)
    const parts=needle&&!filters.region?[...bases.values()].filter(x=>{
      if(targets.length)return targets.includes(groupForBase.get(x.base))
      const words=normalize(x.names.en+' '+x.names.la+' '+x.base)
      return needle.split(' ').every(w=>words.includes(w))
    }):[]
    for(const item of parts){
      const key=groupForBase.get(item.base)
      if(key&&!keys.includes(key))keys.push(key)
    }
    const extras=!parts.length?'':'<details class="other-parts"'+(!keys.length?' open':'')+'><summary>Inspect individual structures ('+parts.length+')</summary><div>'+
      parts.map(p=>'<button class="part-row" data-inspect="@'+p.base+'"><span>'+e(p.names.en)+'<small>'+e(p.names.la||p.layer)+'</small></span>'+icon('next',17)+'</button>').join('')+'</div></details>'
    return (keys.length||extras?'<div class="result-label"><span>Choose a muscle to find exercises</span></div>':'')+
      regionOrder.map(region=>{
        const list=keys.filter(k=>muscles[k].region===region)
        return list.length?'<h3>'+e(region)+'</h3><div class="atlas-grid">'+list.map(atlasCard).join('')+'</div>':''
      }).join('')+extras
  }
  function pairResults(query){
    const list=searchPairs({...filters,query,current:s.a})
    if(!list.length)return ''
    return '<div class="result-label"><span>Compared in research</span><small aria-live="polite">'+list.length+(list.length===1?' pair':' pairs')+'</small></div>'+
      '<div class="duos">'+list.map(({a,b,title,labels,study})=>{
        const label=kindLabels[study.kind]
        const active=(s.a===a&&s.b===b)||(s.b===a&&s.a===b)
        return '<button class="duo" data-pair="'+a.id+' '+b.id+'" aria-pressed="'+active+'">'+
          '<span class="duo-art">'+[a,b].map(m=>'<img alt="" src="'+stills[m.id]+'" loading="lazy" decoding="async">').join('')+'</span>'+
          '<span class="duo-body"><span class="duo-label"><span class="tag '+study.kind+'">'+e(label)+'</span>'+study.year+'</span>'+
          '<strong>'+e(title)+'</strong><span>'+e(labels[0])+' <i>vs</i> '+e(labels[1])+'</span></span></button>'
      }).join('')+'</div>'
  }
  function populate(preserve=false){
    const top=results.scrollTop,query=find.value.trim(),saved=page==='saved'
    let view=''
    if(page==='muscles')view=muscleResults(query)
    else if(page==='pairs')view=pairResults(query)
    else{
      const list=searchMoves({...filters,query,saved:saved?s.saved:undefined}).filter(m=>m!==anchor)
      const score=m=>searchScore(m,query,filters.muscle,anchor)
      list.sort((a,b)=>score(b)-score(a))
      if(list.length){
        const info=anchor?'Choose '+(slot?'B':'A')+' to compare with '+anchor.name:filters.muscle?muscles[filters.muscle].name:saved?'Your saved exercises':'Exercise library'
        view='<div class="result-label"><span>'+e(info)+'</span><small aria-live="polite">'+list.length+(list.length===1?' result':' results')+'</small></div>'+
        '<div class="tile-grid">'+list.map(exerciseCard).join('')+'</div>'
      }
    }
    if(!view) {
      const none=saved&&!s.saved.length
      view='<div class="empty">'+icon(none?'bookmark':'search',31)+'<h3>'+(none?'Save a lift for later':'No matches')+'</h3><p>'+
      (none?'Tap the bookmark on a movement. Saved exercises stay in this browser.':'Try a different name or clear a filter.')+
      '</p><button class="outline" '+(none?'data-library="exercises"':'data-clear-filters')+'>'+(none?'Browse exercises':'Clear search')+'</button></div>'
    }
    results.innerHTML=view
    results.scrollTop=preserve?top:0
  }
  dialog.addEventListener('click',ev=>{
    const btn=ev.target.closest('button')
    if(!btn)return
    const d=btn.dataset
    if(d.library)open(d.library,{slot})
    if(d.bookmark){
      bookmark(d.bookmark)
      if(page==='saved')populate(true)
      else {
        const saved=s.saved.includes(d.bookmark)
        pressed(btn,saved)
        btn.title=saved?'Unsave':'Save'
        btn.setAttribute('aria-label',btn.title+' '+byId[d.bookmark].name)
      }
    }
    if(d.target)open('exercises',{slot,muscle:d.target})
    if(d.pair){
      dialog.close()
      loadPair(...d.pair.split(' ').map(id=>byId[id]))
    }
    if(d.exercise){
      dialog.close()
      choose(byId[d.exercise],slot,filters.muscle||null)
    }
    if(d.inspect){dialog.close();inspect(d.inspect)}
    if(btn.id==='clearMuscle')open('muscles',{slot})
    if('clearFilters' in d)open(page,{slot})
  })
  find.addEventListener('input',()=>populate())
  find.addEventListener('keydown',event=>{
    if(event.isComposing||!['Enter','ArrowDown'].includes(event.key))return
    const first=results.querySelector('button')
    if(first){
      event.preventDefault()
      if(event.key==='Enter')first.click()
      else first.focus()
    }
  })
  $('filterOptions').addEventListener('change',ev=>{
    const key=ev.target.dataset.option
    if(!key)return
    filters[key]=ev.target.value
    paint()
    dialog.querySelector('[data-option="'+key+'"]')?.focus({preventScroll:true})
  })
  return {open}
}
