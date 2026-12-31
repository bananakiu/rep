// What the setup changes at a particular muscle. These explanations describe
// the model. Measured outcomes and caveats live in the study and pair records.
export const variationJobs={
  'bench-30':{
    upperChest:'The collarbone fibers help with two parts of this press. The upper arm moves inward across the ribs and forward relative to the inclined torso.',
    chest:'The arms still come across the chest as the bar rises. Tilting the pad adds a forward lift to that inward sweep.',
    triceps:'The triceps straighten the elbows to raise the bar. The incline changes the shoulder path while the triceps keep this same job.',
    frontDelt:'The front delts help lift the upper arms forward while the pecs draw them inward.',
  },
  'bench-45':{
    upperChest:'As the bench gets steeper, these fibers help bring the upper arms up in front of the chest alongside the front delts.',
    chest:'The middle and lower fibers still help close the arms. The steeper pressing path also requires more forward arm lift.',
  },
  'bench-60':{
    upperChest:'The collarbone fibers assist the forward lift of the upper arms. At this steep angle the line of the press is closer to overhead.',
    frontDelt:'The bar rises almost along the torso. Lifting the upper arms toward the head is a major part of this press.',
    chest:'The elbow path still brings the arms inward, but there is less of a sweep across the torso than on a flat bench.',
    triceps:'The triceps finish the near-overhead press by straightening the elbows while the front delts lift the arms.',
  },
  'bench-wide':{
    triceps:'The hands stay farther apart and the elbows bend less in this version. The triceps straighten them through a shorter arc.',
  },
  'bench-db-45':{
    upperTrap:'The shoulder girdle supports two separate weights while the upper arms lift farther in front of the inclined torso.',
  },
  'push-narrow':{
    chest:'With the hands together, the pecs still draw the upper arms toward the midline as the torso moves away from the floor.',
    triceps:'Straighten the elbows from a tucked position while the hands stay fixed close together under the chest.',
  },
  'push-wide':{
    chest:'The upper arms open farther to the sides on the way down. The pecs reverse that movement to push the torso away from the floor.',
    triceps:'The elbows start wider and move through a smaller bend in this model. The triceps still extend them against body weight.',
  },
  'chin-up':{
    biceps:'The palms face you. The biceps bend the elbows as you rise and help keep the forearms turned palm-up.',
    chest:'The lower pec fibers can bring an arm down from overhead. Here the elbows come forward and then down beside the ribs.',
    lowTrap:'Help steady the shoulder blades as the elbows travel down in front of the torso.',
  },
  'pull-up':{
    biceps:'Bend the elbows as the body rises, even though the palms face away. The brachialis and brachioradialis share this work.',
    lowTrap:'Draw the inner ends of the shoulder blades down as the upper arms move from overhead toward the sides.',
    midTrap:'Help the shoulder blades move toward the spine as the elbows descend outside the ribs.',
  },
  'pulldown-under':{
    lats:'The palms face the torso and the elbows come down in front. The lats bring the upper arms toward the sides of the rib cage.',
  },
  'pulldown-wide':{
    lats:'With the hands far apart, the lats draw the upper arms down from the sides toward the ribs.',
  },
  'row-close':{
    lats:'Pull the elbows back toward the hips while the close handle keeps the upper arms near the ribs.',
    midTrap:'Draw the shoulder blades together as the narrow handle approaches the trunk.',
    lowTrap:'Help control the height and angle of the shoulder blades while the elbows pass beside the torso.',
  },
  'row-wide':{
    lats:'Help bring the upper arms back. As the elbows flare, the rear delts share more of the outward sweep.',
    midTrap:'Draw the shoulder blades toward the spine as the elbows spread and the wide bar approaches the chest.',
    lowTrap:'Steady the lower part of each shoulder blade while the upper arm travels back at a wider angle.',
  },
  'row-inverted':{
    lats:'With the hands fixed, the lats pull the trunk toward the bar as the upper arms come alongside the body.',
  },
  'row-seal-top':{
    midTrap:'Draw the shoulder blades together near the finish. They start the next pull before the blades have fully spread.',
    biceps:'The elbows stay partly bent. The biceps finish the bend and control the short return toward the middle of the range.',
    rearDelt:'Finishes the backward sweep of the upper arm, taking the elbow behind the line of the torso.',
  },
  'press-db':{
    frontDelt:'Each shoulder lifts its own weight. The upper arms move forward and up as the dumbbells converge overhead.',
    sideDelt:'The side delts raise the upper arms out to the sides while the standing body balances two separate weights.',
    rearDelt:'Helps keep each upper arm on its path as the shoulder and the standing trunk steady two free weights.',
    triceps:'Extend the elbows as the hands move toward each other overhead. Each arm controls its own finish.',
  },
  'press-seat-bar':{
    frontDelt:'Lifts the upper arms in front of the supported torso. Both hands travel together on a single bar.',
    rearDelt:'Helps stabilize the upper arm on a shared bar path while the back pad steadies the torso.',
  },
  'raise-bent':{
    sideDelt:'Lifts the upper arm out to the side. Bending the elbow brings the weight closer to the shoulder and shortens its lever.',
  },
  'curl-palms':{
    biceps:'The palms stay up as the elbows bend. The biceps both lift the forearms and help hold that palm-up position.',
    brachioradialis:'Bends the elbow alongside the biceps while the hands hold an underhand grip on the bar.',
    frontDelt:'Steadies the upper arm against the forward pull of the cable as the palms stay up.',
  },
  'curl-hammer':{
    biceps:'Flexes the elbow while the palms face each other. The rope lets the forearms stay in this middle position.',
    brachioradialis:'Helps bend the elbow from a thumb-up grip. The forearm stays midway between palm-up and palm-down.',
    frontDelt:'Holds each upper arm near the torso as the two sides of the rope rise independently.',
  },
  'db-curl-preacher':{
    brachialis:'Pulls on the ulna while the pad steadies the upper arm. The forearm reaches horizontal early, increasing the lever on the elbow at that point.',
    brachioradialis:'Helps bend the elbow as the forearm lifts away from the sloped pad. It also slows the return toward a straighter arm.',
  },
  'dip-bench':{
    triceps:'Straighten the elbows to lift the hips while the hands remain on the edge behind the torso. The feet share the load.',
  },
  'dip-bar':{
    triceps:'Extend both elbows to raise the suspended body between two fixed, parallel bars.',
  },
  'dip-ring':{
    triceps:'Extend the elbows to raise the body while each hand also has to control a moving support.',
  },
  'fly-neutral':{
    rearDelt:'Pulls the upper arms out and back as the palms face each other. The handles follow an arc with little elbow motion.',
    cuff:'Helps center the shoulder as the arms open. The study sampled the infraspinatus, which can turn the upper arm outward.',
  },

  'squat-body':{
    erectors:'Hold the shape of the trunk while the arms reach forward to balance the hips moving back. There is no bar on the shoulders.',
    abs:'Help hold the ribs over the pelvis as the body balances between the feet without an external load.',
  },
  'squat-back':{
    erectors:'Resist the forward bending effect of the torso and the bar on the upper back as the hips move behind the feet.',
    abs:'Brace the trunk under the bar to help the rib cage and pelvis rise together.',
  },
  'squat-full':{
    glutes:'The hip bends farther at the bottom. The glute max brakes that deeper descent and extends the hip through a longer return to standing.',
  },
  'squat-half':{
    glutes:'The hip reverses higher in the descent. The glutes work through a shorter range of hip extension on the way up.',
  },
  'squat-goblet':{
    quads:'Brake the knees as they bend and straighten them as the weight at the chest rises with the body.',
  },
  'squat-landmine':{
    quads:'Straighten the knees as the loaded end of the bar rises along an arc around the floor anchor.',
  },
  'dead-romanian':{
    glutes:'The knees keep a small bend. The hips travel back and the glutes extend them to bring the bar up along the thighs.',
    hams:'With little change in knee bend, the hamstrings lengthen as the hips move back. They extend the hips to return the bar to thigh height.',
  },
  'dead-sumo':{
    quads:'Straighten the knees from a wide, turned-out stance as the bar moves up between the legs.',
    tibialis:'Helps steady the shin over a turned-out foot as the knee travels outward during the descent.',
    gastro:'Crosses the knee and ankle and helps steady the ankle as the knees extend over widely spaced feet.',
  },
  'lunge-static':{
    glutes:'Extend the front hip to lift the pelvis. Both feet stay planted so the front leg can reverse the movement in place.',
    rectus:'Helps straighten the front knee as the body rises between fixed feet. It spans both the hip and the knee.',
  },
  'lunge-forward':{
    glutes:'Help the front hip absorb the step, then extend it to push the body back toward the starting position.',
  },
  'lunge-lean':{
    glutes:'The torso reaches farther ahead of the lead hip. The glutes resist that forward rotation and reverse it as you rise.',
  },
  'split-lean':{
    glutes:'With the rear foot elevated, the lead hip supports a forward-leaning trunk. The glutes brake that hinge and straighten the hip.',
    hams:'Help control the deeper bend at the lead hip and pull the pelvis back over the thigh on the way up.',
    rectus:'Assists knee extension on the front leg. Leaning over that thigh changes its position at the hip as the knee straightens.',
  },
  'bridge-single':{
    glutes:'The planted leg extends its hip to lift the pelvis while the opposite foot stays off the floor.',
  },
  'legext-seat':{
    rectus:'The upright backrest keeps the hip bent. Rectus femoris starts shorter at the hip and straightens the knee against the roller.',
  },
  'legcurl-seat':{
    hams:'Sitting bends the hip, lengthening the three hamstring muscles that cross it. They start long before pulling the roller down and back.',
    shortHam:'The short head begins on the thigh bone. Bending the hip to sit leaves its length mainly dependent on knee angle.',
  },
  'legcurl-prone':{
    hams:'Lying flat keeps the hip open, shortening these muscles at the hip relative to sitting. They bend the knee to raise the roller.',
    shortHam:'Pulls the lower leg toward the thigh as the heel lifts. Lying face down does not stretch this muscle across the hip because it crosses only the knee.',
  },
  'calf-stand':{
    gastro:'This calf muscle crosses the knee and ankle. Keeping the knee nearly straight lets it start long at the knee as the heel lowers.',
    soleus:'The soleus pulls through the Achilles tendon to lift the heel. Its attachments are below the knee, so a straight knee does not stretch it there.',
  },
  'calf-seat':{
    gastro:'Bending the knee brings its attachments closer together before the heel rises. It can still assist the soleus at the ankle.',
    soleus:'The soleus starts below the knee. It can still lift the heel against the thigh pad with the knee bent, while the gastrocnemius starts shorter.',
  },
  'abduct-side':{
    gluteSide:'Lift the top leg away from the lower one. A straight knee holds much of the leg’s weight far from the hip.',
    tfl:'Assists the side glutes in lifting the straight leg away from the body against gravity.',
  },
  'abduct-clam':{
    gluteSide:'Help separate the knees while the hips and knees stay bent. The upper thigh also rotates outward as the heels touch.',
    tfl:'Can help move the thigh away from the midline while the deeper hip rotators supply the outward turn.',
  },
  'legraise-both':{
    abs:'Help prevent the pelvis tipping forward as both legs move. The weight of two straight legs pulls on the pelvis through the hip flexors.',
  },
  'legpress-wide':{
    quads:'Straighten the knees as the sled moves away. The knees travel in the wider tracks set by the foot position.',
    rectus:'Assists knee extension from the wider stance. The thigh also moves away from the trunk as the sled rises.',
  },
  'legpress-out':{
    quads:'The knees follow the outward direction of the feet. The quads still extend the knees against the sled.',
    rectus:'Helps extend the knees as they track over the turned-out feet. It also crosses the hips, which open during the press.',
  },
}
