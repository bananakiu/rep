import citations from './papers.json' with { type: 'json' }

// Research claims are independent of the illustrative muscle map. A match means
// the conditions were covered by the same paper. No inference via A→B→C.
export const evidenceTypes = {
  emg: ['Muscle signal', 'Electromyography (EMG) records electrical signals during a task, usually from the skin surface. Load, technique and electrode placement matter. A signal cannot tell you how much a muscle will grow.'],
  growth: ['Training study', 'Researchers measured changes in muscle size after weeks of training. These findings do not measure activation during this repetition.'],
  force: ['Mechanics', 'Movement, external forces and joint demands describe the task. Several muscles can share the work.'],
  review: ['Review', 'The authors considered findings across studies. Techniques and loads varied between studies.'],
  anatomy: ['Anatomy', 'An interpretation based on joint positions and the actions of the muscles crossing them. No experimental ranking is implied.'],
}

const studies = {}
function study(key, kind, title, protocol, finding, motions, focus = '', caveat = '') {
  studies[key] = {...citations[key], key, kind, title, protocol, finding, caveat,
    motions: motions.split(' ').filter(Boolean), focus: focus.split(' ').filter(Boolean)}
}
study('emg','review','What an EMG signal can tell you','Methods review',
  'A stronger surface signal alone cannot establish which exercise will build more muscle. Comparing two different muscles by signal size is especially unreliable.', '')
study('bench','emg','Changing the bench angle','30 trained adults · Five bench angles · 60% of maximum',
  'The upper chest signal peaked at 30°. The middle and lower chest registered higher signals on the flat bench. Front delts peaked at 60°. The measured triceps head was similar across angles.',
  'bench-flat bench-15 bench-30 bench-45 bench-60','upperChest chest frontDelt triceps',
  'These are group averages under one loading protocol. A peak here does not establish a universal best angle.')
study('benchTiming','emg','When in the press did the signal change?','14 trained men · Six barbell reps · 65% of maximum',
  'Averaged over the whole lift, upper pec signals did not differ significantly between angles. From 26% to 50% of the way through the lifting phase, the signal was higher at 30° and 45° than at flat or −15°. The lower pec signal was lowest at 45° over the lift.',
  'bench-decline bench-flat bench-30 bench-45','upperChest chest',
  'The authors divided each phase into four time intervals. The model follows an illustrative tempo. The timing in this study cannot be read from the playhead.')
study('dbAngles','emg','Dumbbells on a flat or inclined bench','24 women · Five reps · 4.5 kg dumbbells',
  'During lowering, the 45° incline gave a higher upper chest signal. The front delts and upper traps showed higher signals on the incline in both phases.',
  'bench-db bench-db-45','upperChest frontDelt upperTrap',
  'The abstract favors flat for the upper chest during lifting. Table 3, section 3.4 and the discussion favor incline. Rep leaves that phase unranked. The test used light dumbbells.')
study('benchGrip','emg','Changing grip width','28 men · Three grip widths · Six-repetition maximum',
  'The wide grip produced a lower triceps signal than the narrow and medium grips. The narrow grip also reduced the load participants could lift for six reps.',
  'bench-flat bench-close bench-wide','triceps',
  'Results differed somewhat between experienced and novice lifters.')
study('fly','emg','Pressing versus flying','12 adults · Three reps per lift',
  'The researchers did not detect a difference in pec or front-delt activation level between flat barbell presses, dumbbell presses and flyes. The fly had a shorter relative time of activity.',
  'bench-flat bench-db bench-fly','chest frontDelt',
  'Only two muscles were recorded. A similar result for them says little about the triceps.')
study('push','emg','Narrow and wide push-ups','40 people · One repetition per hand position',
  'Narrow hands produced higher chest and triceps signals than wide hands. Moving the hands wider did not make the pecs work harder in this test.',
  'push-standard push-narrow push-wide','chest triceps',
  'The reported contrast was narrow versus wide. Do not assume a precise ranking for shoulder width.')
