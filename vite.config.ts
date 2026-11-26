import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { createTranscribeMiddleware } from './src/server/transcribeMiddleware.js';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'local-whisper-transcribe',
      configureServer(server) {
        server.middlewares.use(createTranscribeMiddleware());
      },
    },
  ],
  server: {
    host: true,
    port: 5173,
    watch: {
      ignored: ['**/.planning/**', '**/scripts/**', '**/.git/**'],
    },
  },
});
