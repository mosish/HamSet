import type {Exercise} from './catalog'
import {emphasis,emphasisLabels} from './coaching'
import {english} from './locale'

// Give the anatomical terms behind the grouped regions on the body map.
const muscles:Record<string,string>={adductors:'داخل ران',abductors:'بیرون ران',chest:'سینه',shoulders:'سرشانه',triceps:'پشت بازو',abdominals:'شکم',
  'middle back':'پشت میانی',lats:'پشتی بزرگ','lower back':'پایین کمر',traps:'کول',biceps:'جلو بازو',
  quadriceps:'چهارسر',hamstrings:'پشت‌ران',glutes:'باسن',calves:'ساق',forearms:'ساعد'}
export function ClipMuscles({item}:{item:Exercise}){
  const focus=emphasis(item.id)
  const names=(keys:string[]=[])=>keys.map(k=>muscles[k]??k).join(english?', ':'، ')
  return <div className="clip-muscles">
    <p><strong>عضلات هدف</strong> · {names(item.primary)}</p>
    {focus&&<p><strong>تأکید حرکت</strong> · {emphasisLabels[focus]}</p>}
    {!!item.secondary?.length&&<p><strong>عضلات کمکی</strong> · {names(item.secondary)}</p>}
  </div>
}
export {default as gearPosters} from './gearPosters.json'
