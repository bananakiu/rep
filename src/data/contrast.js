import {studiesFor} from './evidence.js'
import {muscles} from './muscles.js'
import {muscleKeys, roleOf} from './exercises.js'

// An observation needs a direct, named comparison. Never subtract two
// unrelated EMG numbers or manufacture a result from a role change.
const contrasts=[]
function contrast(a,b,study,summary,signals) {
  contrasts.push({a,b,study,summary,signals})
}
for(const id of ['bench-flat','bench-15','bench-45','bench-60']){
  contrast('bench-30',id,'bench',
    id==='bench-flat'?'In one study the upper pec signal peaked at 30° and flat favored the middle and lower pecs. A second study found the upper pec difference only during part of the lift.':
    id==='bench-60'?'The upper chest signal peaked at 30°. At 60° it was the front delts that reached their highest reading.':
    'Of five angles, the largest average upper chest reading occurred at 30°. The measured triceps head had similar activity throughout.',
    {upperChest:['Peak signal',''],triceps:['Similar','Similar'],...(id==='bench-flat'?{chest:['','Higher signal']}:id==='bench-60'?{frontDelt:['','Peak signal']}:{})})
}
for(const id of ['bench-30','bench-45'])contrast('bench-decline',id,'benchTiming',
  'The incline gave a higher upper pec signal during the second quarter of the lift. The whole lifting phase showed no clear difference in that region.'+(id==='bench-45'?' Lower pec signals were higher on the decline.':''),
  {upperChest:['','2nd quarter ↑'],...(id==='bench-45'?{chest:['Lower pec ↑','']}: {})})
contrast('bench-flat','bench-45','benchTiming','Flat pressing gave a higher lower pec signal across the lift. At 45° the upper pec signal was higher during the second quarter, with no clear difference across the whole lift.',
  {upperChest:['','2nd quarter ↑'],chest:['Lower pec ↑','']})
contrast('bench-db','bench-db-45','dbAngles','The upper chest signal was higher on the incline while lowering. The paper conflicts on lifting. Front delts and upper traps showed higher signals on the incline both ways.',
  {upperChest:['','Lowering ↑'],frontDelt:['','Both phases ↑'],upperTrap:['','Both phases ↑']})
contrast('bench-flat','bench-60','bench','The flat bench favored the middle and lower pecs, while the 60° setting gave the highest front-delt signal. The measured triceps head changed little.',{chest:['Higher signal',''],frontDelt:['','Peak signal'],triceps:['Similar','Similar']})
for(const id of ['bench-flat','bench-close'])contrast(id,'bench-wide','benchGrip','The wide grip gave a lower triceps signal than the closer grip. The chest was still involved in both.',{triceps:['Higher signal','']})
for(const id of ['bench-flat','bench-db'])contrast('bench-fly',id,'fly','The fly keeps the elbow angle fairly constant. The small study found a shorter relative active time for the pec and front delt in the fly.',{})
contrast('push-narrow','push-wide','push','The narrow grip gave higher signals in both the pecs and triceps. The researchers recorded one rep at each width.',{chest:['Higher signal',''],triceps:['Higher signal','']})
contrast('push-knees','push-standard','pushLoad','Supporting the knees reduced the force measured under the hands compared with a full push-up. The platform could not separate the contributions of the pecs and triceps.',{})
contrast('push-incline','push-decline','pushLoad','With hands raised, the arms supported less force. With feet raised, they supported more. The study measured force under the hands, so it cannot rank individual muscles.',{})
for(const id of ['push-decline','push-incline'])contrast('push-standard',id,'pushLoad',
  (id==='push-decline'?'Raising the feet increased':'Raising the hands reduced')+' the force under the hands compared with a floor push-up. This cannot tell you which part of the chest worked harder.',{})
