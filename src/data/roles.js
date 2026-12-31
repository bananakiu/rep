import {variationJobs} from './variation-jobs.js'
import {roleDefinition} from './muscles.js'
import {roleOf} from './exercises.js'

// Describe a movement's mechanics separately from observations about electrical
// signals. Share an explanation only where the same action actually applies.
const actions={}
function add(ids,entries) {
  for(const id of ids.split(' '))actions[id]={...actions[id],...entries}
}

add('bench push', {
  chest:'Brings the upper arms across the chest during the press. On the way down, it slows the arms as they open.',
  upperChest:'Pulls the upper arms inward and forward. The collarbone fibers can help with both parts of a diagonal pressing path.',
  triceps:'Straightens the elbows on the press and controls how quickly they bend on the descent.',
  frontDelt:'Helps lift the upper arms in front of the torso as the elbows straighten.',
  serratus:'Guides the shoulder blades forward around the ribs during the push.',
})
add('bench', {
  midTrap:'Holds the shoulder blades against the pad as the weight moves above the chest.',
  grip:'Keeps the bar or handles seated in the palms while the wrists stay over the forearms.',
})
add('bench-close',{
  triceps:'With the hands closer, the elbows have farther to straighten in this model. The triceps supply that turning force.',
})
add('bench-30 bench-45 bench-60 bench-db-45',{
  upperChest:'The incline adds shoulder flexion to bringing the arms together. The upper pec fibers can help with both.',
  frontDelt:'As the pad tilts up, the upper arms lift farther in front of the torso. The front delts produce this part of the press.',
})
add('bench-db bench-db-45',{
  upperTrap:'Helps steady the shoulder girdle as each arm guides a separate weight.',
})
add('bench-decline',{
  chest:'The middle and lower pec fibers bring the upper arms inward on a path that angles slightly toward the hips relative to the torso.',
})
add('bench-fly', {
  triceps:'Helps hold a small elbow bend as the arms sweep inward. There is very little active straightening of the elbow in this fly.',
  biceps:'Helps hold the elbow angle against the pull of the dumbbell while the upper arm opens.',
  chest:'The pecs close the arc at the shoulders while the elbow angle changes very little.',
})
add('push-plus',{serratus:'Once the elbows are straight, the shoulder blades keep moving around the ribs. This last reach lifts the torso a little farther.'})
add('push core inverted',{
  abs:'Helps keep the ribs and pelvis aligned so the middle of the body does not drop between the supports.',
  glutes:'Hold the hips extended so the trunk and thighs can move or balance as a unit.',
})
add('press inverted',{
  frontDelt:'Helps lift the upper arm forward and overhead as the elbow moves away from the torso.',
  sideDelt:'Raises the upper arm out to the side as it travels overhead.',
  triceps:'Straightens the elbow to finish the upward push. It slows elbow bend on the return.',
})
add('press inverted raise jack shrug-wide',{
  upperTrap:'Raises the outer collarbone and contributes to upward rotation of the shoulder blade.',
  lowTrap:'Draws the inner part of the shoulder blade down to help turn the socket upward as the arm rises.',
  serratus:'Pulls the lower tip of the shoulder blade around the rib cage as the arm rises.',
})
add('press',{rearDelt:'Helps steady the upper arm and control its path behind the load.'})
add('inverted',{wrists:'Work with the wrist flexors to stabilize the hands against the floor.'})
add('pull pulldown',{
  lats:'Draw the upper arms down from overhead toward the ribs. On the return, they control how fast the arms reach up again.',
  teres:'Works with the lats to bring the raised upper arm back down toward the body.',
  chest:'The lower pec fibers can bring a raised arm down in front of the torso. This is one reason chest activity can appear in a pull.',
  lowTrap:'Controls the shoulder blade as the shoulders move down away from the ears.',
})
add('pull pulldown row',{
  biceps:'Flexes the elbow while the upper arm moves down or back. It also helps hold the forearm palm-up in an underhand pull.',
  brachialis:'Pulls on the forearm to bend the elbow. It can keep doing that whether the palm faces toward or away from you.',
  brachioradialis:'Helps bend the elbow as the hand and shoulder move toward each other.',
  midTrap:'Draws the shoulder blades toward the spine and checks their forward movement on the return.',
})
add('row',{
  lats:'Draw the upper arms back toward the hips. A close elbow path makes that action particularly clear.',
  rhomboids:'Bring the shoulder blades closer to the spine as the elbows travel back.',
  rearDelt:'Pulls the upper arms behind the torso. Wide elbows give it a larger outward sweep to control.',
  sideDelt:'Helps hold the elbows out to the sides against the pull of the handle.',
  erectors:'Keep the torso from pitching forward as the arms pull against the load.',
  lowTrap:'Helps stabilize the shoulder blades as they draw together.',
})
add('raise',{
  sideDelt:'Lifts the upper arm away from the body. The weight has a longer lever as the arm approaches horizontal.',
  frontDelt:'Lifts the upper arm in front of the chest as the weight moves away from the thighs.',
  triceps:'Helps keep the elbow angle steady while the shoulder moves the weight.',
  biceps:'Keeps the elbow bent so the weight stays closer to the shoulder.',
})
add('curl db-curl',{
  biceps:'Brings the forearm toward the upper arm. The biceps can also keep the palm facing up under load.',
  brachialis:'Bends the elbow by pulling on the ulna. The palm can turn without changing its attachment to that bone.',
  brachioradialis:'Helps pull the forearm up through the curl and slow the weight on the return.',
  frontDelt:'Helps steady the upper arm while the elbow bends and straightens.',
  wrists:'Resist the pull of the handle on the wrist as the finger flexors tighten around it.',
})
add('db-curl-incline',{biceps:'The arm hangs behind the reclined trunk, so the biceps begin longer at the shoulder before bending the elbow.'})
add('db-curl-preacher',{biceps:'The pad puts the shoulder in flexion. The elbow flexors resist a long lever early as the forearm approaches horizontal.'})
add('curl-reverse',{biceps:'Still bends the elbow with the palm down. The arm position changes how the tendon pulls on the radius.'})
add('tri',{
  triceps:'All three heads pull on the ulna to straighten the elbow. The arms stay by the sides, keeping the long head shorter at the shoulder.',
})
add('tri-overhead',{triceps:'The long head crosses the shoulder. Lifting the upper arm lengthens it before it joins the other two heads in straightening the elbow.'})
add('dip',{
  triceps:'Extends the elbow to push the body away from the supports.',
  chest:'Helps bring the upper arm forward from behind the trunk as the body rises.',
  frontDelt:'Draws the upper arm forward out of shoulder extension as the body rises between the hands.',
})
add('fly',{
  rearDelt:'Moves the raised upper arms outward from in front of the chest. The elbow bend stays nearly fixed.',
  cuff:'Keeps the upper arm centered. Infraspinatus, part of this group, can also turn the arm outward.',
  midTrap:'Draws the shoulder blades toward the spine as the arms open.',
  rhomboids:'Support the shoulder blades and help bring them together as the arms move apart.',
})
add('shrug',{
  upperTrap:'Lifts the outer end of each collarbone. The shoulders rise even though the elbows barely change angle.',
  midTrap:'Controls forward drift of the shoulder blades as they rise.',
  sideDelt:'Keeps the upper arms lifted away from the sides during the shrug.',
})
add('squat dead split lunge leg-press',{
  quads:'Straighten the knees against the load. On the way down, they work while lengthening to slow knee bend.',
  glutes:'Straighten the hips to drive the movement. They also brake hip flexion as the hips and knees bend.',
  rectus:'Helps straighten the knee. It also crosses the hip, so simultaneous hip and knee movement can offset changes in its length.',
  magnus:'The back portion helps extend the hip, especially from a bent position. Other fibers help control the thigh’s direction.',
  adductors:'Help keep the thighs tracking toward the feet while the hip and knee angles change.',
  soleus:'Helps control the shin as it tips forward over the foot and the ankle bends.',
  gluteSide:'Keep the pelvis steady and help control inward movement of the knees.',
  erectors:'Resist the load pulling the torso into a rounded position. The greater the forward reach, the longer the lever on the trunk.',
})
add('squat',{
  hams:'These muscles cross both the hip and knee. They help stabilize the legs while both joints move at once.',
  biceps:'Keep the elbows bent to support the weight close to the chest.',
})
add('dead extension-chair',{
  hams:'Lengthen as the hip bends, then pull on the pelvis to straighten the hip. A small knee bend leaves them relatively long.',
  glutes:'Control the forward hinge and then extend the hips to bring the torso and thighs back into line.',
  lats:'Help keep the bar close to the legs by drawing the upper arms toward the torso.',
})
add('dead-romanian',{quads:'The knee angle changes very little, so the quads mainly help maintain the small bend.'})
add('lunge split',{
  glutes:'Extend the lead hip as the body rises. A forward trunk lean moves more torso weight in front of this joint.',
  hams:'Help the glutes extend the lead hip and control the knee as the body lowers.',
  gluteSide:'Resist the pelvis dropping or shifting away from the front foot as weight transfers to that leg.',
})
add('bridge',{
  glutes:'Extend the hips to lift the pelvis away from the floor. They slow the pelvis as it comes back down.',
  hams:'Pull from the back of the thigh to help raise the hips while the supporting foot stays in place.',
  magnus:'The back fibers help the glutes straighten the hips as the pelvis rises.',
  gluteSide:'Keep the pelvis level, especially when only one foot supports it.',
})
add('bridge-close',{hams:'Bringing the heel in bends the knee farther. This shortens the hamstrings at the knee before the hip starts to rise.'})
add('legext',{
  rectus:'Extends the knee against the roller. Reclining the backrest opens the hip and lengthens this muscle at the top of the thigh.',
  quads:'Straighten the knee against the roller. The vasti do not cross the hip, so moving the seat back does not directly lengthen them.',
})
add('legcurl',{
  hams:'Bend the knee against the roller. Hip flexion in a seated curl starts these muscles longer than in a lying curl.',
  shortHam:'Bends the knee like the long head but does not cross the hip. Changing the hip position has little direct effect on its length.',
  gastro:'Crosses the back of the knee as well as the ankle, so it can help pull the heel toward the thigh.',
})
add('calf',{
  gastro:'Pulls the heel upward through the Achilles tendon. Bending the knee shortens this muscle at its upper end.',
  soleus:'Lifts the heel through the Achilles tendon. It starts below the knee and stays involved with the knee straight or bent.',
  tibialis:'Helps control the ankle and foot position as the heel changes height.',
})
add('abduct',{
  gluteSide:'Moves the thigh away from the midline and helps keep the pelvis from tipping with the leg.',
  tfl:'Helps draw the thigh away from the other leg, with leverage that depends on hip position.',
  rotators:'Turn the thigh outward to open the top knee while the heels stay close.',
})
add('leg-raise',{
  hipFlexors:'Pull the thigh toward the trunk. The longer the leg extends away from the hip, the more leverage its weight can have.',
  rectus:'Helps lift the thigh and keep the knee extended. It is the only quadriceps muscle that also crosses the hip.',
  abs:'Help control the pelvis and resist arching as the legs move. The hip flexors produce the main thigh motion.',
  quads:'Hold the knee nearly straight while the hip moves the leg.',
  tfl:'Assists hip flexion, especially as the thigh moves forward from resting beside the torso.',
})
add('extension-machine',{erectors:'Straighten the spine against the moving back pad while the seat and thigh pad support the pelvis.'})
add('crunch',{
  abs:'Pull the ribs toward the pelvis to lift the shoulder blades, then slow the trunk on the way down.',
  obliques:'When both sides work together they help curl the rib cage toward the pelvis.',
})
add('plank plank-knee plank-side',{
  serratus:'Helps keep the chest lifted clear of the floor by pressing the supporting forearm into the ground.',
  obliques:'Resist twisting and side bending as the weight of the trunk pulls down between the supports.',
  ql:'Holds the waist off the ground by resisting sideways bending under the weight of the pelvis.',
})
add('side-bend',{
  ql:'Draws the lower ribs toward the pelvis on one side of the waist. Its role alternates as the body changes sides.',
  obliques:'Help bend the ribs to the side and control the return to upright.',
})
add('jack',{
  sideDelt:'Raises the upper arms out to the sides as the feet move apart.',
  gluteSide:'Moves the thighs apart in the air and helps keep the hips steady on landing.',
  quads:'Extend the knees at takeoff and control knee bend as the feet land.',
  soleus:'Helps push the forefoot into the ground for takeoff and checks the ankle bend on landing.',
  gastro:'Helps drive the heel up at takeoff and control the ankle as the feet land.',
  adductors:'Bring the thighs back toward the midline as the feet come together.',
})