study('pushLoad','force','Where body weight goes in a push-up','23 adults · Six variations · Force platform',
  'Raising the feet increased force at the hands. Raising the hands or supporting the knees reduced it compared with a regular floor push-up.',
  'push-standard push-knees push-decline push-incline','',
  'The platform measured force at the support. It could not tell how the chest and triceps shared it.')
study('pushPlus','review','Serratus and the extra reach','19 studies · 356 participants',
  'The push-up plus consistently challenged the serratus anterior. The final reach moves the shoulder blades around the rib cage after elbow extension.',
  'push-plus','serratus')
study('chin','emg','Pull-up versus chin-up','25 adults · Surface EMG and elbow motion',
  'With palms facing in, the chin-up produced higher biceps and chest signals. With palms away, the pull-up produced a higher lower-trap signal. Both involved the lats.',
  'pull-up chin-up','biceps chest lowTrap lats',
  'Another grip study found many whole-rep signals broadly similar. Grip is only one part of a pull.')
study('pullGrip','emg','Comparing pull-up grips','19 strength-trained men · Four grips',
  'Most shoulder and arm signals were similar across complete reps. The middle traps showed a higher signal with an overhand grip than with neutral handles.',
  'pull-up chin-up pull-neutral','midTrap')
study('pull','emg','Grip orientation in a pulldown','12 men · Four grip setups · 70% of maximum',
  'An overhand grip gave a higher lat signal than an underhand grip across the tested widths. The study found no comparable grip effect in the biceps or middle traps.',
  'pulldown-over pulldown-under pulldown-wide','lats biceps midTrap',
  'Grip orientation and grip width are separate variables. Wider alone did not account for the lat finding.')
study('rowGrip','emg','Seated row handle width','14 trained men · High-density EMG · Eight-repetition maximum',
  'The narrow row showed a higher lat signal through both phases. The wide row showed higher upper, middle and lower trap signals, along with higher side-delt activity.',
  'row-close row-wide','lats midTrap lowTrap upperTrap sideDelt')
study('row','emg','Supporting the torso in a row','7 men · Three rowing tasks · EMG and spine motion',
  'The standing bent-over row required substantial back extensor activity. The inverted row combined strong lat and upper-back activity with lower estimated spinal load.',
  'row-bar row-inverted','erectors lats midTrap',
  'This was a small laboratory comparison. Spine load was estimated from the task.')
study('press','emg','Standing or sitting, one bar or two weights','15 men · Four presses · 80% of each maximum',
  'Standing dumbbell presses challenged the delts despite a lower maximum load. Side and rear delts had higher signals standing than sitting with dumbbells.',
  'press-db press-seated press-bar press-seat-bar','sideDelt rearDelt frontDelt triceps biceps',
  'Each condition used its own relative load. The actual weights differed.')
study('raise','emg','Arm path in a raise','10 competitive bodybuilders · Five raise variations',
  'The side delt had a higher lifting signal in the neutral lateral raise than in the front or bent-elbow raise. Front raises produced the highest front-delt and pec signals.',
  'raise-side raise-front raise-bent','sideDelt frontDelt chest')
study('curl','emg','Palm direction during a curl','10 competitive bodybuilders · Six reps with an eight-rep load',
  'During the lift, the palm-up grip produced higher biceps and brachioradialis signals than the neutral or palm-down grips. Front delts showed the reverse pattern.',
  'curl-palms curl-hammer curl-reverse','biceps brachioradialis frontDelt',
  'Only the lifting phase supports that comparison. The researchers tested cable grips, so the direction is more informative than an exact prediction for another implement.')
study('tri','growth','Arm position in cable extensions','21 adults · 12 weeks · One position per arm',
  'Overhead cable extensions led to more triceps growth than extensions with the arm at the side. The difference was especially clear in the long head, which crosses the shoulder.',
  'tri-pushdown tri-overhead','triceps')
study('unloaded','emg','Leg muscles in an unloaded squat','41 people · Sets of four squats · Paced descent, hold and ascent',
  'Hamstring signals stayed low relative to each hamstring’s own maximal reference contraction. The tested quads showed substantial activity through the squat.',
  'squat-body','hams quads',
  'The squat was unloaded and the researchers controlled the tempo. Technique and external load can change the pattern.')
