import { defineConfig } from 'astro/config'

// Build docs to ../../public/docs so CRA can serve them as static files at /docs
export default defineConfig({
  site: 'http://localhost/',
  base: '/',
  outDir: '../public/docs',
  build: {
    format: 'directory'
  }
})