contrast('chin-up','pull-up','chin','Chin-ups showed higher biceps and pec signals. Pull-ups showed a higher lower-trap signal. Both recruited the lats.',{biceps:['Higher signal',''],chest:['Higher signal',''],lowTrap:['','Higher signal']})
contrast('pull-up','pull-neutral','pullGrip','Most whole-rep readings were similar. The middle-trap signal was higher with the overhand grip.',{midTrap:['Higher signal','']})
for(const id of ['pulldown-over','pulldown-wide'])contrast(id,'pulldown-under','pull','The overhand condition gave a higher lat signal across the tested grip widths. Biceps and middle-trap readings did not show the same effect.',{lats:['Higher signal','']})
for(const id of ['row-seal','row-seal-bottom'])contrast('row-seal-top',id,'benchPull',
  'Top-half rows had a higher average lat signal but a lower peak middle trap signal. Biceps and rear delt signals showed no clear difference.',
  {lats:['Higher mean',''],midTrap:['','Higher peak'],biceps:['Similar','Similar'],rearDelt:['Similar','Similar']})
contrast('pulldown-over','pulldown-wide','pull','The clearest lat difference in this study came from turning the palms. It did not establish a lat advantage for a wider overhand grip.',{})
contrast('row-inverted','row-bar','row','In seven men, inverted rows showed the highest lat activity and lower lumbar extensor activity. The bent-over row placed a larger estimated load on the spine.',
  {lats:['Peak of 3',''],erectors:['Lower signal','']})
contrast('row-close','row-wide','rowGrip','The narrow row favored the lats. Widening the handle and moving the elbows outward shifted the emphasis toward the traps and side delts.',{lats:['Higher signal',''],upperTrap:['','Higher signal'],midTrap:['','Higher signal'],lowTrap:['','Higher signal'],sideDelt:['','Higher signal']})
contrast('press-db','press-seated','press','Standing dumbbell presses showed higher side and rear deltoid signals. The men in the study lifted a lower maximum weight standing.',{sideDelt:['Higher signal',''],rearDelt:['Higher signal','']})
contrast('press-seat-bar','press-bar','press','For a barbell press, the rear delts gave a higher signal standing. The side-delt difference between these two setups was less clear.',{rearDelt:['','Higher signal']})
contrast('press-seated','press-seat-bar','press','While seated, the front delts showed a higher signal with dumbbells. The barbell condition gave a higher biceps signal.',{frontDelt:['Higher signal','']})
contrast('press-db','press-bar','press','The front delts gave a higher signal with standing dumbbells. The triceps gave a higher signal with the standing barbell.',{frontDelt:['Higher signal',''],triceps:['','Higher signal']})
contrast('raise-side','raise-front','raise','The lateral raise favored the side delts. Lifting the weights forward favored the front delts and pecs.',{sideDelt:['Higher signal',''],frontDelt:['','Higher signal']})
contrast('raise-side','raise-bent','raise','The neutral straight-arm variation showed a higher side-delt signal than the bent-elbow raise.',{sideDelt:['Higher signal','']})
for(const id of ['curl-hammer','curl-reverse'])contrast('curl-palms',id,'curl','During the curl up, the palm-up grip gave higher biceps and brachioradialis readings. The other grip showed a higher front-delt reading.',{biceps:['Higher on lift',''],brachioradialis:['Higher on lift',''],frontDelt:['','Higher on lift']})
contrast('tri-overhead','tri-pushdown','tri','Both extend the elbow. In a 12-week study, the overhead position led to greater triceps growth, especially in the long head.',{triceps:['More growth','']})
contrast('squat-body','squat-back','trunkLoad','Adding a load raised the signal from the lower part of the back extensors. Lower abdominal readings showed no clear difference in the study.',{erectors:['','Lower site ↑'],abs:['Similar','Similar']})
contrast('squat-front','squat-back','squatLoad','Moving the bar in front changed the demands on the knee. The researchers did not find a clear difference in overall muscle activity between bar positions.',{})
contrast('squat-half','squat-full','squat','The deeper back squat produced more growth in the glute max and adductor group. The knee extensors grew at both depths.',{glutes:['','More growth']})
contrast('squat-back','thrust-bar','thrust','In this training study, hip thrusts gave higher initial glute signals, yet glute growth was similar. The squat group gained more thigh muscle.',{glutes:['Similar growth','Similar growth']})
contrast('dead-conventional','dead-romanian','dead','Under the same load, conventional deadlifts showed higher rectus femoris and glute max signals than Romanian deadlifts.',{rectus:['Higher signal',''],glutes:['Higher signal','']})
contrast('dead-sumo','dead-conventional','sumo','The sumo stance gave higher signals in two quad muscles and the shin. The conventional stance favored the inside head of the gastrocnemius.',{quads:['Higher in 2',''],tibialis:['Higher signal',''],gastro:['','Medial head ↑']})
contrast('lunge-static','lunge-forward','lungeLean','Stepping forward raised the glute max signal compared with a fixed stance in a loaded test. Rectus femoris and biceps femoris signals did not clearly differ.',{glutes:['','Higher signal'],rectus:['Similar','Similar']})
contrast('lunge-lean','lunge-forward','lunge','Leaning forward increased the hip demand and the glute max and biceps femoris signals in the lead leg.',{glutes:['Higher signal','']})
contrast('bridge-close','bridge-single','bridge','Moving the heel closer reduced the hamstring signal while keeping both glute recordings high.',{hams:['Lower signal','']})
contrast('calf-stand','calf-seat','calf','The gastrocnemius grew more with straight knees. The soleus grew similarly in both setups, even though the seated version is often called a soleus exercise.',{gastro:['More growth',''],soleus:['Similar growth','Similar growth']})
contrast('legcurl-seat','legcurl-prone','legCurl','Sitting lengthens the hamstrings that cross the hip. Those three muscles grew more in seated curls. The short head grew similarly in both.',{hams:['More growth',''],shortHam:['Similar growth','Similar growth']})
contrast('legext-recline','legext-seat','legExt','The rectus femoris grew more in the reclined seat. Growth of vastus lateralis, the outer quad muscle, was similar.',{rectus:['More growth','']})

