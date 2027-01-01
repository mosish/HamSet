import {assistance,sessionReserve} from './coaching.ts'
import {rule,shoulderAction} from './coaching.ts'
import type {ExerciseKey as Key} from './catalog'
import type {Policy} from './compatibility'
import type {Work} from './migration'

export const floorCalf='hamset:floor-calf'
export const lower=(g:number)=>g>=6&&g<=9||g===12
export const priority=[6,0,7,4,8,1,12,2,5,11,10,9,3]
export const families:Record<string,string>={
  wristFlexion:'خم کردن مچ دست',wristExtension:'باز کردن مچ دست',
  abduction:'دور کردن ران',sideBend:'خم شدن به پهلو',rollout:'رول‌اوت شکم',
  uprightRow:'کول با کشش عمودی',pullover:'پول‌اور',legRaise:'بالا آوردن پاها',cardio:'هوازی',
  straightPull:'کشش دست صاف از بالا',twist:'چرخش نشستهٔ تنه',bicycle:'چرخش متناوب تنه',pike:'پرس با لگن بالا',splitSquat:'اسپلیت اسکوات',stepUp:'بالا رفتن از سکو',kneeRaise:'بالا آوردن زانو',rotation:'چرخش شانه',power:'توان',rear:'نشر خم',hammer:'جلو بازو چکشی',stability:'ثبات متناوب تنه',
  press:'پرس',fly:'فلای',squat:'اسکوات',legPress:'پرس پا',lunge:'لانج',extension:'جلو ران',
  hinge:'خم شدن از لگن',curl:'خم کردن زانو',bridge:'پل باسن',kick:'باز کردن ران',
  calf:'بالا بردن پاشنه',back:'باز کردن تنه',row:'کشش افقی',pull:'کشش عمودی',
  front:'نشر جلو',yRaise:'نشر Y',lateral:'نشر جانب',arm:'خم کردن آرنج',triceps:'باز کردن آرنج',hold:'ثبات تنه',core:'میان‌تنه',shrug:'بالا بردن شانه'
}
export function pattern(id:Key,g:number,p:Policy){
  if(id==='planfit:band-lateral-walk')return 'abduction'
  if(id==='planfit:bird-dog'||id==='planfit:dead-bug')return 'stability'
  if(id==='planfit:standing-bicycle')return 'bicycle'
  const action=shoulderAction(id)
  if(action)return action
  const spec=rule(id)
  if(spec)return spec.kind
  const n=p.byId.get(id)?.name.toLowerCase()??''
  switch(g){
    case 0:return /fly|deck|crossover/.test(n)?'fly':'press'
    case 1:return /bent.over|rear/.test(n)?'rear':/raise/.test(n)?'lateral':'press'
    case 2:return /press|push.up|dip/.test(n)?'press':'triceps'
    case 3:return id===551?'hold':'core'
    case 4:return /row/.test(n)?'row':'pull'
    case 5:return /hammer/.test(n)?'hammer':'arm'
    case 10:return 'arm'
    case 6:return /lunge/.test(n)?'lunge':/leg press/.test(n)?'legPress':/extension/.test(n)?'extension':'squat'
    case 7:return /deadlift/.test(n)?'hinge':'curl'
    case 8:return /abduction/.test(n)?'abduction':/bridge|thrust/.test(n)?'bridge':'kick'
    case 9:return 'calf'
    case 11:return 'shrug'
    default:return 'back'
  }
}

export const dynamicCore=(kind:string)=>['core','legRaise','kneeRaise','sideBend','bicycle','twist'].includes(kind)

export function dose(kind:string,level:number,goal:number){
  const [low,high]=kind==='bicycle'?[6,10]:kind==='rollout'?[4,6]:kind==='calf'?[12,18]:kind==='back'?[8,12]:
    ['hinge','lunge','splitSquat','stepUp','press','squat','pull','row'].includes(kind)?[8,10]:
    ['legPress','bridge','hold'].includes(kind)?[10,12]:[10,15]
  return {low,high,reps:level===0||goal===4?low:goal===0||goal===3?high:Math.floor((low+high)/2)}
}

export function recentSet(work:Work,id:Key,today:string){
  const from=new Date(Date.parse(today+'T00:00:00Z')-27*86400000).toISOString().slice(0,10)
  const h=work.history.filter(h=>h.date>=from&&h.date<=today&&h.log.some(x=>x.id===id&&x.j))
    .sort((a,b)=>b.date.localeCompare(a.date))[0]
  if(!h)return
  const sets=h.log.filter(x=>x.id===id&&x.j)
  const last=sets.at(-1)!
  return {last,reserve:sessionReserve(sets),done:h.done,min:Math.min(...sets.map(x=>x.reps??0)),count:sets.length,
    consistent:sets.every(x=>x.kg===last.kg&&x.rir!==0)}
}

// Offer a previously demonstrated load only when the new prescription is comparable.
export function loadHint(work:Work,id:Key,today:string,sets:number,reps:number){
  const h=recentSet(work,id,today)
  if(assistance(id)||rule(id)?.bodyweight||rule(id)?.optIn||rule(id)?.seconds)return
  if(!h?.done||!h.consistent||!h.last.kg||h.count<sets||h.min<reps||h.last.time)return
  return h.last.kg
}

export function lowerExtras(areas:number[],warm:boolean):Key[]{
  const leg=areas.includes(6),hip=areas.includes(8),posterior=areas.includes(7)||areas.includes(12)
  const list:Key[]=[]
  if(warm){
    list.push('planfit:marching-on-spot')
    if(hip||leg)list.push('planfit:walking')
    if(leg||posterior)list.push('planfit:stepback-handraise')
    if(leg)list.push(96)
    if(hip||posterior)list.push('planfit:hip-extension')
    if(hip||leg)list.push('planfit:low-lunge-twist')
    if(areas.includes(9)&&!hip&&!leg)list.push('planfit:walking')
  }else{
    if(leg)list.push('planfit:standing-quadriceps-stretch')
    if(posterior)list.push(316)
    if(hip)list.push('planfit:low-lunge')
    if(areas.includes(9))list.push(652)
    if(areas.includes(12))list.push('planfit:single-leg-stretch')
    if(hip||posterior)list.push('planfit:standing-hamstring-stretch')
    if(posterior)list.push(652)
  }
  return list
}
