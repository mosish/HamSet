const key='hamset-language'
export const english=(()=>{try{return localStorage.getItem(key)==='en'}catch{return false}})()
if(typeof document!=='undefined'){
  document.documentElement.lang=english?'en':'fa'
  document.documentElement.dir=english?'ltr':'rtl'
  if(english)document.title='HamSet · Training'
}
export function toggleLanguage(){
  try{
    localStorage.setItem(key,english?'fa':'en')
    location.reload()
  }catch{alert(english?'Language preference could not be saved.':'ذخیره زبان ممکن نشد.')}
}
