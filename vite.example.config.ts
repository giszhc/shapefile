import { defineConfig } from 'vite'

export default defineConfig({
  root: 'example',
  build: {
    outDir: '../dist-example',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: 'example/index.html'
      }
    }
  }
})
