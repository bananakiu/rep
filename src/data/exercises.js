import {makeSearch} from './search.js'
export {normalize,matchesMuscle} from './search.js'
import { muscles, roles } from './muscles.js'
import { companion } from './evidence.js'
import { registerMovements } from './additional.js'

// One row is one movement the viewer can actually play. Words on the right
// are map keys, not measurements. See docs/ADDING-AN-EXERCISE.md.
const split = s => s ? s.trim().split(/\s+/) : []
const map = (main, assist, brace) => ({main:split(main), assist:split(assist), brace:split(brace)})
const v = (id,label,setup,changes = {}) => ({id,label,setup,...changes})
const cue = (first,how,second,then) => [{label:first,note:how},{label:second,note:then}]
export const families = []
export const exercises = []
export const byId = {}
function family(key,title,region,equipment,angle,roleMap,phases,options,variations) {
  const group = {key,title,region,variations:[]}
  families.push(group)
  for (const row of variations) {
    const exercise = {
      family:key,title,region,equipment,angle,roles:roleMap,phases,
      seconds:3.8, yaw:42, elevation:11, tags:'', ...options, ...row,
    }
    exercise.name = exercise.full || title + ' · ' + exercise.label
    exercise.plain = exercise.name.replace(' · ', ' ')
    group.variations.push(exercise)
    exercises.push(exercise)
    byId[exercise.id] = exercise
  }
}

// Horizontal pressing
const pressFlat = map('chest upperChest triceps','frontDelt','cuff midTrap grip')
const pressHigh = map('upperChest frontDelt triceps','chest','cuff midTrap grip')
family('bench','Bench press','Chest','Barbell','elbow',pressFlat,
  cue('Lower','The pecs and triceps brake the descent as the upper arms open and elbows bend.',
    'Press','The pecs draw the upper arms inward while the triceps straighten the elbows.'),
  {yaw:48,elevation:23,seconds:3.9,tags:'chest horizontal press chest press bar benchpress'},
  [
    v('bench-flat','Flat','The back pad is level. The upper arms come across the chest as the bar travels up.',{tilt:0,pair:'bench-30'}),
    v('bench-15','15° incline','A small incline adds an uphill arm path while keeping the press close to horizontal.',{tilt:15,pair:'bench-30'}),
    v('bench-30','30° incline','The upper arm moves up as well as inward. The collarbone fibers of the pec help with both actions.',{tilt:30,pair:'bench-flat',roles:map('upperChest chest triceps','frontDelt','cuff midTrap grip')}),
    v('bench-45','45° incline','More of the press now comes from lifting the upper arms in front of the torso.',{tilt:45,pair:'bench-30',roles:pressHigh}),
    v('bench-60','60° incline','The press is closer to overhead. The front delts lift the upper arms while the pecs still help.',{tilt:60,pair:'bench-30',roles:map('frontDelt triceps','upperChest chest serratus','cuff grip')}),
    v('bench-decline','15° decline','The head sits below the hips. The upper arms move across the torso with less forward lift than in an incline press.',{tilt:-15,short:'−15°',pair:'bench-45',tags:'decline negative benchpress',roles:map('chest triceps','upperChest frontDelt','cuff midTrap grip')}),
    v('bench-close','Close grip','The elbows travel closer to the ribs. The triceps extend the elbows through a longer path.',{tilt:0,grip:.195,tags:'narrow grip triceps benchpress',pair:'bench-wide',roles:map('triceps chest','upperChest frontDelt','cuff midTrap grip')}),
    v('bench-wide','Wide grip','The hands sit farther apart. At the bottom, the upper arms are spread and the elbows bend less.',{tilt:0,grip:.399,pair:'bench-close',roles:map('chest upperChest','frontDelt triceps','cuff midTrap grip')}),
    v('bench-db','Dumbbells · Flat','Two independent weights let the hands converge at the top. Each shoulder controls its own path.',{
      full:'Dumbbell press · Flat',short:'DB flat',equipment:'Dumbbells',tilt:0,pair:'bench-db-45',tags:'flat benchpress chest press',roles:map('chest upperChest triceps','frontDelt','cuff midTrap upperTrap grip')}),
    v('bench-db-45','Dumbbells · 45°','An incline brings the arms farther forward relative to the chest. The front delts help lift and lower each weight.',{
      full:'Dumbbell press · 45° incline',short:'DB 45°',equipment:'Dumbbells',tilt:45,pair:'bench-db',roles:map('upperChest frontDelt triceps','chest','cuff midTrap upperTrap grip'),tags:'incline benchpress chest press'}),
    v('bench-fly','Dumbbell fly','The elbows keep a small bend. Most of the action happens at the shoulder as the arms open and close.',{full:'Dumbbell fly · Flat',equipment:'Dumbbells',tilt:0,pair:'bench-db',tags:'chest flyes pec flies fly',
      roles:map('chest upperChest','frontDelt','triceps biceps cuff grip'),
      phases:cue('Open','The pecs lengthen under load as the arms spread.','Close','The pecs sweep the upper arms together. The elbow bend changes very little.')}),
  ])

