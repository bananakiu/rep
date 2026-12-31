// A group can present different equipment or joint positions for the same
// movement. Each entry has independent roles and a real, playable setup.
export function registerMovements({family,cue,map,v}) {
  family('dip','Dip','Chest','Parallel bars','elbow',
    map('triceps chest','frontDelt upperChest','cuff grip abs serratus lowTrap'),
    cue('Lower','The elbows bend and the upper arms travel behind the torso. The triceps control the descent.',
      'Press','Triceps straighten the elbows while the pecs and front delts bring the upper arms back toward the torso.'),
    {yaw:51,elevation:12,tags:'dips tricep push chest bodyweight calisthenics'},[
      v('dip-bar','Parallel bars','With the feet off the ground, both arms support the body. The chest and front delts help bring the upper arms forward.',{pair:'dip-bench'}),
      v('dip-bench','Bench','The heels support part of the load. The hands stay behind the hips, taking the shoulders farther into extension.',{
        equipment:'Bodyweight',pair:'dip-bar',roles:map('triceps','chest frontDelt','cuff wrists lowTrap abs')}),
      v('dip-ring','Rings','The handles can move independently, so the shoulders and grip have to control the rings as well as support the body.',{
        equipment:'Rings',pair:'dip-bar',roles:map('triceps chest','frontDelt upperChest','cuff biceps grip abs serratus lowTrap')}),
    ])
  family('fly','Reverse fly','Shoulders','Machine','sweep',
    map('rearDelt','midTrap rhomboids cuff','triceps abs grip'),
    cue('Open','The rear delts sweep the upper arms outward. The shoulder blades draw together around the rib cage.',
      'Return','The rear delts and upper back control the handles as the arms move forward again.'),
    {yaw:145,elevation:21,tags:'rear delt reverse pec deck rear deltoid horizontal abduction machine'},[
      v('fly-neutral','Neutral','Palms face each other on the vertical handles. The arms arc out to the sides at shoulder height.'),
      v('fly-prone','Palms down','Holding the horizontal handles turns the arms inward. The rear delts still pull the arms apart.',{tags:'pronated reverse pec deck'}),
    ])
  family('db-curl','Dumbbell curl','Arms','Dumbbells','elbow',
    map('biceps brachialis','brachioradialis','grip wrists frontDelt'),
    cue('Curl','With the upper arms nearly still, the elbow flexors raise the weights in an arc.',
      'Lower','The elbow flexors slow the descent as the dumbbells move away from the shoulders.'),
    {yaw:60,elevation:9,tags:'dumbbells bicep biceps curl db curls supinated'},[
      v('db-curl-stand','Standing','The upper arms hang near the sides. Gravity pulls most directly across the forearm as it passes horizontal.',{pair:'db-curl-preacher'}),
      v('db-curl-incline','Incline','The torso leans back against a pad while the arms hang down. The shoulder starts behind the trunk line, lengthening the biceps.',{pair:'db-curl-preacher'}),
      v('db-curl-preacher','Preacher','A sloped pad supports the upper arms in front of the chest. The forearms pass through horizontal earlier in the lift.',{pair:'db-curl-incline',roles:map('biceps brachialis','brachioradialis','grip wrists')}),
    ])
  family('shrug','Shrug','Back','Bodyweight','girdle',
    map('upperTrap','midTrap','cuff erectors abs'),
    cue('Raise','The upper traps lift the outer ends of the collarbones as the shoulder girdle rises.',
      'Lower','The shoulders descend under control while the elbows keep the same small bend.'),
    {yaw:164,elevation:13,tags:'trapezius scapula elevation shoulder shrug traps'},[
      v('shrug-standard','Arms down','The upper arms hang beside the body. The main motion is the rise and fall of the shoulder girdle.'),
      v('shrug-wide','Arms out','Holding the arms about 30° away from the sides adds upward rotation of the shoulder blades.',{
        roles:map('upperTrap lowTrap','midTrap serratus','sideDelt cuff erectors abs'),tags:'upward rotation modified shrug traps'}),
    ])
  family('leg-press','Leg press','Thighs','Machine','knee',
    map('quads glutes','rectus magnus soleus','adductors hams abs'),
    cue('Lower','The hips and knees bend as the sled approaches the seat. The quads and hip extensors check its descent.',
      'Press','The quads straighten the knees and the glutes open the hips to move the sled up the rails.'),
    {yaw:108,elevation:19,seconds:4.2,tags:'incline sled legpress 45 degree leg press machine'},[
      v('legpress-normal','Hip width','The feet sit at hip width on a 45° sled. The pad supports the back as both hips and knees bend.',{pair:'legpress-wide'}),
      v('legpress-wide','Wide','The feet sit about one and a half hip widths apart. The knees travel on wider paths.',{pair:'legpress-normal'}),
      v('legpress-out','Toes out','The feet turn outward on the platform. The knees follow the change in direction.',{pair:'legpress-normal'}),
    ])
  family('split','Bulgarian split squat','Thighs','Bodyweight','knee',
    map('quads glutes','magnus rectus hams soleus','abs erectors adductors gluteSide'),
    cue('Lower','The front hip and knee bend together. The side glutes help control the pelvis over the front foot.',
      'Stand','The quads straighten the front knee as the glutes and inner thigh extend the hip.'),
    {yaw:57,elevation:12,seconds:4.3,side:'right',tags:'bulgarian squat rear foot elevated split squat rfess lunge single leg'},[
      v('split-upright','Upright','The back foot rests on a bench. The front leg supports most of the load while the trunk stays close to vertical.',{pair:'split-lean'}),
      v('split-lean','Forward lean','Leaning the trunk forward moves more of the torso in front of the working hip. The hip extensors control the longer lever.',{pair:'split-upright'}),
    ])
  family('abduct','Hip abduction','Hips','Machine','abduction',
    map('gluteSide','tfl glutes','abs deepCore'),
    cue('Open','The side glutes move the thighs apart while the pelvis stays centered.',
      'Return','The muscles on the outside of the hips control the return toward the middle.'),
    {yaw:34,elevation:23,tags:'abduction glute medius minimus hips outer hip abductor'},[
      v('abduct-machine','Seated','The knees press apart against pads with the hips bent. The pelvis and back rest against the seat.',{pair:'abduct-side'}),
      v('abduct-side','Side lying','Lying on the left side, the right leg lifts away from the other leg. The waist resists rolling backward.',{equipment:'Bodyweight',side:'right',yaw:93,elevation:29,pair:'abduct-machine',
        roles:map('gluteSide','tfl glutes','obliques ql deepCore quads')}),
      v('abduct-clam','Clamshell','The hips and knees stay bent and the heels stay together. The right thigh turns and opens like a hinge.',{full:'Clamshell',equipment:'Bodyweight',side:'right',yaw:83,elevation:31,pair:'abduct-side',
        roles:map('gluteSide rotators','glutes tfl','obliques deepCore'),tags:'clam shell hip external rotation abduction'}),
    ])
  family('leg-raise','Leg raise','Hips','Bodyweight','hip',
    map('hipFlexors rectus','tfl','abs obliques deepCore quads'),
    cue('Raise','The hip flexors draw the thigh toward the trunk. The abdominal wall helps steady the pelvis.',
      'Lower','The hip flexors control the return as the legs move away from the torso.'),
    {yaw:63,elevation:14,tags:'abdominal abs iliopsoas supine hip flexion leg lifts'},[
      v('legraise-single','Single leg','Only the right leg rises. The other heel stays on the floor while the raised knee remains nearly straight.',{side:'right',pair:'legraise-both'}),
      v('legraise-both','Two legs','Both thighs rise together. The abdominal wall controls the pelvis as both legs move away from the floor.',{pair:'legraise-single'}),
      v('legraise-hang','Hanging','The hands hold a fixed bar. The hip flexors bring the legs toward horizontal as the abs resist swinging and arching.',{
        equipment:'Pull-up bar',pair:'legraise-knee',roles:map('hipFlexors rectus','tfl abs','grip obliques deepCore lats quads cuff')}),
      v('legraise-knee','Knees bent','The knees bend as they rise. Bringing the feet closer to the pelvis shortens the lever at the hip.',{
        full:'Hanging knee raise',equipment:'Pull-up bar',pair:'legraise-hang',roles:map('hipFlexors','rectus tfl abs','grip obliques deepCore lats cuff hams')}),
    ])
  family('extension','Back extension','Hips','Roman chair','hip',
    map('glutes hams','magnus','erectors abs gluteSide'),
    cue('Hinge','With the thighs supported, the torso pivots at the hips. Glutes and hamstrings slow the downward arc.',
      'Extend','The glutes and hamstrings extend the hips while the back extensors hold the trunk in line.'),
    {yaw:61,elevation:14,tags:'hyperextension roman chair good morning hinge lumbar back'},[
      v('extension-chair','45° chair','The thighs rest against the pads and the ankles stay fixed. The hips move while the spine keeps a similar shape.',{pair:'dead-romanian'}),
      v('extension-machine','Seated','The pelvis stays on the seat and the back presses into a pad. More of the visible movement comes from the trunk.',{
        equipment:'Machine',pair:'extension-chair',angle:'trunk',roles:map('erectors','ql','abs glutes'),
        phases:cue('Extend','The back muscles straighten the trunk against the moving pad.','Return','The back extensors control the forward curl as the pad follows the torso.')}),
    ])
}
