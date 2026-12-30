import {localize} from './localize.mjs'
import {defineConfig} from 'vite'

// Stable vendor boundaries keep account code and the UI runtime independently
// cacheable. offline.mjs inventories every emitted chunk, including preloads.
export default defineConfig({
  plugins:[localize()],
  build:{rollupOptions:{output:{
    manualChunks(id){
      if(id.includes('/node_modules/@supabase/'))return 'accounts'
      if(/\/node_modules\/(react|react-dom|scheduler)\//.test(id))return 'react-runtime'
    }
  }}}
})
