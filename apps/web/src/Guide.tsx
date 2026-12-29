import {Downloads} from './Downloads'
import {useEffect,useRef,useState} from 'react'
import {alternatives,type Exercise} from './catalog'
import {Media} from './Media'

export function Guide({item,rows,onClose}:{item:Exercise;rows:Exercise[];onClose:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null)
  const [history,navigate]=useState([item])
  const [expanded,expand]=useState(false)
  const current=history.at(-1)!
  const choices=alternatives(rows,current)
  useEffect(()=>{
    const node=dialog.current!
    node.showModal()
    return ()=>node.close()
  },[])
  useEffect(()=>{
    dialog.current!.scrollTop=0
    dialog.current!.querySelector('h2')?.focus({preventScroll:true})
  },[current])
  return <dialog ref={dialog} onCancel={onClose} aria-labelledby="exercise">
    <div className="bar">
      {history.length>1&&<button onClick={()=>{expand(false);navigate(history.slice(0,-1))}}>بازگشت</button>}
      <button onClick={onClose}>بستن</button>
    </div>
    <h2 id="exercise" tabIndex={-1}>{current.title}</h2>
    <small dir="ltr">{current.name}</small>
    <Media key={current.id} item={current}/>
    <Downloads key={'download'+current.id} items={[current]}/>
    <h3>راهنمای اجرا</h3>
    <ol>{current.steps.map((step,i)=><li key={i}>{step}</li>)}</ol>
    {choices.length>0&&<section aria-label="جایگزین‌ها">
      <h3>جایگزین‌ها</h3>
      {(expanded?choices:choices.slice(0,3)).map(x=>
        <button className="option" key={x.id} onClick={()=>{expand(false);navigate([...history,x])}}>{x.title}</button>)}
      {choices.length>3&&<button aria-expanded={expanded} onClick={()=>expand(!expanded)}>{expanded?'نمایش کمتر':'گزینه‌های بیشتر'}</button>}
    </section>}
  </dialog>
}
