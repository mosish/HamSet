import type {Plan,Work} from './migration'
import {locked,slots} from './program.ts'
import {shift,dateKey} from './week.ts'

// Only comparable, recorded working sets. Keep these notes out of persisted plans.
export function feedback(w:Work,today:string,key:string,plan:Plan){
  if(!w.program||w.run||key<today||locked(w,key)||!slots(w.program).some(s=>s.date===key))return []
  const from=dateKey(shift(new Date(today+'T12:00:00'),-28))
  const history=w.history.filter(h=>h.date>=from&&h.date<=today).sort((a,b)=>b.date.localeCompare(a.date))
  return plan.ids.flatMap(id=>{
    const records=history.flatMap(h=>{
      const sets=h.log.filter(s=>s.id===id&&s.j&&!s.time)
      if(!sets.length)return []
      const kg=sets[0]!.kg
      return [{date:h.date,done:h.done,sets:sets.length,
        minReps:Math.min(...sets.map(s=>s.reps??0)),
        kg:sets.every(s=>s.kg===kg)?kg:undefined,
        reps:sets.reduce((n,s)=>n+(s.reps??0),0),
        volume:sets.reduce((n,s)=>n+(s.reps??0)*(s.kg??0),0)}]
    })
    const [last,prior]=records
    if(!last||!last.reps)return []
    const target=plan.targetsById?.[id]
    const comparable=prior&&prior.done&&prior.date!==last.date&&last.kg!==undefined&&last.kg>0&&
      prior.kg===last.kg&&prior.sets===last.sets&&records[2]?.date!==prior.date
    const reason=(target?.sets??plan.sets)<plan.sets?'recovery':!last.done?'partial':plan.foundation?.held.includes(id)?'hold':
      !comparable?'review':last.reps<prior.reps||last.minReps<(target?.reps??plan.reps)?'repeat':'steady'
    return [{id,...last,reason} as const]
  })
}
