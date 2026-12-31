import {$,escape as e,icon,pressed,text} from './base.js'
import {muscles,groupForBase,roles,roleName,roleDefinition} from '../data/muscles.js'
import {byId,regionOf,roleOf,searchMoves} from '../data/exercises.js'
import {studiesFor,papers,references,evidenceTypes} from '../data/evidence.js'
import {comparison,partnersFor} from '../data/contrast.js'
import {jobFor} from '../data/roles.js'
import {highlightFor} from '../data/findings.js'

export const modes={roles:'Muscle map',anatomy:'All muscles',skeleton:'Skeleton'}
export const angleNames={elbow:'Elbow bend',knee:'Knee bend',hip:'Hip bend',ankle:'Ankle angle',shoulder:'Arm lift',trunk:'Trunk bend',girdle:'Collarbone tilt',sweep:'Arm sweep',abduction:'Thigh separation'}
const angleDescriptions={
  abduction:'Angle between the two thigh directions, drawn from a shared point. Parallel thighs read near 0°.',
  sweep:'Upper arm relative to a forward reference. An arm directly out to the side reads 90°.',
  girdle:'The angle of the collarbone line above horizontal, projected onto the front plane.',
  elbow:'Upper arm to forearm. A straight elbow reads 0°.',
  knee:'Thigh to shin. A straight knee reads 0°.',
  hip:'Trunk to thigh. Standing in line reads near 0°. The torso line includes the spine.',
  ankle:'Shin to forefoot. A right angle reads 90°.',
  shoulder:'Upper arm relative to the trunk axis. The arm at the side reads near 0°.',
  trunk:'Angle between the pelvis and upper trunk axes. Matching orientations read 0°.',
}
const dot=role=>'<i aria-hidden="true" class="dot '+(role||'neutral')+'"></i>'
export const letter=i=>'<span class="letter '+(i?'b':'')+'">'+(i?'B':'A')+'</span>'
export const link=(url,label)=>'<a class="action" target="_blank" rel="noopener noreferrer" href="'+e(url)+'">'+e(label)+icon('out',15)+'</a>'
const source=p=>p.author+' '+p.year
const tag=type=>'<span class="tag '+type+'">'+evidenceTypes[type][0]+'</span>'
const explain=(key,txt)=>'<button class="action" data-paper="'+key+'">'+e(txt)+icon('arrow',16)+'</button>'
export const sectionNames={main:'Main movers',assist:'Assisting muscles',brace:'Stabilizers'}
const titleFor=m=>m.name.includes(' · ')?m.name.split(' · ')[1]:m.name
export const groupOf=key=>key?.startsWith('@')?groupForBase.get(key.slice(1)):key
export const partName=(key,bases)=>key?.startsWith('@')?bases.get(key.slice(1))?.names.en:muscles[key]?.name