contrast('dip-bar','dip-bench','dips','The bench allowed the shoulders to move farther behind the torso. Peak triceps readings averaged higher on bars.',{triceps:['Higher peak','']})
contrast('dip-ring','dip-bench','dips','The ring dip gave a higher average peak triceps reading than the bench dip. The bench dip used more shoulder extension.',{triceps:['Higher peak','']})
contrast('dip-bar','dip-ring','dips','Mean peak triceps signals were close on bars and rings. The support changes, but this result gives little reason to rank their triceps demands.',{triceps:['Close peaks','Close peaks']})
contrast('fly-neutral','fly-prone','reverse','On the reverse fly machine, the neutral grip produced higher signals in the rear delts and one rotator cuff muscle, the infraspinatus.',{rearDelt:['Higher signal',''],cuff:['Infraspinatus ↑','']})
contrast('db-curl-incline','db-curl-preacher','inclineCurl','The incline curl favored biceps growth. Preacher curls favored brachialis and brachioradialis growth. Total elbow flexor growth was similar.',{biceps:['More growth',''],brachialis:['','More growth'],brachioradialis:['','More growth']})
contrast('db-curl-stand','db-curl-preacher','curlShoulder','The biceps long head showed high readings later in a standing curl and earlier in a preacher curl.',{biceps:['Later in lift','Earlier in lift']})
contrast('shrug-standard','shrug-wide','shrug','Moving the arms 30° out to the sides raised both upper and lower trapezius signals.',{upperTrap:['','Higher signal'],lowTrap:['','Higher signal']})
contrast('split-lean','split-upright','split','A forward lean produced higher readings in the glute max, biceps femoris and rectus femoris across the supports tested.',{glutes:['Higher signal',''],hams:['Biceps fem. ↑',''],rectus:['Higher signal','']})
for(const other of ['abduct-machine','abduct-clam'])contrast('abduct-side',other,'hipAbd','The gluteus medius signal was similar in both. The straight side-lying lift gave a higher signal in the tensor fasciae latae, at the outer hip.',{gluteSide:['Similar','Similar'],tfl:['Higher signal','']})
contrast('legraise-both','legraise-single','legFlex','The abdominal wall was more active when both legs lifted in this small study. Hip flexors drove both leg movements.',{abs:['More activity','']})
contrast('extension-chair','dead-romanian','backExtension','The chair gave stronger biceps femoris signals. Both lifts challenged the glutes, with similar back-extensor readings.',{hams:['Biceps fem. ↑',''],erectors:['Similar','Similar']})
for(const id of ['extension-chair','dead-romanian'])contrast(id,'extension-machine','backExtension','The hip hinge gave higher glute max and biceps femoris signals than the seated back machine. Back-extensor signals were similar.',{hams:['Biceps fem. ↑',''],glutes:['Higher signal',''],erectors:['Similar','Similar']})
contrast('squat-goblet','squat-landmine','goblet','Two of the quad muscles gave higher signals in goblet squats. The pivoting landmine also changed the direction of the ground forces.',{quads:['Two vasti ↑','']})

