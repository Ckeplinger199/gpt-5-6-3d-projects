import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          minSize: 12_000,
          groups: [
            {
              name: 'three-core',
              test: /node_modules[\\/]three[\\/]/,
              priority: 40,
              maxSize: 430_000,
            },
            {
              name: 'react-three',
              test: /node_modules[\\/](@react-three|three-stdlib|maath|meshline|camera-controls|troika-three-text)[\\/]/,
              priority: 30,
              maxSize: 430_000,
            },
            {
              name: 'react-vendor',
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 20,
            },
          ],
        },
      },
    },
  },
})