study('squat','growth','Full versus half back squats','17 men · 10 weeks · MRI muscle volume',
  'Full squats led to more glute max and adductor growth than half squats. Knee extensor volume increased with both depths.',
  'squat-full squat-half','glutes magnus adductors quads',
  'The adductor result covers a group of muscles. It does not isolate the contribution of each inner-thigh muscle.')
study('squatDepth','force','How depth and load affect a squat','10 strength-trained women · Joint moments matched to strength',
  'Deeper squats raised estimated relative effort at the knee extensors. Both a deeper squat and a heavier bar raised estimated hip extensor effort.',
  'squat-full squat-half','quads glutes')
study('squatLoad','emg','Front and back bar placement','15 trained people · Barbell squats',
  'The bar position changed knee mechanics. The team did not detect a difference in the measured muscle signals between the front and back squat.',
  'squat-back squat-front','quads',
  'A lack of a detectable difference in this sample does not establish identical demand in every lifter.')
study('trunkLoad','emg','Back extensor activity with and without a load','16 people · Bodyweight and 80% of maximum',
  'The lower recording site on the spinal extensors showed a higher signal during loaded squats than bodyweight squats. External oblique and lower abdominal signals showed no clear change across the tested exercises.',
  'squat-body squat-back','erectors abs obliques',
  'One electrode location does not represent the entire back. The loaded and unloaded animations have different arm positions.')
study('dead','emg','Conventional and Romanian deadlifts','21 men · Both lifts used 70% of the Romanian deadlift maximum',
  'The conventional deadlift showed higher rectus femoris and glute max signals than the Romanian deadlift under the same absolute load.',
  'dead-conventional dead-romanian','rectus glutes',
  'The same weight can represent different relative efforts. These readings do not rank the lifts for muscle growth.')
study('sumo','emg','A wider stance in the deadlift','13 collegiate football players · Twelve-rep load',
  'The sumo stance gave higher signals in two of the vasti and the shin muscle. The inner head of the gastrocnemius showed a higher signal in the conventional stance.',
  'dead-sumo dead-conventional','quads tibialis gastro',
  'The quadriceps readings came from vastus medialis and vastus lateralis.')
study('bridge','emg','Moving the supporting foot closer','28 adults · Five single-leg bridge positions',
  'Bringing the supporting heel closer reduced hamstring activity while keeping glute signals high. The tested knee bends were 90° and 135°.',
  'bridge-single bridge-close','hams glutes gluteSide',
  'Knee bend is measured from a straight knee. The model shows a rounded illustration of each setup.')
study('thrust','growth','Back squats and hip thrusts','34 beginners · Nine weeks · MRI',
  'Hip thrusts gave higher glute signals in the first session, yet the groups had similar glute growth. Squats led to more thigh growth.',
  'squat-back thrust-bar','glutes quads',
  'A useful example of why activity in one session and adaptations over time are separate questions.')
study('calf','growth','Standing versus seated calf raises','14 untrained adults · 12 weeks · One position per leg',
  'Both heads of the gastrocnemius grew more after standing raises. Soleus growth was similar in the two positions.',
  'calf-stand calf-seat','gastro soleus',
  'Bending the knee shortens the gastrocnemius. The soleus still helps lift the heel in both versions.')
study('legCurl','growth','Hip angle in a leg curl','20 adults · 12 weeks · One position per leg',
  'The hamstrings crossing both the hip and knee grew more in seated curls. The short head of biceps femoris, which only crosses the knee, grew similarly in both versions.',
  'legcurl-seat legcurl-prone','hams shortHam')
study('legExt','growth','Reclining the leg extension seat','22 untrained men · 10 weeks · 40° versus 90° of hip flexion',
  'The reclined position produced more rectus femoris growth. Growth of the vastus lateralis was similar between seat positions.',
  'legext-seat legext-recline','quads rectus',
  'The study measured two quadriceps muscles. The vastus lateralis result does not automatically extend to the other vasti.')
study('lunge','emg','Trunk angle in a forward lunge','10 adults · Three trunk positions',
  'A forward lean increased hip extensor demand and the front leg’s glute max and biceps femoris signals compared with an upright lunge.',
  'lunge-forward lunge-lean','glutes hams')
