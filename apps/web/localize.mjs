import ts from 'typescript'
import {readFileSync} from 'node:fs'
const messages=JSON.parse(readFileSync(new URL('./src/en.json',import.meta.url),'utf8'))

// Replace only source literals. Profile answers, exercise IDs and user notes never
// pass through a text translator. Keep Persian as the offline default.
export function localize(){
  return {name:'hamset-locales',enforce:'pre',transform(code,id){
    if(!/\/src\/[^/]+\.tsx?$/.test(id)||/\/(catalog|locale|Language)\.tsx?$/.test(id))return
    const src=ts.createSourceFile(id,code,ts.ScriptTarget.Latest,true)
    const edits=[]
    function visit(n){
      const jsx=ts.isJsxText(n)
      if(jsx||ts.isStringLiteralLike(n)){
        const key=n.text.trim()
        if(!Object.hasOwn(messages,key)){
          if(/[\u0600-\u06ff]/.test(key))throw Error('Untranslated literal in '+id+' '+key)
          return
        }
        if(ts.isPropertyAssignment(n.parent)&&n.parent.name===n)return
        const value=jsx?key:n.text
        const expression='(__english?'+JSON.stringify(value.replace(key,()=>messages[key]))+':'+JSON.stringify(value)+')'
        const start=jsx?n.pos:n.getStart(src)
        const replacement=jsx?n.text.replace(key,()=>'{'+expression+'}'):ts.isJsxAttribute(n.parent)?'{'+expression+'}':expression
        edits.push([start,n.end,replacement])
      }else ts.forEachChild(n,visit)
    }
    visit(src)
    if(!edits.length)return
    for(const [start,end,value] of edits.reverse())code=code.slice(0,start)+value+code.slice(end)
    return {code:"import {english as __english} from './locale.ts'\n"+code,map:null}
  }}
}