const pushMap = map('chest triceps','upperChest frontDelt serratus','abs obliques glutes cuff')
family('push','Push-up','Chest','Bodyweight','elbow',pushMap,
  cue('Lower','The elbows bend while the pecs and triceps control how quickly the torso approaches the hands.',
    'Press','The triceps extend the elbows. The pecs push the torso away and the serratus guides the shoulder blades.'),
  {yaw:60,elevation:21,tags:'press up pushup horizontal press calisthenics'},
  [
    v('push-standard','Standard','The hands support the upper body while the abs and glutes keep the trunk aligned.',{clip:'push_up',pair:'push-narrow'}),
    v('push-narrow','Narrow','The hands are closer together and the elbows track nearer the body. The chest still contributes.',{spread:.126,pair:'push-wide',tags:'close grip diamond pushup'}),
    v('push-wide','Wide','The hands sit farther apart, allowing the upper arms to spread wider at the bottom.',{spread:.389,pair:'push-narrow'}),
    v('push-knees','Kneeling','Supporting the knees shortens the lever from the contact point to the shoulders.',{pair:'push-standard',roles:map('chest triceps','upperChest frontDelt serratus','abs cuff')}),
    v('push-incline','Hands raised','A box under the hands tilts the body upward and shifts part of the support toward the feet.',{pair:'push-decline',tags:'incline elevated pushup'}),
    v('push-decline','Feet raised','A box under the feet places more of the load over the hands.',{pair:'push-incline',tags:'decline elevated pushup'}),
    v('push-plus','Plus','At the top the elbows stay straight and the shoulder blades glide farther around the rib cage.',{
      roles:map('serratus chest triceps','upperChest frontDelt','abs obliques glutes cuff'),pair:'push-standard',seconds:4.4,
      extra:{label:'Reach',note:'With the elbows extended, the serratus protracts the shoulder blades to move the ribs farther from the floor.'}}),
  ])
family('inverted','Inverted press','Shoulders','Bodyweight','elbow',
  map('frontDelt sideDelt triceps','serratus upperTrap lowTrap upperChest','cuff abs wrists'),
  cue('Lower','The elbows bend as the shoulders and arms control the descent toward the hands.',
    'Press','Shoulders and triceps drive the body away from the floor. The shoulder blades turn upward.'),
  {yaw:57,elevation:14,tags:'shoulder press overhead pushup push-up calisthenics'},
  [
    v('pike','Pike','Raising the hips moves the press toward an overhead pattern while the feet still support part of the body.',{clip:'pike_push_up',full:'Pike push-up'}),
    v('handstand','Handstand','With no foot support, the shoulders support the body overhead. The trunk also controls the balance of the legs.',{clip:'handstand_push_up',full:'Handstand push-up',yaw:30,roles:map('frontDelt sideDelt triceps','serratus upperTrap lowTrap','cuff abs glutes wrists')}),
  ])

