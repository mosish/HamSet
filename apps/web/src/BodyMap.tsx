import {useState} from 'react'
import {areas,activation} from './activation'
import type {Exercise} from './catalog'
import type {readiness} from './readiness'
type States=ReturnType<typeof readiness>
const colors=['#717781','#5cd9ab','#f5bd54','#fa735e']
export const status=['بدون سابقه','حجم معمول','۱ روز باقی‌مانده','۲ تا ۳ روز باقی‌مانده']
export const level=(m:States[number])=>!m.date?0:m.remaining>1?3:m.remaining?2:1
const atlas=new URL('./muscle-atlas.webp',import.meta.url).href
// Curves use the atlas's 800 × 800 coordinate system. Reflect around each spine.
const front:[number,string][]=[
  [0,'M205 146Q197 135 175 135Q142 143 129 181C150 181 147 207 183 206Q205 205 205 186Z'],
  [1,'M163 132C121 122 86 154 101 205L118 187Q127 159 163 132Z'],
  [5,'M128 183C113 192 92 217 98 264C120 252 137 225 128 183Z'],
  [3,'M206 202C187 213 177 204 173 230L174 258Q168 267 154 244L150 293Q169 339 206 345Z'],
  [6,'M155 311C123 359 116 446 145 499L157 474Q167 507 177 509Q195 494 204 400C188 377 179 336 155 311Z']
]
const back:[number,string][]=[
  [1,'M527 130Q482 136 486 187L514 170 540 137Z'],
  [2,'M514 174C482 194 476 216 474 254L486 267Q529 218 514 174Z'],
  [4,'M593 72L570 102 531 129C566 140 567 156 573 195Q542 206 522 187Q519 216 544 257L537 297Q579 283 593 326Z'],
  [8,'M592 333Q576 289 546 305Q524 317 526 405C545 385 585 402 592 357Z'],
  [7,'M526 407Q542 394 588 379Q591 452 563 534L551 478 525 522Q508 451 526 407Z'],
  [9,'M533 526Q494 577 518 626L537 603Q544 624 552 623Q579 579 548 526L541 544Z']
]
const detail:[number,string][][]=[
  [[10,'M91 240Q63 266 63 318L52 356 70 359Q79 326 101 298L112 261 96 267Z'],
   [11,'M182 91 179 110 155 129 202 137 192 94Z'],
   [12,'M170 333L202 395 198 441 180 393Z'],[13,'M151 301L141 326 138 350 162 319Z']],
  [[10,'M473 239Q448 272 447 317L437 356 456 361 490 277 494 252 485 267Z'],
   [11,'M570 68 567 102 548 116 590 100 592 67Z'],
   [12,'M576 388L589 379 580 449Z'],[13,'M535 313L524 352 519 392 541 330Z']]
]
export function BodyMap({states,selected,choose}:{states:States,selected:number,choose:(n:number)=>void}){
  return <Atlas states={states} selected={selected} choose={choose}/>
}
export function ExerciseMap({item}:{item:Exercise}){
  const [picked,choose]=useState<number>()
  const groups=activation(item)
  const names=(list:number[])=>list.map(i=>areas[i]).join('، ')
  if(!groups.primary.length)return <small>برای این فعالیت کلی، الگوی عضلانی مشخصی ثبت نشده است.</small>
  return <section className="exercise-map">
    <h3>عضلات درگیر</h3>
    <div className="muscle-legend"><strong>اصلی · {names(groups.primary)}</strong>
      <strong>کمکی · {names(groups.secondary)||'گروه جداگانه‌ای مشخص نشده'}</strong></div>
    <Atlas groups={groups} selected={picked} choose={choose}/>
    {picked!==undefined&&<p role="status">{areas[picked]} · {groups.primary.includes(picked)?'عضلهٔ اصلی':'عضلهٔ کمکی'}</p>}
    {groups.estimated&&<small>برآورد بر اساس نام و نوع فعالیت است. نحوهٔ اجرا می‌تواند عضلات درگیر را تغییر دهد.</small>}
  </section>
}
function Atlas({states,groups,selected,choose}:{states?:States,groups?:ReturnType<typeof activation>,selected?:number,choose:(n:number)=>void}){
  return <>
    <div className="body-pair">{[front,back].map((parts,i)=><div key={i}>
      <svg viewBox={i?'400 0 400 780':'0 0 400 780'} role="group" aria-label={i?'عضلات پشت بدن':'عضلات جلوی بدن'}>
        <image href={atlas} width="800" height="800" preserveAspectRatio="none"/>
        {(groups?[...parts,...detail[i]!]:parts).map(([n,d])=>{
          const l=groups?(groups.primary.includes(n)?1:groups.secondary.includes(n)?2:0):level(states![n]!)
          if(groups&&!l)return null
          const role=groups?(l===1?'اصلی':'کمکی'):status[l]
          return <g key={n} role="button" aria-pressed={selected===n} tabIndex={0} aria-label={areas[n]+'، '+role}
            fill={groups?(l===1?"#ff7024":"#3fbcff"):colors[l]} fillOpacity={l ? .78 : .3} stroke={selected===n?'#fff':'transparent'} strokeWidth={selected===n?4:0}
            onClick={()=>choose(n)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(n)}}}>
            <path d={d}/><path d={d} transform={'translate('+(i?1188:414)+' 0) scale(-1 1)'}/>
          </g>
        })}
      </svg><small>{i?'پشت':'جلو'}</small>
    </div>)}</div>
    {!groups&&<div className="muscle-key">{status.map((s,i)=><small key={s}><i style={{background:colors[i]}}/>{s}</small>)}</div>}
  </>
}

const crops=['66 46 278 278','68 55 274 274','444 71 300 300','83 137 246 246','440 64 310 310','50 58 314 314',
  '82 290 250 250','465 335 260 260','470 235 250 250','466 456 260 260','37 111 340 340','453 0 282 282','470 143 250 250']
export function TargetArt({groups}:{groups:number[]}){
  const sections=[front.concat(detail[0]!.slice(0,1)),back.concat([
    [11,'M593 72L571 103L528 128Q563 137 575 186L594 207Z'],
    [12,'M537 278Q575 256 594 224L594 315Q574 288 537 298Z']
  ])]
  return <svg viewBox={groups.length===1?crops[groups[0]!]:'0 0 800 780'} aria-hidden="true">
    <image href={atlas} width="800" height="800"/>
    {sections.map((parts,i)=>parts.map(([n,d])=>groups.includes(n)&&<g key={n} fill="#ff7628" opacity=".8">
      <path d={d}/><path d={d} transform={'translate('+(i?1188:414)+' 0) scale(-1 1)'}/>
    </g>))}
  </svg>
}
