import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const shims = (file: string) =>
  fileURLToPath(new URL('./src/native-preview/shims/' + file, import.meta.url))

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      'react-native': shims('react-native.tsx'),
      'react-native-reanimated': shims('react-native-reanimated.tsx'),
      'react-native-gesture-handler': shims('react-native-gesture-handler.tsx'),
      'react-native-safe-area-context': shims('react-native-safe-area-context.tsx'),
      'react-native-svg': shims('react-native-svg.tsx'),
    },
  },
  server: { port: 7222, strictPort: true },
  preview: { port: 4177, strictPort: true },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|react-router)[\\/]/ },
          ],
        },
      },
    },
  },
})