// Pulling
const verticalPull = map('lats biceps brachialis','teres lowTrap midTrap brachioradialis chest','grip cuff abs')
family('pull','Pull-up','Back','Pull-up bar','elbow',verticalPull,
  cue('Pull','The upper arms come down toward the ribs as the elbow flexors bring the body closer to the bar.',
    'Lower','The lats and elbow flexors lengthen under tension to control the return to a hang.'),
  {seconds:4.5,yaw:153,elevation:7,tags:'vertical pull hanging calisthenics pullup'},
  [
    v('pull-up','Overhand','Palms face away from the body. The elbows move down and out as the torso rises.',{pair:'chin-up',tags:'pronated pullup'}),
    v('chin-up','Underhand','Palms face the body. The elbow flexors help lift the torso while the upper arms pull down.',{full:'Chin-up · Underhand',clip:'chin_up',pair:'pull-up',tags:'supinated chinup'}),
    v('pull-neutral','Neutral','Parallel handles let the palms face each other. The lats and elbow flexors still share the pull.',{pair:'pull-up',tags:'hammer neutral grip chinup pullup'}),
  ])
family('pulldown','Lat pulldown','Back','Cable','elbow',verticalPull,
  cue('Pull','The lats lower the upper arms and the elbow flexors pull the bar toward the upper chest.',
    'Return','The same muscles control the rising bar as the arms reach overhead.'),
  {yaw:144,tags:'lat pull down vertical pull machine'},
  [
    v('pulldown-over','Overhand','The hands turn away at about shoulder width. The bar moves in front of the face.',{pair:'pulldown-under',tags:'pronated lat pull down'}),
    v('pulldown-under','Underhand','The hands turn toward the face. The elbows pass near the ribs as the bar descends.',{pair:'pulldown-over',tags:'supinated reverse lat pull down'}),
    v('pulldown-wide','Wide overhand','The wide bar path puts the elbows farther out. The lats still draw the upper arms down.',{pair:'pulldown-over'}),
  ])
const rowMap = map('lats midTrap rhomboids','rearDelt biceps brachialis teres lowTrap','grip erectors cuff abs')
const supportedRow={
  equipment:'Barbell',yaw:126,elevation:27,seconds:4.2,
  tags:'prone barbell bench pull seal rows chest supported horizontal pull',
  roles:map('lats midTrap rhomboids','rearDelt biceps brachialis teres lowTrap','grip cuff abs'),
  phases:cue('Row','The bench supports the torso as the lats pull the upper arms back and the shoulder blades draw together.',
    'Lower','The elbow flexors and back muscles control the bar as it moves away from the bench.'),
}
family('row','Row','Back','Cable','elbow',rowMap,
  cue('Row','The shoulder blades draw together, the upper arms pull back and the elbows bend.',
    'Reach','The back muscles control the forward glide of the shoulder blades as the elbows open.'),
  {yaw:124,elevation:18,tags:'rowing horizontal pull'},
  [
    v('row-close','Narrow cable','A close handle keeps the elbows near the torso. The upper arms travel back toward the hips.',{pair:'row-wide',tags:'seated cable row v bar neutral close grip'}),
    v('row-wide','Wide cable','A wider handle sends the elbows outward. The shoulder blades draw together as the arms open.',{pair:'row-close',tags:'seated cable row elbows out',
      roles:map('midTrap rhomboids rearDelt','lats upperTrap lowTrap sideDelt biceps brachialis','grip erectors cuff abs')}),
    v('row-bar','Bent over','The hip hinge stays nearly fixed while the bar moves. The back extensors hold the torso against gravity.',{equipment:'Barbell',full:'Bent-over row',pair:'row-inverted',roles:map('lats midTrap rhomboids','rearDelt biceps brachialis teres lowTrap','glutes hams grip erectors cuff abs')}),
    v('row-seal','Seal · Full','The chest rests on the pad. The bar travels from below the shoulders to the underside of the bench.',{
      ...supportedRow,full:'Seal row · Full range',range:[0,1],pair:'row-seal-top'}),
    v('row-seal-top','Seal · Top half','The bar stays close to the bench. The upper arms finish behind the torso and the elbows stay bent throughout.',{
      ...supportedRow,full:'Seal row · Top half',range:[.5,1],pair:'row-seal-bottom',tags:supportedRow.tags+' upper half partial'}),
    v('row-seal-bottom','Seal · Bottom half','The arms start long and stop halfway up. The bar reverses before it reaches the underside of the bench.',{
      ...supportedRow,full:'Seal row · Bottom half',range:[0,.5],pair:'row-seal-top',tags:supportedRow.tags+' lower half partial'}),
    v('row-inverted','Inverted','The bar stays still and the body rises toward it. The hips and shoulders move together.',{equipment:'Pull-up bar',full:'Inverted row',pair:'row-bar',roles:map('lats midTrap rhomboids','rearDelt biceps brachialis teres lowTrap','glutes grip erectors cuff abs'),tags:'australian bodyweight row horizontal pull'}),
  ])

