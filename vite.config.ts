import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { createTranscribeMiddleware } from './src/server/transcribeMiddleware.js';

const PORT = Number(process.env.PORT) || 3000;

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
      configurePreviewServer(server) {
        server.middlewares.use(createTranscribeMiddleware());
      },
    },
  ],
  server: {
    host: true,
    port: PORT,
    watch: {
      ignored: ['**/.planning/**', '**/scripts/**', '**/.git/**'],
    },
  },
  preview: {
    host: true,
    port: PORT,
  },
});