function single({a,settings,fallback}) {
  const insight=highlightFor(a),companion=byId[a.pair]
  const filter=settings.filter
  return '<div class="intro"><div class="between"><h2>'+e(titleFor(a))+'</h2></div><p>'+e(a.setup)+'</p>'+
    (insight?'<button class="insight" data-paper="'+insight.study.key+'"><span>'+e(insight.line)+'</span><small>'+icon('book',14)+e(evidenceTypes[insight.study.kind][0])+' · '+insight.study.year+icon('arrow',15)+'</small></button>':explain('anatomy','Anatomy only · see why'))+'</div>'+
    roles.filter(role=>a.roles[role].length).map(role=>{
      const keys=a.roles[role]
      return '<section class="role-block '+role+(filter&&filter!==role?' dim':'')+'">'+
        '<button class="role-head" data-filter="'+role+'" aria-pressed="'+(role===filter)+'" title="'+(filter===role?'Show all roles':fallback?'Explain this role':'Highlight this role')+'">'+dot(role)+
          '<strong>'+sectionNames[role]+'</strong><span>'+keys.length+'</span><i>'+(filter===role?'Show all':icon(fallback?'down':'eye',16))+'</i></button>'+
          (filter===role?'<p class="fine def">'+roleDefinition[role]+'</p>':'')+
        keys.map(key=>'<button data-muscle="'+key+'" class="part-row"><span>'+e(muscles[key].name)+'</span>'+icon('next',15)+'</button>').join('')+
      '</section>'
    }).join('')+
    (a.side?'<p class="fine lead">This view emphasizes the right side for the single-sided action.</p>':'')+
    '<div class="learn"><button data-with="'+companion.id+'">'+icon('compare',18)+'Compare with '+e(a.family===companion.family?companion.label:companion.name)+icon('next',15)+'</button></div>'+keyDetails()
}
function keyDetails(){
  return '<details class="legend"><summary>How to read this map</summary><p>Color describes each muscle’s job over a whole rep. These roles are anatomy-based interpretations. Color does not quantify effort or switch on and off with each frame.</p>'+
    roles.map(r=>'<p><strong>'+dot(r)+roleName[r]+'</strong> &nbsp;'+roleDefinition[r]+'</p>').join('')+
    '<p>Gray areas may still contribute. A missing role means Rep hasn’t assigned one.</p></details>'
}
function comparisonRows({a,b,changed}) {
  const c=comparison(a,b)
  const displayed=c.rows.filter(row=>!changed||row.changed)
  const measured=c.rows.some(row=>row.signals.some(Boolean))
  const shared=c.paper
  const top=shared?
    '<div class="intro"><div class="between"><h2>'+(c.matched?'What changes':'Study context')+'</h2>'+tag(shared.kind)+'</div><p>'+e(c.summary)+'</p>'+
    '<div class="study-links">'+[shared,...c.shared.filter(p=>p!==shared)].map(p=>explain(p.key,source(p))).join('')+'</div></div>':
    '<div class="intro"><div class="between"><h2>What changes</h2>'+tag('anatomy')+'</div>'+
    [a,b].map((m,i)=>'<div class="inline-key">'+letter(i)+'<p>'+e(m.setup)+'</p></div>').join('')+
    '<p class="fine">No head-to-head study in Rep. You can compare roles without ranking activation.</p></div>'
  return top+
    '<div class="table-top"><strong>Muscle roles</strong><button class="chip" data-changes aria-pressed="'+changed+'">'+icon(changed?'check':'filter',15)+'Differences only</button></div>'+
    '<div class="keyline">'+[a,b].map((m,i)=>'<span>'+letter(i)+e(a.family===b.family?m.label:m.name)+'</span>').join('')+'</div>'+
    '<div class="comparison"><div class="compare-line row-title"><span>Muscle</span><span>A</span><span>B</span></div>'+
    (displayed.map(({key,roles,signals,name})=>'<button class="compare-line" data-muscle="'+key+'"><b>'+e(name)+'</b>'+
      roles.map((role,i)=>'<span class="cell"><span>'+ (role?dot(role)+({main:'Main',assist:'Assist',brace:'Brace'})[role]:'<span title="Role not mapped">—</span>')+'</span>'+
      (signals[i]?'<small>'+e(signals[i])+'</small>':'')+'</span>').join('')+'</button>').join('')||
      '<p class="fine no-change">Both maps show the same roles. Rep has no separate muscle differences tagged for this pair.</p>')+'</div>'+
    (measured?'<p class="fine legend-line">Labels below each role show findings from '+e(source(shared))+'. Compare each muscle across the two setups.</p>':'')+
    '<p class="fine legend-line">A dash means no role assigned. Other muscles may still work.</p>'+keyDetails()
}