// Shoulders and arms
const overhead = map('frontDelt sideDelt triceps','serratus upperTrap lowTrap','cuff grip abs erectors rearDelt')
family('press','Shoulder press','Shoulders','Dumbbells','elbow',overhead,
  cue('Press','The delts lift the upper arms and the triceps straighten the elbows. The shoulder blades rotate upward.',
    'Lower','The shoulders and arms check the lowering weights as the elbows bend.'),
  {yaw:27,elevation:7,tags:'overhead press OHP military strict press'},
  [
    v('press-db','Standing DB','Each arm controls a separate path overhead while the trunk steadies the standing body.',{full:'Shoulder press · Standing dumbbells',pair:'press-seated'}),
    v('press-seated','Seated DB','A seat and back pad support the trunk. Each dumbbell still moves independently.',{full:'Shoulder press · Seated dumbbells',pair:'press-db',seated:true}),
    v('press-bar','Standing bar','Both hands share a fixed bar path. The torso stays upright as the bar clears the head.',{full:'Shoulder press · Standing barbell',equipment:'Barbell',pair:'press-db'}),
    v('press-seat-bar','Seated bar','The seat supports the trunk and a bar connects both hands as the elbows straighten.',{full:'Shoulder press · Seated barbell',seated:true,equipment:'Barbell',pair:'press-bar'}),
  ])
family('raise','Dumbbell raise','Shoulders','Dumbbells','shoulder',
  map('sideDelt','upperTrap lowTrap serratus','cuff triceps grip abs'),
  cue('Raise','The delts lift the upper arms as the shoulder blades turn upward.',
    'Lower','The delts control the downward pull of the weights while the elbows keep a steady bend.'),
  {yaw:21,elevation:9,tags:'dumbbell raise shoulder'},
  [
    v('raise-side','Lateral','The arms lift out to the sides with a slight elbow bend. The side delts move the upper arms away from the ribs.',{pair:'raise-front',full:'Lateral raise'}),
    v('raise-front','Front','The arms swing in front of the body. The front delts and upper pecs lift the upper arms.',{pair:'raise-side',full:'Front raise',yaw:52,roles:map('frontDelt','upperChest serratus upperTrap lowTrap','cuff triceps grip abs')}),
    v('raise-bent','Bent elbow','Bending the elbow brings the weight closer to the shoulder and shortens its lever arm.',{pair:'raise-side',full:'Lateral raise · Bent elbows',roles:map('sideDelt','upperTrap lowTrap serratus','biceps cuff grip abs')}),
  ])
family('curl','Biceps curl','Arms','Cable','elbow',
  map('biceps brachialis','brachioradialis','wrists grip frontDelt'),
  cue('Curl','The elbow flexors shorten to bring the handles toward the shoulders.',
    'Lower','The elbow flexors control the cable as the elbows straighten.'),
  {yaw:54,elevation:12,tags:'cable curls arm bicep'},
  [
    v('curl-palms','Palms up','The forearms stay turned palm-up. The biceps help bend the elbow and keep the forearm supinated.',{pair:'curl-hammer',tags:'supinated underhand straight bar'}),
    v('curl-hammer','Hammer','A rope lets the palms face each other. The brachialis, biceps and brachioradialis all bend the elbow.',{pair:'curl-palms',tags:'neutral grip rope'}),
    v('curl-reverse','Reverse','Turning the palms down changes the biceps’ line of pull. The wrist extensors help keep the hand aligned.',{pair:'curl-palms',tags:'pronated overhand',roles:map('brachialis brachioradialis','biceps','wrists grip frontDelt')}),
  ])
