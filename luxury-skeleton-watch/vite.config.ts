import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: /^three$/,
        replacement: fileURLToPath(new URL('./src/vendor/three-compat.ts', import.meta.url)),
      },
    ],
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 500,
    rolldownOptions: {
      output: {
        strictExecutionOrder: true,
        codeSplitting: {
          minSize: 24_000,
          maxSize: 420_000,
          groups: [
            {
              name: 'react-vendor',
              test: /node_modules[\\/](react|react-dom|react-reconciler|scheduler)[\\/]/,
              priority: 50,
              maxSize: 300_000,
            },
            {
              name: 'three-core',
              test: /node_modules[\\/]three[\\/]/,
              priority: 45,
              maxSize: 360_000,
            },
            {
              name: 'r3f',
              test: /node_modules[\\/](@react-three[\\/]fiber|zustand)[\\/]/,
              priority: 40,
              maxSize: 330_000,
            },
            {
              name: 'drei',
              test: /node_modules[\\/]@react-three[\\/]drei[\\/]/,
              priority: 35,
              maxSize: 360_000,
            },
            {
              name: 'postprocessing',
              test: /node_modules[\\/](@react-three[\\/]postprocessing|postprocessing)[\\/]/,
              priority: 30,
              maxSize: 340_000,
            },
            {
              name: 'vendor',
              test: /node_modules/,
              priority: 1,
              maxSize: 380_000,
            },
          ],
        },
      },
    },
  },
})
