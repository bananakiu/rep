import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import rig from '../assets/rig/human-muscle-rig.json' with {type:'json'}
import {families,exercises,byId,muscleKeys,roleOf,searchMoves,regionOf} from '../src/data/exercises.js'
import {muscles,roles,groupForBase,roleDefinition,regionOrder} from '../src/data/muscles.js'
import {jobFor} from '../src/data/roles.js'
import {evidenceTypes,papers,studiesFor,references} from '../src/data/evidence.js'
import {highlightFor,findings} from '../src/data/findings.js'
import {searchPairs,kinds,pairRegions} from '../src/data/directory.js'
import {describe} from '../src/ui/export.js'
import {variationJobs} from '../src/data/variation-jobs.js'
import {comparison,contrasts,partnersFor} from '../src/data/contrast.js'
import {readRoute,hashFor} from '../src/ui/route.js'

const unique=values=>assert.equal(new Set(values).size,values.length,'Repeated value in '+values.join(' '))
const bases=new Map(rig.structures.map(s=>[s.base,s]))
test('one linkable ID and valid partner, cue and muscle jobs for each variation',()=>{
  unique(families.map(g=>g.key))
  unique(exercises.map(m=>m.id))
  assert.deepEqual(families.flatMap(g=>g.variations),exercises)
  for(const m of exercises){
    assert.match(m.id,/^[a-z][a-z0-9-]*$/)
    assert.equal(byId[m.id],m)
    assert.ok(m.pair&&byId[m.pair]&&m.pair!==m.id,m.id+' companion')
    assert.ok(m.name&&m.equipment&&m.region&&references[regionOf(m)])
    assert.ok(m.setup.length>30,m.id)
    assert.ok(m.seconds>0&&m.roles.main.length>0)
    assert.equal(m.phases.length,m.hold?1:2)
    assert.deepEqual(Object.keys(m.roles),roles)
    unique(muscleKeys(m))
    for(const key of muscleKeys(m)){
      assert.ok(muscles[key],m.id+' unknown muscle '+key)
      assert.ok(jobFor(m,key)?.length>25,m.id+' missing job for '+key)
      assert.ok(!Object.values(roleDefinition).includes(jobFor(m,key)),m.id+' generic role '+key)
    }
  }
})
test('anatomy bases map to exactly one group and every group has working exercises',()=>{
  unique(Object.values(muscles).flatMap(m=>m.bases))
  for(const [key,group] of Object.entries(muscles)){
    assert.ok(regionOrder.includes(group.region),group.name)
    assert.ok(group.action.length>25)
    for(const base of group.bases){
      assert.equal(groupForBase.get(base),key)
      assert.equal(bases.get(base)?.layer,'muscles',base)
    }
    const hits=searchMoves({muscle:key})
    assert.ok(hits.length>0,key)
    assert.deepEqual(hits,exercises.filter(m=>!!roleOf(m,key)))
    assert.equal(hits.length,roles.flatMap(role=>searchMoves({muscle:key,role})).length)
  }
})
test('all evidence keys, study conditions, outcomes, links and short summaries resolve',()=>{
  unique(papers.map(p=>p.key))
  unique(papers.map(p=>p.url))
  for(const paper of papers){
    assert.ok(evidenceTypes[paper.kind])
    assert.match(paper.url,/^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/\d+\/$/)
    assert.ok(paper.author&&paper.year>=1900&&paper.finding.length>=35)
    if(paper.doi)assert.match(paper.doi,/^10\.\d+\//)
    for(const id of paper.motions)assert.ok(byId[id],paper.key+' '+id)
    for(const k of paper.focus)assert.ok(muscles[k],paper.key+' '+k)
  }
  for(const key of Object.keys(findings))assert.ok(byId[key])
  for(const m of exercises){
    const highlight=highlightFor(m),linked=studiesFor(m.id)
    if(!linked.length)assert.equal(highlight,null)
    else assert.ok(highlight?.study&&linked.includes(highlight.study),m.id+' has no matching snapshot')
  }
})
test('every annotated pair has a shared study and swaps its muscle results in place',()=>{
  unique(contrasts.map(c=>[c.a,c.b].sort().join('/')))
  for(const c of contrasts){
    const a=byId[c.a],b=byId[c.b]
    assert.ok(a&&b)
    const before=comparison(a,b),after=comparison(b,a)
    assert.equal(before.paper?.key,c.study,c.a+' / '+c.b)
    assert.ok(studiesFor(a.id,b.id).includes(before.paper))
    assert.equal(before.summary,after.summary)
    for(const [key,values] of Object.entries(c.signals)){
      assert.equal(values.length,2)
      assert.ok(before.paper.focus.includes(key),'Missing study focus '+c.study+' '+key)
      for(const [i,m] of [a,b].entries())if(values[i])assert.ok(roleOf(m,key),m.id+' signal on an unmapped muscle '+key)
      const r=before.rows.find(row=>row.key===key),q=after.rows.find(row=>row.key===key)
      assert.ok(r&&q,key+' '+c.study)
      assert.deepEqual(r.signals,values)
      assert.deepEqual(r.signals,q.signals.slice().reverse())
      assert.deepEqual(r.roles,q.roles.slice().reverse())
      if(values.some(v=>/growth/i.test(v)))assert.equal(before.paper.kind,'growth')
    }
  }
})
test('arbitrary pairs preserve the union of roles without inventing a study or a ranking',()=>{
  for(const [i,a] of exercises.entries())for(const b of exercises.slice(i+1)){
    const c=comparison(a,b)
    const keys=new Set([...muscleKeys(a),...muscleKeys(b)])
    assert.equal(c.rows.length,keys.size)
    for(const r of c.rows){
      assert.ok(keys.delete(r.key))
      assert.deepEqual(r.roles,[roleOf(a,r.key),roleOf(b,r.key)])
      if(!c.matched)assert.deepEqual(r.signals,['',''])
    }
    if(!c.shared.length){
      assert.equal(c.summary,undefined)
      assert.equal(c.paper,undefined)
      assert.equal(c.matched,false)
    }
  }
})
test('search supports gym names, Latin terms, saved items, equipment and role filters',()=>{
  const has=(id,q)=>assert.ok(searchMoves(q).includes(byId[id]),JSON.stringify(q))
  has('dead-romanian',{query:'RDL'})
  has('pull-up',{query:'pullup'})
  has('squat-goblet',{query:'goblet squat'})
  has('bench-30',{query:'upper chest barbell'})
  has('legcurl-seat',{query:'semitendinosus'})
  has('calf-seat',{query:'soleus',role:'main',equipment:'Machine',muscle:'soleus'})
  has('push-narrow',{query:'push up triceps'})
  has('chin-up',{query:'chinup'})
  has('row-close',{query:'cable lat'})
  assert.deepEqual(searchMoves({saved:[]}),[])
  assert.deepEqual(searchMoves({query:'zz-toaster-zz'}),[])
  assert.deepEqual(searchMoves({muscle:'triceps',role:'brace',saved:['bench-flat','bench-fly']}),[byId['bench-fly']])
  assert.ok(!searchMoves({muscle:'biceps',role:'main'}).includes(byId['squat-body']))
})
test('plural, abbreviation and mixed gym queries stay specific',()=>{
  const ids=query=>searchMoves({query}).map(x=>x.id).sort()
  assert.deepEqual(ids('RDLs'),['dead-romanian'])
  assert.deepEqual(ids('BSS'),['split-lean','split-upright'])
  assert.deepEqual(ids('incline dumbbell bench press'),['bench-db-45'])
  assert.deepEqual(ids('decline bench press'),['bench-decline'])
  assert.deepEqual(ids('chest-supported rows'),['row-seal','row-seal-bottom','row-seal-top'])
  assert.deepEqual(ids('pullups'),['chin-up','pull-neutral','pull-up'])
  assert.deepEqual(ids('lateral raises'),['raise-bent','raise-side'])
  assert.deepEqual(ids('squats'),ids('squat'))
  assert.ok(ids('squats').includes('squat-back'))
  assert.ok(!ids('squats').some(id=>id.startsWith('legpress')))
  assert.deepEqual(ids('upper pecs'),ids('upper chest'))
  assert.ok(ids('upper chest').every(id=>roleOf(byId[id],'upperChest')))
  assert.ok(ids('cable lats').every(id=>byId[id].equipment==='Cable'&&roleOf(byId[id],'lats')))
})
test('phase-specific notes describe a studied pair even after swapping',()=>{
  for(const c of contrasts.filter(c=>c.phaseFindings)){
    const a=byId[c.a],b=byId[c.b]
    assert.deepEqual(a.phases.map(p=>p.label),b.phases.map(p=>p.label))
    assert.equal(c.phaseFindings.length,a.phases.length)
    assert.equal(comparison(a,b).paper.kind,'emg')
    assert.deepEqual(comparison(b,a).phaseFindings,c.phaseFindings)
  }
  const db=comparison(byId['bench-db'],byId['bench-db-45'])
  assert.match(db.phaseFindings[1],/disagrees with its abstract/)
  assert.match(db.paper.caveat,/Table 3/)
  assert.deepEqual(db.rows.find(row=>row.key==='upperChest').signals,['','Lowering ↑'])
  assert.equal(comparison(byId['bench-flat'],byId['bench-db-45']).phaseFindings,undefined)
})
test('study directory filters by measured muscle, studied outcome and both sides of a pair',()=>{
  assert.equal(searchPairs().length,contrasts.length)
  assert.equal(kinds.flatMap(kind=>searchPairs({kind})).length,contrasts.length)
  for(const region of pairRegions)assert.ok(searchPairs({region}).length)
  for(const {a,b,study} of searchPairs()){
    assert.equal(comparison(a,b).paper,study)
    assert.ok(searchPairs({kind:study.kind,region:b.region,query:study.author.split(' ')[0]}).some(p=>p.a===a&&p.b===b))
  }
  assert.deepEqual(searchPairs({query:'soleus'}).map(p=>p.study.key),['calf'])
  assert.ok(searchPairs({query:'flat vs. incline'}).some(p=>p.study.key==='dbAngles'))
  assert.ok(searchPairs({query:'RDL vs conventional'}).some(p=>p.study.key==='dead'))
  assert.ok(searchPairs({query:'triceps',kind:'growth'}).some(p=>p.study.key==='tri'))
  assert.deepEqual(searchPairs({query:'deadlift vs bench press'}),[])
})
test('exported notes credit the visible finding and any second shared study',()=>{
  const text=describe({a:byId['bench-30'],b:byId['bench-flat']})
  assert.match(text,/33049982/)
  assert.match(text,/25799093/)
  assert.match(describe({a:byId['bench-db']}),/26464884/)
  assert.match(describe({a:byId['jack'],b:byId['bench-db']}),/No direct comparison/)
})
test('links out of a muscle detail always lead to evidence about that muscle',()=>{
  for(const move of exercises)for(const key of muscleKeys(move)){
    for(const candidate of partnersFor(move.id,key)){
      const view=comparison(move,byId[candidate.id])
      assert.ok(view.matched)
      assert.equal(view.paper.key,candidate.study)
      assert.ok(view.rows.some(row=>row.key===key&&row.signals.some(Boolean)))
    }
  }
  assert.deepEqual(partnersFor('bench-30','cuff'),[])
  assert.ok(partnersFor('bench-30','upperChest').some(opt=>opt.id==='bench-60'))
})
test('every marked muscle has a distinct job explanation on each side of a pair',()=>{
  for(const [id,jobs] of Object.entries(variationJobs)){
    for(const [key,job] of Object.entries(jobs)){
      assert.ok(roleOf(byId[id],key),id+' '+key)
      assert.equal(jobFor(byId[id],key),job)
    }
  }
  for(const {a,b,signals} of contrasts)for(const key of Object.keys(signals)){
    if(roleOf(byId[a],key)&&roleOf(byId[b],key)){
      assert.notEqual(jobFor(byId[a],key),jobFor(byId[b],key),a+' vs '+b+' · '+key)
    }
  }
})
test('state fragments are allowlisted and round trip without local paths',()=>{
  const fallback=readRoute('#a=constructor&b=__proto__&tab=lol&muscle=toString&t=-3',bases)
  assert.equal(fallback.a.id,'bench-30')
  assert.equal(fallback.b,null)
  assert.equal(fallback.muscle,null)
  assert.equal(fallback.hold,false)
  const s={a:byId['bridge-single'],b:byId['bridge-close'],tab:'research',settings:{muscle:'@biceps_femoris_long'},ratio:.555}
  const hash=hashFor(s,true)
  assert.equal(readRoute(hash,bases).muscle,'@biceps_femoris_long')
  assert.deepEqual(readRoute(hash,bases),{a:s.a,b:s.b,tab:s.tab,muscle:s.settings.muscle,ratio:s.ratio,hold:true})
  assert.equal(readRoute('#a=jack&b=jack',bases).b,null)
})
test('all fallback illustrations are real WebP files',()=>{
  for(const [dir,ids] of [['muscles',Object.keys(muscles)],['stills',Object.keys(byId)]]){
    for(const id of ids){
      const b=readFileSync(new URL('../assets/'+dir+'/'+id+'.webp',import.meta.url))
      assert.ok(b.length>550,id)
      assert.equal(b.toString('ascii',8,12),'WEBP')
    }
  }
})