function musclePartners(move,group){
  const options=partnersFor(move.id,group)
  if(!options.length)return ''
  return '<section class="muscle-pairs"><h3>Compare '+e(muscles[group].name.toLowerCase())+'</h3>'+
    options.map(opt=>{
      const other=byId[opt.id]
      const kind=papers.find(p=>p.key===opt.study).kind
      return '<button class="muscle-pair" data-partner="'+opt.id+'"><span>'+e(other.name)+'</span>'+tag(kind)+icon('next',15)+'</button>'
    }).join('')+'</section>'
}
function detail({a,b,settings,canPlay,maps},bases){
  const key=settings.muscle,group=groupOf(key),record=muscles[group]
  const part=key.startsWith('@')?bases.get(key.slice(1)):null
  const member=part?.names.la || record?.term
  const name=partName(key,bases)
  const moves=b?[a,b]:[a]
  const pair=b&&group&&!part?comparison(a,b):null
  const result=pair?.rows.find(row=>row.key===group&&row.signals.some(Boolean))
  const related=[...new Set(moves.flatMap(m=>studiesFor(m.id)).filter(p=>p.focus.includes(group)))]
  const others=group?searchMoves({muscle:group}).length:0
  const jobs=moves.map(move=>jobFor(move,group))
  const sharedJob=b&&jobs[0]&&jobs[0]===jobs[1]
  const perMove=moves.map((move,i)=>{
    const role=roleOf(move,group)
    return '<div class="what-row"><div class="between"><span>'+(b?letter(i):'')+e(move.name)+'</span>'+
      '<span class="role-badge">'+dot(role)+(roleName[role]||'Unmapped')+'</span></div>'+
      (result?.signals[i]?'<span class="observed">'+e(evidenceTypes[pair.paper.kind][0])+' · '+e(result.signals[i])+'</span>':'')+
      '<p>'+(role?e(sharedJob?move.setup:jobs[i]):'There’s no specific role for this structure on this map. That does not imply inactivity.')+'</p></div>'
  }).join('')
  const parts=record?.bases.map(base=>bases.get(base)).filter(Boolean)||[]
  return '<button class="action back" data-clear>'+icon('back',16)+'All working muscles</button>'+
    '<div class="intro"><div class="eyebrow">'+e(record?.region || part?.layer)+'</div><h2>'+e(name)+'</h2>'+
    (member&&name!==member?'<div class="latin">'+e(member)+'</div>':'')+(record?'<p>'+(sharedJob?'<b>In both movements</b> · '+e(jobs[0]):e(record.action))+'</p>':'')+
    (!canPlay&&record?'<img class="map-still" alt="'+e(name)+' location" src="'+maps[group]+'">':'')+
    (canPlay?'<div class="flex opts"><button class="outline" data-frame>'+icon('frame',17)+'Focus</button>'+
      '<button class="outline" data-isolate aria-pressed="'+settings.isolate+'">'+icon('eye',17)+'Isolate</button></div>':'')+'</div>'+
    perMove+
    (part&&record?'<p class="fine lead">Roles refer to the '+e(record.name.toLowerCase())+' group. Research may have sampled a different part.</p>':'')+
    (result?'<button class="insight" data-paper="'+pair.paper.key+'"><span>'+e(pair.summary)+'</span><small>'+icon('book',14)+e(source(pair.paper))+icon('arrow',15)+'</small></button>':'')+
    (!b&&group&&!part?musclePartners(a,group):'')+
    (others?'<button class="find-more" data-find="'+group+'">'+icon('search')+'<span>Find exercises for '+e(record.name.toLowerCase())+'</span><strong>'+others+'</strong>'+icon('next',15)+'</button>':'')+
    (part&&record?'<button class="action" data-muscle="'+group+'">'+icon('layers',16)+'See all of '+e(record.name.toLowerCase())+'</button>':'')+
    (!part&&parts.length>1?'<div class="segments"><h3>Individual muscles</h3><p class="fine">View each part on the model. Roles are assigned to the group.</p>'+
    parts.map(s=>'<button class="part-row" data-muscle="@'+s.base+'"><span>'+e(s.names.en)+'</span>'+icon('next',15)+'</button>').join('')+'</div>':'')+
    (related.length?'<h3 class="below">Related research</h3>'+related.map(p=>explain(p.key,p.title)).join(''):'')
}
function studyCard(p) {
  return '<article class="study" id="paper-'+p.key+'"><div class="between">'+tag(p.kind)+'<span class="fine">'+e(source(p))+'</span></div><h3>'+e(p.title)+'</h3><p class="fine">'+e(p.protocol)+'</p><p>'+e(p.finding)+'</p>'+
    (p.caveat?'<p class="fine caution">'+e(p.caveat)+'</p>':'')+
    '<div class="between">'+link(p.url,'Read on PubMed')+(p.doi?link('https://doi.org/'+p.doi,'Journal'):'')+'</div></article>'
}
function research({a,b}){
  const moves=b?[a,b]:[a],shared=studiesFor(a.id,b?.id)
  const regions=new Set(moves.map(regionOf))
  if(moves.some(m=>['jack','dead','lunge','squat','bridge','push','core','row'].includes(m.family)))regions.add('trunk')
  if(moves.some(m=>m.id==='jack'))regions.add('lower')
  const literature=moves.map(m=>studiesFor(m.id).filter(p=>!shared.includes(p)))
  const kinds=new Set([...shared,...literature.flat()].map(p=>p.kind))
  const caption=b?shared.length?'Both conditions appear in the same study. Check which movements and muscle regions the authors compared.':'No shared study in Rep. Evidence for one movement alone cannot rank the two.':
    shared.length?'The model illustrates the movement. Each study tested its own setup, load and group of people.':'This map is based on joint actions. Rep has no study for this exact setup.'
  return '<div class="intro"><h2>'+(b?'Evidence for this pair':'Research')+'</h2><p>'+caption+'</p></div>'+
    (kinds.size?'<div class="definitions">'+[...kinds].map(k=>'<details><summary>What does “'+evidenceTypes[k][0].toLowerCase()+'” mean?</summary><p class="fine">'+evidenceTypes[k][1]+'</p></details>').join('')+'</div>':'')+
    shared.map(studyCard).join('')+
    (b?moves.map((m,i)=>literature[i].length?'<div class="study-label">'+letter(i)+e(m.name)+'</div>'+literature[i].map(studyCard).join(''):'').join(''):'')+
    '<section id="paper-anatomy" class="study">'+tag('anatomy')+'<h3>Why these muscles?</h3><p>Rep groups muscles by how they move or stabilize the joints in the modeled exercise. The roles are editorial estimates, including for muscles the researchers didn’t measure.</p><p class="fine">Anatomy & Physiology · Oregon State University</p>'+
    [...regions].map(key=>link(references[key].url,references[key].title)).join('<br>')+'</section>'+
    studyCard(papers[0])
}

