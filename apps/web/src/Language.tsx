import {english,toggleLanguage} from './locale'
export function Language(){
  return <button type="button" className="language" lang={english?'fa':'en'} dir={english?'rtl':'ltr'} onClick={toggleLanguage}>{english?'فارسی':'English'}</button>
}
