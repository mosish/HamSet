import {createClient} from '@supabase/supabase-js'

const url=import.meta.env.VITE_SUPABASE_URL?.trim()
const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
export const client=url && /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url) && key?.startsWith('sb_publishable_')
  ? createClient(url,key,{auth:{detectSessionInUrl:false,persistSession:true,autoRefreshToken:true}})
  : null

export const auth=client?.auth??null
export function digits(value:string){
  return value.replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)&15)).replace(/[\s-]/g,'')
}
export function guestMode(value?:boolean){
  try{
    if(value!==undefined)sessionStorage.setItem('hamset-guest',value?'yes':'no')
    return sessionStorage.getItem('hamset-guest')==='yes'
  }catch{return false}
}