family('tri','Triceps extension','Arms','Cable','elbow',
  map('triceps','','grip cuff abs'),
  cue('Extend','All three triceps heads help straighten the elbow against the cable.',
    'Return','The triceps lengthen as the cable draws the hands back.'),
  {yaw:55,tags:'tricep pressdown push down rope extension'},
  [
    v('tri-pushdown','Pushdown','The upper arm stays close to the torso. The long head begins shorter at the shoulder.',{full:'Triceps pushdown',tags:'tricep pressdown push down rope extension'}),
    v('tri-overhead','Overhead','Raising the upper arm lengthens the long head at the shoulder while all three heads still extend the elbow.',{yaw:135,tags:'tricep overhead rope extension',roles:map('triceps','','grip cuff abs serratus upperTrap')}),
  ])


// Lower body
const squatMap = map('quads glutes magnus','rectus soleus adductors','erectors abs hams gluteSide')
family('squat','Squat','Thighs','Barbell','knee',squatMap,
  cue('Lower','The quads control knee bend as the glutes and inner thighs control the hips moving down and back.',
    'Stand','The quads straighten the knees. The glutes and adductor magnus extend the hips.'),
  {yaw:54,elevation:8,tags:'knee dominant squat',seconds:4.2},
  [
    v('squat-body','Bodyweight','The arms reach forward to balance the hips moving back. No equipment is needed.',{clip:'squat',equipment:'Bodyweight',pair:'squat-back',tags:'air squat'}),
    v('squat-back','Back','The bar rests across the upper back. The hips and knees bend together to bring the thighs near parallel.',{pair:'squat-front',tags:'parallel back squat high bar'}),
    v('squat-front','Front','A bar in front of the shoulders shifts the load forward. The torso is more upright in this illustration.',{pair:'squat-back',tags:'front rack crossed arms',roles:map('quads glutes magnus','rectus soleus adductors','erectors abs hams gluteSide frontDelt')}),
    v('squat-half','Half','A smaller knee bend shortens the descent. The hips do not travel as far behind the feet.',{full:'Back squat · Half depth',pair:'squat-full',roles:map('quads glutes','rectus magnus soleus','erectors abs hams gluteSide')}),
    v('squat-full','Full','The hips pass below the knees. The hip and knee extensors have a longer return path.',{full:'Back squat · Full depth',pair:'squat-half',tags:'deep squat'}),
    v('squat-landmine','Landmine','The far end of the bar pivots near the ground. The hands guide its loaded end through an arc as the knees and hips bend.',{equipment:'Landmine',pair:'squat-goblet',roles:map('quads glutes magnus','rectus soleus adductors','erectors abs hams gluteSide biceps grip frontDelt')}),
    v('squat-goblet','Goblet','One weight held close to the chest counterbalances the hips. The elbow flexors hold it near the body.',{equipment:'Dumbbell',pair:'squat-landmine',roles:map('quads glutes magnus','rectus soleus adductors','erectors abs hams gluteSide biceps grip')}),
  ])
const hingeMap = map('glutes hams quads','rectus magnus','erectors lats abs grip upperTrap gastro tibialis')
family('dead','Deadlift','Hips','Barbell','hip',hingeMap,
  cue('Lower','The hip extensors check the hinge while the grip holds the bar close to the legs.',
    'Lift','The hips and knees extend as the bar rises. The back extensors resist the pull on the torso.'),
  {yaw:55,elevation:9,tags:'hip hinge barbell deadlift',seconds:4.2},
  [
    v('dead-conventional','Conventional','A narrow stance leaves space for the hands outside the knees. Both the knees and hips straighten as the bar rises.',{pair:'dead-romanian'}),
    v('dead-romanian','Romanian','The knees keep a small bend as the hips travel back. The two-joint hamstrings lengthen on the descent.',{pair:'dead-conventional',tags:'RDL hip hinge',roles:map('glutes hams','magnus','erectors lats abs grip upperTrap quads'),
      phases:cue('Hinge','The hip extensors lengthen as the bar travels toward the shins. The knees stay softly bent.','Stand','The glutes and hamstrings bring the hips forward to return the torso to standing.')}),
    v('dead-sumo','Sumo','The feet spread outside the hands. The knees track outward and the hips start closer to the bar.',{pair:'dead-conventional',yaw:31,roles:map('quads glutes magnus','rectus hams adductors','erectors lats abs grip upperTrap gastro tibialis')}),
  ])