function trace(move,values,i,pin,ratio,isPair) {
  const low=Math.min(...values),high=Math.max(...values)
  const x=u=>12+u*296,y=deg=>72-60*deg/180
  const points=values.map((v,j)=>x(j/(values.length-1))+','+y(v).toFixed(1)).join(' ')
  const axis=d=>'<line x1="12" x2="308" y1="'+y(d)+'" y2="'+y(d)+'" stroke="#d6dfd7" stroke-dasharray="3 4"/>'
  const color=i?'#00786e':'#1c302e'
  return '<div class="joint">'+(isPair?'<div class="study-label">'+letter(i)+e(move.name)+'</div>':'')+
    '<div class="between"><h3>'+angleNames[move.angle]+'</h3><strong id="degrees'+i+'"></strong></div>'+
    '<div class="chart" data-chart="'+i+'"><svg viewBox="0 0 320 86" role="img" aria-label="Model angle from '+Math.round(low)+' to '+Math.round(high)+' degrees over the repetition">'+
    [0,90,180].map(axis).join('')+
    '<polyline fill="none" stroke="'+color+'" stroke-width="2.3" points="'+points+'"/>'+
    (pin?'<g transform="translate('+x(ratio)+' '+y(pin.value)+')"><path d="M0 -70V70" stroke="#08796f" stroke-dasharray="3 3"/><circle r="5.5" fill="white" stroke="#08796f" stroke-width="2"/></g>':'')+
    '<g id="cursor'+i+'"><path d="M0 -72V72" stroke="#e65029"/><circle r="5.5" fill="#ff512a" stroke="white" stroke-width="2"/></g></svg>'+
    '<div class="between"><small>0%</small><small>'+(high-low<.05?'Hold':Math.round(low)+'–'+Math.round(high)+'°')+'</small><small>100%</small></div></div>'+
    (pin?'<div class="diff">Pinned at '+Math.round(pin.value)+'°<span id="diff'+i+'"></span></div>':'')+
    '<p class="fine">'+angleDescriptions[move.angle]+'</p></div>'
}
function motion(s,traces){
  const {a,b,pins,pinnedAt}=s
  if(!s.canPlay)return '<div class="intro"><h2>Motion</h2><p>Enable WebGL 2 to explore the modeled angles and scrub through a repetition.</p></div>'
  return '<div class="intro"><h2>Joint motion</h2><p>Pin a pose, then move the playhead to compare it with another point in the rep.</p>'+
    '<button class="outline" data-pin aria-pressed="'+!!pins.length+'">'+icon('pin',17)+(pins.length?'Clear pinned pose':'Pin this pose')+'</button></div>'+
    (b?[a,b]:[a]).map((m,i)=>trace(m,traces[i],i,pins[i],pinnedAt,!!b)).join('')+
    '<p class="fine foot">Illustrative angles between three points on the right side of this model. They depend on the animation. They do not measure your form or prescribe a range of motion.</p>'
}

export function renderNotes(s,bases,viewport,resetScroll=true){
  const {a,b,tab,settings}=s
  const all=new Set([a,b].filter(Boolean).flatMap(m=>studiesFor(m.id)))
  text($('paperCount'),all.size?String(all.size):'')
  for(const el of $('tabs').children){
    pressed(el,el.dataset.tab===tab)
    if(el.dataset.tab==='motion')el.hidden=s.fallback
  }
  const body=$('noteBody')
  const previous=body.scrollTop
  body.innerHTML=tab==='motion'?motion(s,viewport.traces()):tab==='research'?research(s):
    settings.muscle?detail(s,bases):b?comparisonRows(s):single(s)
  body.scrollTop=resetScroll?0:previous
}
export function updateReadout(s,values){
  if(s.tab!=='motion')return
  values.forEach((n,i)=>{
    if(!$('degrees'+i))return
    text($('degrees'+i),Math.round(n)+'°')
    $('cursor'+i).setAttribute('transform','translate('+(12+s.ratio*296)+' '+(72-n/3)+')')
    if($('diff'+i)&&s.pins[i]){
      const diff=Math.round(n)-Math.round(s.pins[i].value)
      text($('diff'+i),(diff>0?'+':'')+diff+'° change')
    }
  })
}

