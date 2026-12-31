import {technique} from './technique.ts'
import type {Exercise} from './catalog'
import {patterns} from './patterns.ts'

// English pattern summaries for external entries without a verified English
// step list. Never replace the detailed instructions saved with the catalog.
const cues:Record<string,string>={
  cycle:'Set the saddle to a comfortable height before riding. Start at an easy resistance and maintain a smooth cadence.',
  stride:'Start at an easy pace. Take controlled steps with a steady rhythm.',
  box:'Keep a balanced stance and return the hands to guard between strikes.',
  cardio:'Begin at an easy pace. Build a steady rhythm you can sustain and slow down gradually.',
  treadmill:'Check the safety stop before stepping on. Start at a walk and adjust speed gradually. Slow the belt before stepping off.',
  shrug:'Lift the shoulders toward your ears without rolling them. Lower them slowly.',
  adduct:'Draw the working leg toward your midline with a steady pelvis. Return slowly.',
  dip:'Support your weight with stable shoulders. Bend the elbows within a controlled range and press back up.',
  wrist:'Support the forearms and keep them still while moving at the wrists. Avoid forcing the end range.',
  power:'Practice the sequence without load before adding resistance. Reset your balance between repetitions. Use hands-on coaching for unfamiliar technical lifts.',
  invert:'Practice only with appropriate supervision and a safe exit. Do not attempt an unfamiliar inversion from a diagram.',
  dog:'Press through your hands and lift your hips back and up. Keep your knees soft and lengthen your spine.',
  suspended:'Keep the shoulders engaged and avoid swinging. Lower under control before releasing your grip.',
  hold:'Set a stable position you can maintain while breathing normally. End the hold when alignment starts to change.',
  stepUp:'Place the whole lead foot on a stable step. Drive up through that foot and step down with control.',
  row:'Draw your elbows back toward your ribs. Let your arms lengthen under control.',
  bentRow:'Hinge at the hips and brace your trunk. Draw the load toward your ribs without swinging.',
  rear:'Move the upper arms apart and gently draw the shoulder blades together. Avoid shrugging.',
  pull:'Draw your elbows down toward your sides. Let your arms lengthen without swinging.',
  pullover:'Move your arms through a controlled arc from the shoulders. Keep the ribs steady.',
  curl:'Bend the elbows without swinging your torso. Lower slowly.',
  triceps:'Keep the upper arms steady as you straighten and bend the elbows.',
  press:'Press upward with your ribs stacked over the pelvis. Lower slowly.',
  chest:'Press away from your chest with wrists aligned over forearms. Return under control.',
  raise:'Lift your arms through a comfortable arc without using momentum. Lower slowly.',
  fly:'Bring your arms together in an arc with elbows slightly bent. Open slowly.',
  pushup:'Brace your trunk and bend your elbows to lower your chest. Press the support away.',
  plank:'Maintain a steady trunk as you support your weight. Keep breathing.',
  squat:'Bend your hips and knees together. Keep your feet planted and push the floor away to stand.',
  hinge:'Move your hips back with soft knees. Keep your spine steady as you extend the hips.',
  lunge:'Use a stable split stance. Bend your knees, then push through the front foot to return.',
  legPress:'Keep your pelvis supported. Bend the knees under control and press without snapping them straight.',
  extend:'Line up your knees with the pivot if using a machine. Extend the knees and return slowly.',
  legCurl:'Bend your knees against resistance without lifting your hips. Return slowly.',
  bridge:'Brace your trunk and lift your hips by squeezing your glutes. Avoid arching your back.',
  calf:'Raise your heels with the balls of your feet planted. Lower without bouncing.',
  kick:'Move the working leg back from the hip without twisting your pelvis.',
  side:'Move the working leg away from the midline without rolling the pelvis.',
  crunch:'Bring ribs and pelvis closer without pulling on the neck. Uncurl slowly.',
  legs:'Brace your trunk and move the legs only as far as you can control the pelvis.',
  twist:'Use a comfortable rotation range and avoid forcing the lower back.',
  rotate:'Keep the elbow steady and rotate from the shoulder without twisting your trunk.',
  step:'Transfer weight to the supporting foot. Lift the opposite knee with control and return.',
  climb:'Alternate sides smoothly while keeping the trunk stable.',
  fold:'Reach forward within a comfortable range. Avoid bouncing.',
  bend:'Move through a small controlled range without forcing the end position.',
  back:'Lengthen through the spine. Return to neutral without forcing the lower back.',
  overhead:'Keep your ribs steady. Move the arms overhead only within a comfortable range.',
  squeeze:'Move the shoulder blades gently toward each other and release.',
  stretch:'Ease into a mild stretch without bouncing. Breathe steadily and release slowly.',
  massage:'Use gentle pressure over soft tissue. Avoid direct pressure on joints or bony areas.',
  breath:'Breathe slowly and keep your neck and shoulders relaxed.',
  jump:'Bend your hips and knees to absorb the landing. Reset before the next jump.',
  thruster:'Drive through the legs and finish the press overhead. Reset under control.',
  drive:'Take short steady steps with a firm trunk and a secure grip.',
  stability:'Keep your trunk steady as the limbs move. Return to the starting position between sides.'
}
const matches:[RegExp,string][]=[
  [/triceps?-pushdown|tricep-extension|triceps-extension/,'triceps'],
  [/leg-press/,'legPress'],[/lateral-raise/,'raise'],[/leg-curl/,'legCurl'],
  [/treadmill/,'treadmill'],[/floor-calf/,'calf'],[/wrist|grip-machine/,'wrist'],[/hip-adduction/,'adduct'],
  [/foam-roll/,'massage'],[/shrug/,'shrug'],[/dips?$|dips-machine/,'dip'],[/back-extension|superman/,'back'],
  [/hyperextension|hip-extension|kick-back|donkey-kick|glute-machine/,'kick'],[/hip-abduction|side-kick|hydrant/,'side'],
  [/hipthrust/,'bridge'],[/chin-up|pulldown/,'pull'],[/pull-over|pullover/,'pullover'],[/upright-row|prone-.*raise|incline.*raise/,'raise'],
  [/reverse-cable-fly|face-pull/,'rear'],[/incline-press/,'chest'],[/arnold-press|strict-press|landmine-press|behind-neck-press/,'press'],
  [/step-up/,'stepUp'],[/running|bike|elliptical|step-machine|step-mill|stepper|rowing-machine|skips|jog|assault-run|bicycle|jum[pi].*rope|ski-erg|battle-rope/,'cardio'],
  [/jump|burpee|hop-tap/,'jump'],[/mountain-climb/,'climb'],[/t-bar-row|barbell-row|pendlay/,'bentRow'],[/row/,'row'],
  [/kickback/,'triceps'],[/hip-flexion|knee-up|knee-raise|knee-thrust/,'step'],[/side-bend/,'bend'],[/abdominal-machine|sit-up|v-up/,'crunch'],
  [/ab-wheel|hollow|wall-sit|planche|front-lever|single-leg-stand|v-sit/,'hold'],[/twist|woodchop|torso-rotation|upper-back-rotation|landmine-rotation/,'twist'],
  [/toes-to-bar|knees-to-elbow|hanging/,'suspended'],[/handstand/,'invert'],[/clean|snatch|swing|muscle-up|turkish|speed-pull/,'power'],
  [/thruster/,'thruster'],[/sled/,'drive'],[/downward-dog/,'dog'],[/nordic-curl/,'legCurl'],[/rack-pull|pull-through/,'hinge'],
  [/stretch|mobility/,'stretch'],[/hammer-curl|bicep|preacher|barbell-curl|dumbbell-curl/,'curl'],
  [/leg-curl/,'legCurl'],[/leg-extension/,'extend'],[/tricep|pushdown/,'triceps'],
  [/leg-press/,'legPress'],[/squat/,'squat'],[/lunge/,'lunge'],[/deadlift|good-morning/,'hinge'],
  [/calf-raise/,'calf'],[/hip-thrust|hip-bridge/,'bridge'],[/bird-dog|dead-bug/,'stability'],
  [/lateral-raise|front-raise/,'raise'],[/overhead-press|shoulder-press/,'press'],
  [/push-up|pushup/,'pushup'],[/chest-press|bench-press/,'chest'],
  [/reverse-fly|rear-delt/,'rear'],[/chest-fly|dumbbell-fly|crossover/,'fly'],
  [/bent-over-row/,'bentRow'],[/seated-row|dumbbell-row/,'row'],[/lat-pulldown|pull-up/,'pull'],
  [/crunch/,'crunch'],[/plank/,'plank'],[/leg-raise/,'legs'],[/walking|marching/,'step'],[/fly/,'fly'],[/curl/,'curl']
]
export function englishGuide(x:Exercise){
  if(x.reviewedGuide&&x.englishSteps)return x.englishSteps
  const custom=technique[String(x.id).replace(/^planfit:/,'')]
  if(custom)return custom.split('|')
  if(x.englishSteps?.length)return x.englishSteps
  const id=String(x.id).replace(/^planfit:/,'')
  if(id==='barbell-hip-thrust')return [
    'Support the lower shoulder blades on a stable bench. Place the padded bar across the hip crease.',
    'Hold the bar steady, plant both feet and brace your trunk.',
    'Drive through your feet until shoulders, hips and knees align. Lower with control.'
  ]
  const kind=patterns[id]==='activity'?'activity':/stretch/.test(id)?'stretch':
    /dips?$|grip-machine|wrist/.test(id)?matches.find(([rx])=>rx.test(id))?.[1]:
    patterns[id]??matches.find(([rx])=>rx.test(id))?.[1]
  if(kind==='activity')return ['This is an activity log category. Record the time spent on this activity. The animated icon does not demonstrate technique.']
  const cue=kind==='clean'?cues.power:kind&&cues[kind]
  const steps:string[]=[]
  if(/machine|hammer-strength/.test(id)){
    steps.push('Adjust the seat and supports before loading the machine. Check that the handles or pads allow a comfortable start and finish.')
  }else if(/cable/.test(id)){
    steps.push('Set the pulley height for this variation. Check the attachment lock and move into position with light cable tension.')
  }else if(/band/.test(id)){
    steps.push('Inspect the band and secure the anchor if used. Start with light tension and keep the band away from your face.')
  }else if(/trx/.test(id)){
    steps.push('Secure both suspension straps and check their length. Test your footing and the anchor before leaning into the straps.')
  }
  if(/incline.*bench-press|incline.*fly/.test(id))steps.push('Set the bench to an incline. Keep your upper back supported and your feet firmly planted.')
  else if(/bench-press/.test(id))steps.push('Set up with your shoulder blades supported on the bench. Check your grip and arrange safeties or a spotter before unracking.')
  else if(/preacher/.test(id))steps.push('Support the backs of your upper arms on the pad and keep them in contact throughout each repetition.')
  else if(/seated/.test(id))steps.push('Sit on a stable surface with your pelvis supported. Set your feet before moving.')
  else if(/standing/.test(id))steps.push('Stand with a balanced stance and keep your knees soft. Brace before moving.')
  if(/hammer-curl|neutral-grip/.test(id))steps.push('Keep a neutral grip with your palms facing each other and wrists aligned with your forearms.')
  else if(/reverse-curl|overhand/.test(id))steps.push('Use an overhand grip and keep the wrists straight.')
  else if(/underhand/.test(id))steps.push('Use a palms-up grip and keep your wrists aligned with your forearms.')
  if(kind==='stretch'){
    const focus=id.replace(/-?stretch.*$/,'').replaceAll('-',' ')
    if(focus)steps.push('Set up for the '+focus+' stretch shown in the guide. Move gradually until the target area feels a light pull.')
  }
  if(cue)steps.push(cue)
  if(/one-arm|one-leg|single-arm|single-leg|single-hand/.test(id))steps.push('Finish with control, reset your stance and repeat on the opposite side using the same comfortable range.')
  if(/pause-/.test(id))steps.push('Hold the pause without relaxing your brace or bouncing into the next phase.')
  if(/machine|cable/.test(id))steps.push('Guide the resistance back slowly. Let the stack or lever settle before releasing it.')
  else if(/barbell|dumbbell|kettlebell/.test(id))steps.push('Finish the repetition in a stable position before setting the weight down or returning it to the rack.')
  if(steps.length===1)steps.push('Keep breathing through the movement. Return to the starting position with control before repeating.')
  return steps
}