family('lunge','Lunge','Thighs','Bodyweight','knee',
  map('quads glutes','rectus hams magnus soleus','gluteSide erectors abs'),
  cue('Descend','The front thigh accepts the load. The quads control knee bend and the hip extensors slow the descent.',
    'Rise','The front hip and knee straighten while the side glutes help steady the pelvis.'),
  {yaw:61,elevation:9,side:'right',seconds:4.4,tags:'unilateral lead leg lunge stride'},
  [
    v('lunge-forward','Forward','The right foot steps forward and returns. The torso stays relatively upright over the hips.',{pair:'lunge-lean'}),
    v('lunge-lean','Forward lean','The torso leans over the front thigh. This places a larger demand on the front hip to slow and reverse the movement.',{pair:'lunge-forward'}),
    v('lunge-static','Split squat','Both feet stay in place. The front leg extends the knee and hip without a step back to standing.',{full:'Split squat · Fixed stance',pair:'lunge-forward',tags:'static lunge split squat staggered'}),
  ])
family('bridge','Glute bridge','Hips','Bodyweight','hip',
  map('glutes','hams magnus','abs erectors gluteSide'),
  cue('Lift','The glutes extend the hips, lifting the pelvis while the shoulders stay supported.',
    'Lower','The hip extensors slow the descent. The abdominal wall keeps the torso and pelvis moving together.'),
  {yaw:69,elevation:16,tags:'hip extension hip lift glute bridge'},
  [
    v('bridge-floor','Two legs','Both heels support the lower body while the shoulders and upper back rest on the floor.',{pair:'bridge-single'}),
    v('bridge-single','Single leg','Only the right foot supports the hips. Side glutes help keep the pelvis level as the other leg lifts.',{pair:'bridge-close',side:'right',tags:'single leg unilateral bridge'}),
    v('bridge-close','Heel closer','Bringing the supporting heel toward the hips bends the knee more and shortens the hamstrings at that joint.',{full:'Single-leg bridge · Heel closer',pair:'bridge-single',side:'right'}),
    v('thrust-bar','Hip thrust','The upper back pivots on a bench. A bar over the hips adds resistance as the pelvis rises.',{full:'Barbell hip thrust',equipment:'Barbell',pair:'squat-back',yaw:64,tags:'hip thrust glute drive bench'}),
  ])
family('legext','Leg extension','Thighs','Machine','knee',
  map('quads rectus','','abs'),
  cue('Extend','All four quadriceps muscles straighten the knee to move the pad away.',
    'Lower','The quadriceps lengthen to control the returning pad. The thigh stays supported.'),
  {yaw:50,elevation:11,tags:'knee extension quad machine'},
  [
    v('legext-seat','Upright','With the hip bent about 90°, the rectus femoris starts shorter at the hip than when reclined.'),
    v('legext-recline','Reclined','With about 40° of hip flexion the rectus femoris starts longer. The vasti only cross the knee.'),
  ])
family('legcurl','Leg curl','Thighs','Machine','knee',
  map('hams shortHam','gastro','abs'),
  cue('Curl','The hamstrings bend the knees, drawing the heels toward the back of the thighs.',
    'Uncurl','The hamstrings lengthen to slow the return toward straight legs.'),
  {yaw:114,elevation:14,tags:'hamstring curl knee flexion machine'},
  [
    v('legcurl-seat','Seated','A bent hip stretches three of the hamstring muscles at the top while the knees straighten.'),
    v('legcurl-prone','Lying','Lying face down opens the hip angle. The short head still only spans the knee.',{tags:'prone lying hamstring curl'}),
  ])
