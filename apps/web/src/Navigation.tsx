import './dashboard.css'
const tabs=[
  ['home','امروز','M3 10 12 3l9 7v10H15v-6H9v6H3Z'],
  ['week','تقویم','M3 6h18v15H3zM7 3v5m10-5v5M3 11h18m-13 5h1m6 0h1'],
  ['library','حرکات','M2 10v4m3-7v10m3-8v6m0-3h8m0-3v6m3-8v10m3-7v4'],
  ['progress','پیشرفت','M4 20V4m0 16h16M8 16v-4m5 4V8m5 8V4'],
  ['profile','برنامه من','M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 0 1 16 0']
] as const
export type Tab=typeof tabs[number][0]
export function Navigation({tab,go}:{tab:Tab,go:(tab:Tab)=>void}){
  return <nav className="dock" aria-label="بخش‌ها">{tabs.map(([id,text,d])=>
    <button key={id} onClick={()=>go(id)} aria-current={tab===id?'page':undefined}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d}/></svg>{text}
    </button>
  )}</nav>
}