add('inverted raise',{upperChest:'The collarbone fibers assist shoulder flexion as the upper arm rises in front of the chest.'})
add('row',{
  teres:'Helps the lats move the upper arm behind the torso as the elbow pulls back.',
  upperTrap:'Helps control the elevated shoulder blades when the elbows travel away from the sides.',
  glutes:'Keep the hips steady while the arm and shoulder movements pull on the trunk.',
  hams:'Help hold the hip angle so the row can occur at the upper body.',
})
add('row-inverted',{
  erectors:'Help maintain the trunk position as the chest rises toward the bar and the heels stay planted.',
})
add('row-seal row-seal-top row-seal-bottom',{
  abs:'Help steady the trunk on the pad as the bar moves beneath it. The bench supports the weight of the torso.',
})
add('row-seal-top',{
  lats:'Finish drawing the upper arms toward and then behind the torso. The elbows stay flexed as the bar works near the pad.',
})
add('row-seal-bottom',{
  lats:'Start the pull with the arms reaching down. The bar stops halfway up, before the upper arms travel behind the torso.',
})
add('tri-overhead',{
  serratus:'Helps hold the shoulder blades rotated upward while the upper arms stay near the head.',
  upperTrap:'Helps support the elevated shoulder position as the elbows move.',
})
add('squat',{frontDelt:'Helps maintain the position of the upper arm in front of the torso under the load.'})
add('dead',{
  upperTrap:'Helps support the shoulder girdle against the downward pull of the bar.',
  gastro:'Helps maintain contact through the forefoot as the knees and hips extend.',
  tibialis:'Helps control the angle between the shin and the foot, especially as the knees travel forward.',
})
add('core',{
  quads:'Keep the knees extended so the legs can act as long supports between the toes and hips.',
  frontDelt:'Helps stabilize the upper arm as load passes through the supporting forearm.',
  gluteSide:'Controls the pelvis from the side to limit sagging or rotation.',
  erectors:'Help the trunk stay aligned as gravity pulls the waist sideways.',
})
add('jack',{glutes:'Help extend the hips during the push off the floor and control hip flexion on landing.'})
add('dip',{
  upperChest:'Assists the front delts as the upper arm moves forward from behind the trunk.',
  serratus:'Helps keep the shoulder blades against the rib cage as the hands support the body.',
  lowTrap:'Helps control shoulder-blade position as the torso moves between the supports.',
  wrists:'Help stabilize the hands against the bench while the elbows bend and straighten.',
  biceps:'Helps stabilize the elbow and shoulder as the rings move independently.',
})
add('fly',{triceps:'Hold the slight elbow bend nearly constant so the sweep comes from the shoulders.'})
add('leg-press',{hams:'Help control the hip and knee as the sled approaches the seat and moves away again.'})
add('abduct',{
  glutes:'Upper glute max fibers help move the thigh out to the side and turn it outward.',
  ql:'Helps hold the waist steady while the upper leg lifts.',
  quads:'Keep the upper knee straight while the hip raises the leg.',
})
add('leg-raise',{
  lats:'Help stabilize the shoulders against the pull of body weight on the fixed bar.',
  hams:'Bend the knees to bring the feet closer to the hips and keep the lever short.',
})
add('extension',{
  magnus:'Helps extend the hips to bring the torso out of the forward hinge.',
  gluteSide:'Helps keep the hips level against the support pads during the hinge.',
  ql:'Both sides help straighten and support the lower trunk against the pad.',
  glutes:'Help keep the pelvis steady against the seat as the upper back moves.',
})

const support={
  grip:'The finger flexors keep the hands closed around the support as the rest of the arm moves.',
  cuff:'The cuff muscles share the job of keeping the upper arm centered in the shoulder socket under load.',
  abs:'Help keep the rib cage and pelvis aligned against the pull of the load.',
  obliques:'Help limit unwanted trunk rotation and side bending.',
  deepCore:'Helps tension the abdominal wall so the pelvis and ribs stay controlled.',
  erectors:'Help preserve the trunk position while the load acts in front of the spine.',
}
export function jobFor(move,key) {
  const role=roleOf(move,key)
  if(!role)return null
  return variationJobs[move.id]?.[key] || actions[move.id]?.[key] || actions[move.family]?.[key] ||
    (role==='brace'&&support[key]) || roleDefinition[role]
}
