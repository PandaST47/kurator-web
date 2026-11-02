import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [tailwindcss(), react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: { port: 5310, strictPort: true, host: 'localhost' },
  preview: { port: 4310, host: 'localhost' },
  // Зависимости собираются заранее: иначе Vite находит их при первом открытии, перезагружает страницу
  // и на мгновение подсовывает две копии React («Invalid hook call» в консоли)
  optimizeDeps: {
    include: [
      'react',
      'react-dom/client',
      'react-router',
      '@tanstack/react-query',
      'react-hook-form',
      'lucide-react',
      'clsx',
      'tailwind-merge',
    ],
  },
})
