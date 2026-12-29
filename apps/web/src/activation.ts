import type {Exercise} from './catalog'
import {labels} from './extras.ts'

export const areas=[...labels,'ساعد','گردن','داخل ران','بیرون ران']
const index:Record<string,number>={chest:0,shoulders:1,triceps:2,abdominals:3,'middle back':4,lats:4,
  'lower back':4,traps:4,biceps:5,quadriceps:6,hamstrings:7,glutes:8,calves:9,forearms:10,neck:11,adductors:12,abductors:13}
export function activation(x:Exercise){
  function result(main:number[],other:number[]=[],estimated=true){
    const primary=[...new Set(main.filter(i=>areas[i]))]
    const secondary=[...new Set(other.filter(i=>areas[i]&&!primary.includes(i)))]
    return {primary,secondary,estimated}
  }
  if(x.primary?.length)return result(x.primary.map(k=>index[k]!),x.secondary?.map(k=>index[k]!),false)
  const n=x.name.toLowerCase().replace(/[-_]/g,' ')
  const match=(exp:RegExp)=>exp.test(n)
  if(match(/apple health|google fit|other sports|gym workout|home training|cardio workout/))return result([])
  if(match(/calf|calves|tibialis|peroneal|foot arch/))return result([9])
  if(match(/inner thigh|adduct|butterfly stretch|frog stretch|side split/))return result([12])
  if(match(/hip abduction|outer thigh|clamshell|lateral walk|fire hydrant/))return result([13],[8])
  if(match(/hamstring|leg curl|nordic curl|stiff leg|romanian deadlift|good ?morning/))return result([7],match(/stretch|roll|massage|curl/)?[]:[8,4])
  if(match(/deadlift|kettlebell swing|pull through|reverse hyper/))return result([8,7],[4,6,3])
  if(match(/glute|hip thrust|hip extension|hip bridge|donkey kick|rear kick|kick back machine/))return result([8],[7])
  if(match(/leg extension|quadriceps|rectus femoris/))return result([6])
  if(match(/squat|lunge|leg press|hack press|step up|wall sit|sit down and stand/))return result([6,8],[7,9,3])
  if(match(/shrug/))return result([4],[10])
  if(match(/rear delt|reverse fly|reverse pec|face pull/))return result([1,4])
  if(match(/chin up|pull up|pulldown|pull down|rowing|\brow\b/)&&!match(/upright|straight arm|arm pulldown|prone|lying/))return result([4],[5,1,10])
  if(match(/push ?up|bench press|chest press|\bdips?\b/)){
    if(x.part==='triceps'||match(/diamond|close grip/))return result([2],[0,1])
    if(x.part==='shoulder'||match(/pike|handstand/))return result([1],[2,3])
    return result([0],[1,2])
  }
  if(match(/shoulder press|overhead press|arnold press|push press/))return result([1],[2,4])
  if(match(/stretch|massage|foam roll/)){
    if(match(/chest|pec /))return result([0])
    if(match(/tricep/))return result([2])
    if(match(/bicep/))return result([5])
    if(match(/neck/))return result([11])
    if(match(/hip flexor/))return result([6])
    if(match(/shoulder/))return result([1])
    if(match(/toe touch/))return result([7])
  }
  switch(x.part){
    case 'chest':return result([0],[1])
    case 'biceps':return result([5],[10])
    case 'triceps':return result([2])
    case 'core':return result([3],match(/plank|mountain climber|ab wheel/)?[1,8]:[])
    case 'back':case 'lower_back':return result([4],match(/extension|superman/)?[8,7]:[])
    case 'leg':return result([6,8],[7])
    case 'shoulder':return result([1],match(/raise|upright row/)?[4]:[])
    case 'forearm':return result([10])
    case 'neck':return result([11])
    case 'cardio':case 'sports':
      if(match(/climbing|swim|surf|pole dance/)&&!match(/mountain|stairs/))return result([4,1],[5,3])
      if(match(/rotation|dance|yoga|pilates|hula hoop|twist|woodchopper|elbow to knee|ankle touch|tai chi/))return result([3],[8])
      if(match(/boxing|tennis|squash|badminton|golf|baseball|battle rope|pickle|ping pong|bowling|kendo|billiard|driving range/))return result([1,3],[10,6])
      if(match(/jump rope|pogo/))return result([9],[1,10])
      if(match(/burpee|devil press/))return result([6,0],[1,2,8,3])
      return result([6,8],[7,9])
    default:return result([])
  }
}
