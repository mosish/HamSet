import type {Policy} from './compatibility'
import {levelFor,rule,sameAction,emphasis} from './coaching.ts'
export type ExerciseKey = number | `planfit:${string}` | 'hamset:floor-calf'
export interface Exercise {
  id: ExerciseKey
  title: string
  name: string
  legacyId?: ExerciseKey
  archived?:boolean
  homeOnly?:boolean
  kit?:number[]
  reviewedGuide?:boolean
  alias?: string
  hd?: string
  stream?: {bytes:number,hash:string,included:boolean}
  model?: number
  part: string
  group?: number
  equipment: string
  primary?:string[]
  secondary?:string[]
  extended?: boolean
  englishSteps?:string[]
  steps: string[]
}
export interface Filters {
  part: string
  equipment: string

}
export function matchesPart(x:Exercise,part:string){
  if(part.startsWith('focus:'))return emphasis(x.id)===part.slice(6)
  return part.startsWith('muscle:')?!!x.primary?.includes(part.slice(7)):!part||part===x.part
}
export function filterCatalog(rows: Exercise[], query:string, f:Filters) {
  return search(rows.filter(x=>!x.archived&&matchesPart(x,f.part) && (!f.equipment || f.equipment===x.equipment)),query)
}
function family(x:Exercise){
  return [/stretch|foam roll|massage|mobility/, /calf|heel raise/, /leg curl|hamstring|romanian|stiff.leg/,
    /glute|hip thrust|hip extension|hip abduction|hip adduction/, /squat|lunge|leg press|leg extension|step.up/,
    /press|push.up|pushup/, /row/, /pull.down|pulldown|pull.up|chin.up/, /fly|flye|crossover/, /curl/]
    .findIndex(pattern=>pattern.test(x.name.toLowerCase()))
}
export function alternatives(rows:Exercise[],current:Exercise,policy?:Policy){
  const kind=family(current)
  const used=new Set<string>()
  const rank=(x:Exercise)=>4*Number(kind>=0 && family(x)===kind)+2*Number(current.equipment===x.equipment)+Number(typeof x.id==='number')
  return rows.filter(x=>{
    if(policy&&(!policy.suggest||!policy.approved(x.id)||policy.reason(x.id)))return false
    if(x.archived||x.homeOnly&&!(policy?.home??current.homeOnly)||rule(x.id)?.manual||rule(x.id)?.optIn)return false
    if((x.extended&&!rule(x.id)) || x.id===current.id || x.part!==current.part || (x.hd && x.hd===current.hd))return false
    if(x.group!==undefined && current.group!==undefined && x.group!==current.group)return false
    if(!policy&&(levelFor(x.id)??Infinity)>(levelFor(current.id)??0))return false
    if(!sameAction(current.id,x.id))return false
    const other=family(x)
    if(kind===0 || other===0 || (current.part==='leg' && kind>=0))return kind===other
    return true
  }).sort((a,b)=>rank(b)-rank(a)).filter(x=>{
    if(!x.hd)return true
    if(used.has(x.hd))return false
    used.add(x.hd)
    return true
  })
}
export function normalize(text:string) {
  return text.toLowerCase().replace(/ي/g,"ی").replace(/ك/g,"ک")
    .replace(/[\s\u200c-]+/g," ").trim()
}
export function search(rows: Exercise[], input:string) {
  const q = normalize(input)
  return q ? rows.filter(row => [row.title,row.name,row.alias].some(label=>label && normalize(label).includes(q))) : rows
}
