import {defineConfig} from 'vite';

// Keep unchanged artwork and React cached independently of interaction code.
export default defineConfig({
  build:{rollupOptions:{output:{manualChunks(id){
    const path=id.replaceAll('\\','/');
    if(path.includes('/node_modules/'))return 'vendor';
    if(path.includes('/src/assets/')&&path.includes('.svg?raw'))return 'packaging';
  }}}},
});
