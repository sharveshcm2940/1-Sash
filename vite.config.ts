import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // hashed JS/CSS live under /_app/ so they can be cached forever
    // without affecting the unhashed files in /assets/ (see public/_headers)
    assetsDir: '_app',
  },
})
