import {contrasts} from './contrast.js'
import {byId,searchMoves,normalize} from './exercises.js'
import {evidenceTypes,papers} from './evidence.js'
import {targetGroups} from './search.js'

// One featured pair per movement before showing other variations.
const featured=['bench-30','chin-up','squat-half','tri-overhead','row-seal-top','calf-stand','bench-db','push-narrow','dead-conventional']
const shown=new Set(),ranked=new Set()
const pairs=contrasts.map((entry,index)=>{
  const study=papers.find(p=>p.key===entry.study)
  const a=byId[entry.a],b=byId[entry.b]
  const names=[a,b].map(m=>m.name.split(' · '))
  const common=names[0][0]===names[1][0]&&names[0][1]&&names[1][1]
  const title=common?names[0][0]:study.title
  const labels=common?names.map(n=>n[1]):[a.name,b.name]
  const terms=normalize([title,...labels,study.title,study.author,study.year,study.kind,evidenceTypes[study.kind][0]].join(' ')).split(' ')
  const focus=[...new Set([...study.focus,...Object.keys(entry.signals)])]
  const first=!shown.has(a.family)
  shown.add(a.family)
  const rank=featured.indexOf(a.id)
  const order=rank>=0&&!ranked.has(rank)?rank:first?100+index:200+index
  ranked.add(rank)
  return {a,b,title,labels,order,study,terms,focus}
})
export const kinds=Object.keys(evidenceTypes).filter(k=>pairs.some(p=>p.study.kind===k))
export const pairRegions=[...new Set(pairs.flatMap(p=>[p.a.region,p.b.region]))]
export function searchPairs({query='',region,kind,current}={}){
  const fragments=query.trim().split(/\s+(?:vs\.?|versus|v\.?)\s+/i)
  const sides=fragments.length===2?fragments.map(part=>new Set(searchMoves({query:part}))):null
  const hits=new Set(searchMoves({query}))
  const targets=targetGroups(query)
  const words=normalize(query).split(' ').filter(Boolean)
  const list=pairs.filter(p=>{
    if(kind&&p.study.kind!==kind)return false
    if(region&&p.a.region!==region&&p.b.region!==region)return false
    if(sides)return (sides[0].has(p.a)&&sides[1].has(p.b))||(sides[0].has(p.b)&&sides[1].has(p.a))
    if(!words.length)return true
    if((!targets.length||targets.includes('grip'))&&words.every(q=>p.terms.some(t=>t.startsWith(q))))return true
    if(targets.length)return p.focus.some(k=>targets.includes(k))
    return hits.has(p.a)||hits.has(p.b)
  })
  const near=p=>current&&(p.a===current||p.b===current)
  const preferred=!words.length&&list.find(near)
  const score=p=>p.order-(preferred===p?500:0)
  return list.sort((a,b)=>score(a)-score(b))
}