study('lungeLean','emg','Stepping and holding a split stance','12 trained women · Loaded lunges',
  'A forward lean increased lumbar extensor signals. Stepping lunges elicited higher glute max activity than a fixed split stance.',
  'lunge-forward lunge-lean lunge-static','erectors glutes rectus hams',
  'The study added 30% of body weight. The unloaded model illustrates the movement pattern.')
study('core','emg','Curling and resisting trunk movement','18 people · Ten trunk exercises',
  'Rectus abdominis signals tended to be higher in crunches and face-down holds than in side positions. Side holds challenged the obliques and back extensors.',
  'crunch plank plank-knee plank-side','abs obliques erectors')

study('dips','emg','Support during a dip','13 experienced men · Four reps per variation',
  'Bench dips took the shoulder farther behind the torso. Bar and ring dips showed higher mean peak triceps readings than bench dips, with little separation between bar and ring.',
  'dip-bench dip-bar dip-ring','triceps',
  'The study compared movement and signals. It did not measure injury risk or long-term growth.')
study('reverse','emg','Hand position on the reverse fly','19 trained men · Two machine grips',
  'The neutral handles gave higher rear-delt and infraspinatus signals than the palms-down handles on the same machine.',
  'fly-neutral fly-prone','rearDelt cuff',
  'Infraspinatus is one of the four rotator cuff muscles. The result cannot be assigned to the entire cuff.')
study('inclineCurl','growth','Which elbow flexors grew?','21 untrained adults · 12 weeks · MRI',
  'Incline curls produced slightly more biceps growth. Preacher curls produced more growth in brachialis and brachioradialis. Combined growth of all three did not differ significantly.',
  'db-curl-incline db-curl-preacher','biceps brachialis brachioradialis',
  'Each person trained one arm in each position. The differences for individual muscles were small to moderate.')
study('curlShoulder','emg','When biceps activity peaks in a curl','22 people · One rep per setup',
  'The biceps long head showed high activity earlier in the preacher curl. Incline and standing curls had similar patterns across the movement, with high readings later in the lift.',
  'db-curl-stand db-curl-incline db-curl-preacher','biceps',
  'The electrodes sampled the long head of the biceps under a submaximal load.')
study('shrug','emg','Arm angle during a shrug','37 people · Arms down or 30° out',
  'Holding the arms out 30° during a shrug increased both the upper and lower trapezius signals relative to arms by the sides.',
  'shrug-standard shrug-wide','upperTrap lowTrap',
  'Fourteen participants had shoulder instability. This study examined a particular arm position, not heavy barbell shrugs.')
study('legPress','emg','Foot angle and stance width','Incline sled · Two stance widths · Two foot angles',
  'Researchers detected no difference in the recorded muscle signals attributable to foot width or turnout. Speed and movement phase did change the signals.',
  'legpress-normal legpress-wide legpress-out','quads rectus gluteSide',
  'The study tested 100% and 150% of hip width and 0° or 45° turnout. It did not test foot height on the plate.')
study('pressReview','review','Leg press variations across studies','Systematic review of surface EMG',
  'Quadriceps activity featured prominently across leg presses. Studies disagreed about the effects of technique changes, and different parts of the rep produced different signals.',
  'legpress-normal legpress-wide legpress-out','quads rectus')
study('split','emg','Trunk position in a Bulgarian split squat','21 trained women · Four versions',
  'Leaning forward increased glute max, biceps femoris and rectus femoris readings. The researchers also compared a fixed support with a suspended back foot.',
  'split-upright split-lean','glutes hams rectus',
  'The forward-lean result is a trunk-position effect across setups. Rep illustrates only the fixed support.')
study('hipAbd','emg','Side glutes in three hip exercises','11 men · Ten-repetition loads',
  'Gluteus medius activity was similar across the three exercises. Tensor fasciae latae activity was higher during side-lying leg lifts than during clamshells or machine abductions.',
  'abduct-machine abduct-side abduct-clam','gluteSide tfl',
  'The study used resistance for a ten-rep effort. The side-lying models show the joint path without added weights. Only the medius was recorded among the side glutes.')
