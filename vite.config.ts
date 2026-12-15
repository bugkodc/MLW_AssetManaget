import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { localStudioApiPlugin } from './server/local-api';

export default defineConfig({
  base: './',
  plugins: [react(), localStudioApiPlugin()],
  server: {
    port: 5178,
    strictPort: false,
  },
});