contrast('bridge-single','bridge-floor','bridgeBoth','The stable single-leg bridge had the largest average glute max signal across the six tasks. This finding describes one test.',{glutes:['Peak signal','']})
for(const id of ['legpress-wide','legpress-out'])contrast('legpress-normal',id,'legPress',
  (id==='legpress-wide'?'Widening the stance to about 1.5 times hip width':'Turning the feet out')+' produced no clear change in the measured quad signals. The researchers tested stance and speed, keeping foot height fixed.',{quads:['Similar','Similar'],rectus:['Similar','Similar']})
contrast('plank-side','plank','core','The side plank gave higher lumbar muscle readings. The study generally found higher rectus abdominis signals in front-facing holds than in side positions.',{erectors:['Higher signal','']})
contrast('plank-side','crunch','core','The side plank produced higher external oblique and lower back muscle signals. The crunch favored the rectus abdominis.',{obliques:['External ↑',''],abs:['','Higher signal']})
contrast('legraise-hang','legraise-knee','hangKnee','With bent knees the feet stay closer to the hip, shortening the lever. A motion study also found that knee position changes how much the pelvis rolls. It did not rank muscle activity.',{})

// These papers describe phases, not sampled signals for the 3D pose. Only
// show a phase note for a hand-authored pair with the matching tempo order.
const phaseFindings={
  dbAngles:[
    'On the way down, the upper chest signal was higher on the incline.',
    'The paper disagrees with its abstract about the upper chest on the way up. No ranking shown.',
  ],
  curl:[
    'On the way up, the palm-up grip gave a higher biceps signal.',
    'The grip difference reported here applies to lifting. Rep has no matching claim for lowering.',
  ],
}
for(const c of contrasts)if(phaseFindings[c.study])c.phaseFindings=phaseFindings[c.study]

export function comparison(a,b) {
  const reverse=c=>c.a===b.id && c.b===a.id
  const match=contrasts.find(c=>(c.a===a.id&&c.b===b.id)||reverse(c))
  const shared=studiesFor(a.id,b.id)
  const paper=match?shared.find(p=>p.key===match.study):shared[0]
  const keys=[...new Set([...muscleKeys(a),...muscleKeys(b)])]
  const rows=keys.map(key=>{
    const highlights=match?.signals[key]||['','']
    const roles=[roleOf(a,key),roleOf(b,key)]
    const signals=match&&reverse(match)?highlights.slice().reverse():highlights
    return {key,name:muscles[key].name,roles,signals,changed:roles[0]!==roles[1]||signals[0]!==signals[1]}
  })
  rows.sort((a,b)=>Number(b.signals.some(Boolean))-Number(a.signals.some(Boolean))||Number(b.changed)-Number(a.changed))
  return {paper,rows,phaseFindings:match?.phaseFindings,summary:match?.summary||paper?.finding,matched:!!match,shared}
}
export function partnersFor(id,group) {
  // The directory includes some general comparisons. For a specific muscle,
  // offer only pairs with an actual table note for that group.
  return contrasts.filter(c=>(c.a===id||c.b===id)&&c.signals[group]?.some(Boolean))
    .map(c=>({id:c.a===id?c.b:c.a,study:c.study}))
}
export {contrasts}

