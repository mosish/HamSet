import type {Exercise} from './catalog'
import {english} from './locale'

// Give the anatomical terms behind the grouped regions on the body map.
const muscles:Record<string,string>={chest:'سینه',shoulders:'سرشانه',triceps:'پشت بازو',abdominals:'شکم',
  'middle back':'پشت میانی',lats:'پشتی بزرگ','lower back':'پایین کمر',traps:'کول',biceps:'جلو بازو',
  quadriceps:'چهارسر',hamstrings:'پشت‌ران',glutes:'باسن',calves:'ساق',forearms:'ساعد'}
export function ClipMuscles({item}:{item:Exercise}){
  const names=(keys:string[]=[])=>keys.map(k=>muscles[k]??k).join(english?', ':'، ')
  return <div className="clip-muscles">
    <p><strong>عضلات هدف</strong> · {names(item.primary)}</p>
    <p><strong>عضلات کمکی</strong> · {names(item.secondary)}</p>
  </div>
}
export const gearPosters=["m28-19044b6bc065a244","m28-b3ddc2a28e87b500","m28-55bcd994358f858c","m28-6071a17b3c22ed32","m28-bb2db23730432d67","m28-ff4dfc89892b7c16","m28-9e87e248454b32f8","m28-97f21bd77af68299","m28-75136db78e210123","m28-c9f297165975f368","m28-3762a84c8a751fbc"]