family('calf','Calf raise','Lower legs','Machine','ankle',
  map('gastro soleus','','tibialis'),
  cue('Lift heels','The calf muscles pull through the Achilles tendon, pivoting the heel up over the ball of the foot.',
    'Lower','The calf muscles lengthen to check the descent while the forefoot stays in contact.'),
  {yaw:129,elevation:8,tags:'calves calf raise plantar flexion'},
  [
    v('calf-stand','Standing','With the knee almost straight the gastrocnemius stays long at the knee. Both main calf muscles lift the heel.'),
    v('calf-seat','Seated','Bending the knees shortens the gastrocnemius. The soleus still acts at the ankle.',{roles:map('soleus','gastro','tibialis')}),
  ])

// Trunk and coordination
family('core','Core','Core','Bodyweight','trunk',
  map('abs','obliques','deepCore'),
  cue('Curl','The abdominals bring the rib cage toward the pelvis as the shoulder blades lift.',
    'Lower','The abdominal wall slows the uncurling of the spine.'),
  {yaw:55,elevation:17,tags:'abs abdominal core trunk'},
  [
    v('crunch','Crunch','The ribs curl toward the hips. The pelvis stays close to the floor.',{full:'Crunch',clip:'crunch',pair:'plank'}),
    v('plank','Plank','The forearms and toes support the body. The abs resist the trunk dropping into an arch.',{full:'Forearm plank',pair:'plank-side',hold:true,roles:map('abs obliques','serratus','glutes deepCore quads frontDelt')}),
    v('plank-knee','Knees down','The knees replace the toes as the rear support point. A shorter lever changes the demand on the trunk.',{full:'Kneeling plank',pair:'plank',hold:true,roles:map('abs obliques','serratus','glutes deepCore frontDelt')}),
    v('plank-side','Side plank','The right forearm and the side of the foot support the body. The waist resists sagging toward the floor.',{full:'Side plank',pair:'plank',yaw:-86,hold:true,side:'right',roles:map('obliques ql','gluteSide serratus','abs erectors cuff frontDelt')}),
    v('side-bend','Side bend','The rib cage travels sideways relative to the pelvis. The two sides take turns shortening and lengthening.',{clip:'side_bend',full:'Side bend',yaw:9,pair:'plank-side',roles:map('obliques ql','erectors','abs deepCore gluteSide')}),
  ])
family('jack','Jumping jack','Full body','Bodyweight','shoulder',
  map('sideDelt gluteSide quads gastro soleus','adductors glutes upperTrap serratus','abs erectors'),
  cue('Open','Calves and thighs propel the body upward. Delts lift the arms as the side glutes move the legs apart.',
    'Close','The inner thighs draw the legs together. Knees and ankles flex to soften the landing.'),
  {yaw:12,elevation:5,tags:'full body star jump coordination cardio'},[
    v('jack','Standard','Arms and legs move outward and back in time with the jump. The map covers the whole cycle.',{clip:'jumping_jack',full:'Jumping jack',pair:'squat-body'}),
  ])

registerMovements({family,cue,map,v})

export const familyByKey = Object.fromEntries(families.map(f => [f.key,f]))
for (const move of exercises) {
  const siblings = familyByKey[move.family].variations
  move.pair ??= companion(move.id) || siblings.find(x=>x.id!==move.id)?.id
  if (move.hold) {
    move.seconds = 5
    move.phases = [{label:'Hold',note:move.setup}]
  }
}
export function roleOf(move,key) {
  return roles.find(role=>move.roles[role].includes(key))
}
export function muscleKeys(move) {
  return roles.flatMap(role=>move.roles[role])
}
export function regionOf(move) {
  if (['Thighs','Hips','Lower legs'].includes(move.region)) return 'lower'
  if (move.family==='core') return 'trunk'
  return 'upper'
}
export const searchMoves=makeSearch(exercises,roleOf,muscleKeys)
