import {roles,muscles,roleName} from '../data/muscles.js'
import {roleOf} from '../data/exercises.js'
import {highlightFor} from '../data/findings.js'
import {evidenceTypes} from '../data/evidence.js'
import {comparison} from '../data/contrast.js'
import {partName} from './notes.js'

export function saveBlob(blob,file) {
  const url=URL.createObjectURL(blob)
  const a=document.createElement('a')
  a.href=url
  a.download=file
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),10000)
}
export function describe(s) {
  const moves=[s.a,s.b].filter(Boolean)
  const c=s.b?comparison(s.a,s.b):null
  const study=c?c.paper:highlightFor(s.a)?.study
  const lines=moves.map(m=>[m.name,m.setup,...roles.filter(r=>m.roles[r].length).map(r=>
    roleName[r]+' · '+m.roles[r].map(k=>muscles[k].name).join(', '))].join('\n'))
  if(study)lines.push(evidenceTypes[study.kind][0]+' · '+study.author+' '+study.year+'\n'+(c?.summary||study.finding)+'\n'+study.url)
  else if(c)lines.push('No direct comparison in Rep. Compare muscle roles only.')
  if(c)for(const other of c.shared.filter(p=>p!==study))lines.push('Related study · '+other.author+' '+other.year+'\n'+other.url)
  lines.push('Rep · Educational muscle roles. No individual measurements.')
  return lines.join('\n\n')
}

export async function exportImage({s,bases,viewport,stills,data}){
  await document.fonts.ready
  const {a,b,settings}=s
  const moves=b?[a,b]:[a]
  const image=viewport.capture(1680)
  const width=1680,offset=66
  const canvas=document.createElement('canvas')
  canvas.width=width
  canvas.height=4400
  const g=canvas.getContext('2d')
  const ink='#1b2726',faint='#52605b',accent='#f34e25',teal='#056f61'
  const theme=getComputedStyle(document.documentElement)
  const color=k=>theme.getPropertyValue('--'+k).trim()
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const txt=(t,x,y,size,weight=550,tone=ink,limit=width-2*offset)=>{
    g.fillStyle=tone;g.font=weight+' '+size+'px Figtree,sans-serif'
    g.fillText(t,x,y,limit)
  }
  const wrap=(str,x,baseline,max,size,weight=500,tone=ink)=>{
    g.font=weight+' '+size+'px Figtree,sans-serif'
    let line='',y=baseline
    for(const w of str.split(' ')){
      const next=line?line+' '+w:w
      if(line&&g.measureText(next).width>max){
        txt(line,x,y,size,weight,tone,max);y+=size*1.24;line=w
      }else line=next
    }
    if(line)txt(line,x,y,size,weight,tone,max)
    return y+size*1.24
  }
  fill(0,0,width,canvas.height,'#fdfefb')
  g.save();g.transform(1,0,-.36,1,0,0)
  for(let i=0;i<3;i++)fill(87+17*i,43,11,43-10*i,accent)
  g.restore()
  txt('Rep',126,85,52,810)
  const what=settings.muscle&&!s.fallback?'Selected · '+partName(settings.muscle,bases):
    settings.angles?'Model angles':b?'Exercise comparison':'Muscle map'
  txt(what,250,81,31,600,faint,1060)
  if(image)txt(Math.round(s.ratio*100)+'% of rep',1410,81,29,570,faint,206)
  let column=width/moves.length
  moves.forEach((m,i)=>{
    const x=offset+column*i
    if(b)txt(i?'B':'A',x,166,36,760,i?teal:ink)
    txt(m.name,x+(b?54:0),166,b?45:55,725,ink,column-2*offset-(b?34:0))
  })
  let y=201
  const imH=image?Math.min(1450,image.height):700
  fill(0,y,width,imH,'#f1f3ed')
  if(image){
    const w=width*imH/image.height
    g.drawImage(image,(width-w)/2,y,w,imH)
  }else{
    for(const [i,m] of moves.entries()){
      const thumb=new Image()
      thumb.src=stills[m.id]
      await thumb.decode()
      const f=Math.min(column/thumb.width,imH/thumb.height)
      g.drawImage(thumb,column*i+(column-f*thumb.width)/2,y+(imH-f*thumb.height)/2,f*thumb.width,f*thumb.height)
    }
  }
  if(b)fill(column,y,2,imH,'#dae1da')
  y+=imH+58
  let bottom=y
  moves.forEach((m,i)=>{
    const x=offset+column*i
    let t=y
    for(const role of roles){
      const list=m.roles[role]
      if(!list.length)continue
      g.beginPath()
      g.arc(x+13,t-9,11,0,Math.PI*2)
      g.fillStyle=color(role);g.fill()
      txt(roleName[role],x+38,t,29,740,ink)
      t=wrap(list.map(k=>muscles[k].name).join(', '),x+222,t,column-310,28,510,ink)+19
    }
    bottom=Math.max(bottom,t)
  })
  y=bottom+6
  fill(offset,y,width-offset*2,2,'#dce2dc')
  y+=55
  const pair=b&&comparison(a,b)
  const study=b?pair.paper:highlightFor(a)?.study
  if(study){
    txt(evidenceTypes[study.kind][0]+'  /  '+study.author+' '+study.year+'  /  '+study.protocol,offset,y,27,665,teal)
    y=wrap(pair?.summary||study.finding,offset,y+52,width-offset*2,35,600,ink)
    txt(study.url,offset,y+14,25,510,teal)
    y+=61
    if(pair)for(const other of pair.shared.filter(p=>p!==study)){
      txt('Related study  /  '+other.author+' '+other.year+'  /  '+other.url,offset,y-4,25,520,teal)
      y+=43
    }
  }else{
    y=wrap(b?'No direct comparison in Rep. A role describes the modeled action, without ranking activation.':a.setup,offset,y,width-offset*2,33,560)
  }
  y=wrap('Roles describe a whole movement. They do not measure muscle activity, force or growth for an individual.',offset,y+10,width-offset*2,25,530,faint)+20
  y=wrap(data.attribution+' Motion, colors and equipment adapted in Rep.',offset,y,width-offset*2,21,450,faint)+30
  const card=document.createElement('canvas')
  card.width=width
  card.height=Math.ceil(y)
  card.getContext('2d').drawImage(canvas,0,0)
  const blob=await new Promise(resolve=>card.toBlob(resolve,'image/png'))
  if(!blob)throw Error('PNG encoder unavailable')
  saveBlob(blob,'rep-'+moves.map(m=>m.id).join('-vs-')+'.png')
}
