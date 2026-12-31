import {muscles} from './muscles.js'

export const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()

const aliases={
  rdl:'romanian deadlift',rdls:'romanian deadlift',bss:'bulgarian split squat',rfess:'bulgarian split squat',
  ohp:'shoulder press',db:'dumbbell',bb:'barbell',pecs:'pec',deltoids:'delt',deltoid:'delt',delts:'delt',
  triceps:'tricep',biceps:'bicep',traps:'trap',quads:'quad',glutes:'glute',calves:'calf',hams:'hamstring',
  hamstrings:'hamstring',forearms:'forearm',lats:'lat',pec:'pec',abdominals:'abs',quadriceps:'quad',shoulders:'shoulder',
  squats:'squat',dips:'dip',curls:'curl',lunges:'lunge',inclined:'incline',declined:'decline',
  presses:'press',lifts:'lift',raises:'raise',flyes:'fly',flies:'fly',deadlifts:'deadlift',rows:'row',
  extensions:'extension',dumbbells:'dumbbell',pullups:'pull up',pushups:'push up',chinups:'chin up',ups:'up',
  thrusts:'thrust',pulls:'pull',legs:'leg',arms:'arm',planks:'plank',bridges:'bridge',crunches:'crunch',
  pushdowns:'pushdown',pulldowns:'pulldown',bands:'band',shrugs:'shrug',inclines:'incline',
}
const tokens=str=>normalize(str)
  .replace(/\b(push|pull|chin|sit)ups?\b/g,'$1 up')
  .replace(/\bbenchpress\b/g,'bench press')
  .replace(/\b(?:body weight|bodyweight)\b/g,'bodyweight')
  .replace(/\b(pull|push) downs?\b/g,'$1down')
  .replace(/\boverhead press\b/g,'shoulder press')
  .replace(/\b(hand|arm|leg) (?:raised|elevated)\b/g,'$1 raised')
  .replace(/\b(?:degrees?|degree)\b/g,' ')
  .split(/\s+/).map(k=>Object.hasOwn(aliases,k)?aliases[k]:k).join(' ').trim().split(/\s+/).filter(Boolean)
const phrase=str=>tokens(str).join(' ')
const contains=(field,words)=>words.every(q=>field.some(w=>w===q||(!/^([0-9]+|up)$/.test(q)&&w.startsWith(q))))
const normalizedGroups=new Map()
const searchable={}
for(const [key,m] of Object.entries(muscles)){
  searchable[key]=tokens([m.name,m.term,m.region,m.aliases,...m.bases].join(' '))
  for(const value of [m.name,m.term,...m.bases])normalizedGroups.set(phrase(value),[key])
}
for(const [label,members] of Object.entries({
  pec:'upperChest chest',chest:'upperChest chest','upper pec':'upperChest','lower chest':'chest','mid chest':'chest',
  'lower pec':'chest','pectoralis major':'upperChest chest',delt:'frontDelt sideDelt rearDelt',
  'lateral delt':'sideDelt','middle delt':'sideDelt','anterior delt':'frontDelt','posterior delt':'rearDelt',
  trapezius:'upperTrap midTrap lowTrap',trap:'upperTrap midTrap lowTrap',tricep:'triceps',bicep:'biceps',
  forearm:'brachioradialis grip wrists',grip:'grip',lat:'lats',lats:'lats',
  glute:'glutes gluteSide',glutes:'glutes gluteSide','glute med':'gluteSide','glute minimus':'gluteSide',
  'gluteus medius':'gluteSide','gluteus minimus':'gluteSide','lower back':'erectors ql',
  quad:'quads rectus',hamstring:'hams shortHam','biceps femoris':'hams shortHam',adductors:'magnus adductors',
  calf:'soleus gastro',abs:'abs',abdominal:'abs',tfl:'tfl',ql:'ql',calves:'gastro soleus',
  'hip flexors':'hipFlexors',iliopsoas:'hipFlexors',
}))normalizedGroups.set(phrase(label),members.split(' '))

export function targetGroups(query){
  return normalizedGroups.get(phrase(query))||[]
}
export function matchesMuscle(key,query) {
  const targets=targetGroups(query)
  return targets.length?targets.includes(key):contains(searchable[key],tokens(query))
}

// A lift named in full takes precedence over incidental muscle aliases.
// In a mixed query, all non-exercise words must describe one coherent group.
export function makeSearch(exercises,roleOf,muscleKeys) {
  const tools=new Set(exercises.map(m=>phrase(m.equipment)))
  const docs=exercises.map(m=>{
    const name=phrase(m.name)
    const groupName=m.id==='bench-fly'?'':m.title
    const tool=m.equipment==='Pull-up bar'?'bar':m.equipment
    const direct=tokens([m.name,groupName,m.id,m.label,m.tags,tool].join(' '))
    const keys=muscleKeys(m)
    return {m,name,direct,keys,region:phrase(m.region)}
  })
  return function searchMoves({query='',muscle,role,equipment,region,saved}={}) {
    const words=tokens(query),full=words.join(' ')
    const tool=words.find(w=>tools.has(w))
    const specific=tool?words.filter(w=>w!==tool).join(' '):full
    const targets=targetGroups(specific)
    const seen=[]
    for(const {m,name,direct,keys,region:area} of docs){
      if(equipment && equipment!==m.equipment || region && m.region!==region || saved && !saved.includes(m.id))continue
      if(muscle && (!roleOf(m,muscle) || role && roleOf(m,muscle)!==role))continue
      if(!full){seen.push([m,0]);continue}
      let score=0
      if(targets.length){
        if(tool&&phrase(m.equipment)!==tool)continue
        for(const k of targets)score=Math.max(score,({main:6,assist:4,brace:2})[roleOf(m,k)]||0)
      }else if(phrase(m.equipment)===full)score=11
      else if(contains(direct,words)){
        score=name===full?16:name.startsWith(full)?14:name.includes(full)?12:10
      }else if(area===full)score=8
      else {
        const rest=words.filter(w=>!contains(direct,[w]))
        const groups=normalizedGroups.get(rest.join(' '))
        if(keys.some(key=>groups?groups.includes(key):contains(searchable[key],rest)))score=1
      }
      if(score)seen.push([m,score])
    }
    const directMatch=seen.some(([,n])=>n>=8)
    return seen.filter(([,n])=>!directMatch||n>=8).sort((a,b)=>b[1]-a[1]).map(([m])=>m)
  }
}
