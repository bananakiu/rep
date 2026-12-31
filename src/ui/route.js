import {byId} from '../data/exercises.js'
import {muscles} from '../data/muscles.js'

const valid=(obj,key)=>key&&Object.hasOwn(obj,key)
export function readRoute(hash,bases) {
  const p=new URLSearchParams(hash.replace(/^#/,''))
  const get=name=>valid(byId,p.get(name))?byId[p.get(name)]:null
  const a=get('a')||byId['bench-30'],b=get('b'),key=p.get('muscle')
  const named=valid(muscles,key)
  const individual=key?.startsWith('@')&&bases.has(key.slice(1))
  const t=Number(p.get('t')),hold=p.has('t')&&Number.isFinite(t)&&t>=0&&t<=1000
  return {a,b:b!==a?b:null,muscle:named||individual?key:null,
    tab:['motion','muscles','research'].includes(p.get('tab'))?p.get('tab'):'muscles',
    ratio:hold?t/1000:.28,hold}
}
export function hashFor(s,withTime=false) {
  const p=new URLSearchParams()
  p.set('a',s.a.id)
  if(s.b)p.set('b',s.b.id)
  if(s.settings.muscle)p.set('muscle',s.settings.muscle)
  if(s.tab!=='muscles')p.set('tab',s.tab)
  if(withTime)p.set('t',String(Math.round(s.ratio*1000)))
  return '#'+p.toString()
}
