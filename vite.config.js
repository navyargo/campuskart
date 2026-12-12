import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' keeps asset paths relative so the build works on GitHub Pages, Netlify or Vercel
export default defineConfig({
  plugins: [react()],
  base: './',
  server: { port: 5173, open: true },
})