study('straight','emg','Psoas activity as the leg rises','9 men · Fine-wire and surface EMG',
  'Psoas major activity rose toward the top of a straight-leg raise and stayed high during the hold and early lowering. Several abdominal recordings also varied by phase.',
  'legraise-single','hipFlexors deepCore obliques',
  'The researchers used a fine-wire electrode for psoas major. It is too deep for a typical surface recording.')
study('legFlex','emg','Lifting one leg or both','6 men · 38 trunk and hip tasks',
  'The two-leg lifts required more evident abdominal activity than the single-leg lifts in this small experiment. Hip flexors were active when the thighs moved toward the torso.',
  'legraise-single legraise-both','hipFlexors abs obliques',
  'The single-leg map still includes a stabilizing role. The study does not establish zero activity in all single-leg positions.')
study('hanging','emg','The abdominal wall in a hanging leg raise','14 men · Three trunk exercises',
  'Among hanging straight-leg raises, body saws and push-up walkouts, hanging raises posed the largest abdominal challenge in the study.',
  'legraise-hang','abs obliques',
  'Bent-knee raises were not tested. The straight-leg result cannot rank those two positions.')
study('backExtension','emg','A hinge, a chair and a back machine','15 trained women · Three reps with a six-rep load',
  'The 45° Roman chair gave higher biceps femoris readings than either alternative. The chair and Romanian deadlift both showed higher glute max activity than the seated machine. Back extensor activity was similar across all three.',
  'extension-chair extension-machine dead-romanian','glutes hams erectors',
  'The study used resistance equivalent to a six-rep maximum. Rep shows a simplified hip hinge on the chair.')
study('goblet','emg','Goblet versus landmine squats','32 adults · Five reps · Load of 30% of body mass',
  'The goblet squat showed greater vastus medialis and vastus lateralis activity. The angled landmine bar also changed the direction of the forces at the floor.',
  'squat-goblet squat-landmine','quads',
  'Only two of the four quadriceps muscles were recorded.')

study('bridgeBoth','emg','Two feet or one in a bridge','26 adults · Six bridging tasks',
  'The stable single-leg bridge had the highest glute max reading of the six tasks. Deep spinal muscle readings varied little with exercise or surface.',
  'bridge-floor bridge-single','glutes erectors',
  'A peak group value is descriptive. It does not show a universal advantage for single-leg bridges.')
study('hangKnee','force','How the pelvis moves in hanging raises','14 people · Motion analysis · Bent or extended knees',
  'Part of a hanging leg raise comes from rolling the pelvis. Knee position and hamstring length affected how much the pelvis contributed.',
  'legraise-hang legraise-knee','',
  'The researchers tracked movement, not electrical activity. The model shows one possible pelvic motion and cannot rank abdominal effort.')

study('benchPull','emg','Full or partial chest-supported rows','16 trained men · Ten-rep maximum in each range · Two seconds each way',
  'The upper half produced a higher average lat signal and a lower peak middle trap signal than the full or lower range. Biceps and rear delts showed no clear difference across ranges.',
  'row-seal row-seal-top row-seal-bottom','lats midTrap biceps rearDelt',
  'A mean covers the recording interval. A peak is the highest point in it. These results describe different measures and do not establish a superior range for growth.')

export const papers = Object.values(studies)
export const references = {
  upper: {title:'Pectoral girdle and upper limbs', path:'11-6-muscles-of-the-pectoral-girdle-and-upper-limbs'},
  lower: {title:'Pelvis and lower limbs', path:'11-7-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs'},
  trunk: {title:'Abdominal wall and thorax', path:'11-5-axial-muscles-of-the-abdominal-wall-and-thorax'},
}
for (const book of Object.values(references)) {
  book.url = 'https://open.oregonstate.education/anatomy/chapter/' + book.path + '/'
}

export function studiesFor(id, other) {
  return papers.filter(p => p.motions.includes(id) && (!other || p.motions.includes(other)))
}
export function companion(id) {
  return studiesFor(id).flatMap(p=>p.motions).find(k=>k!==id)
}

