import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The API base URL comes from VITE_BASE_URL (frontend/.env locally; set to
// /api/v1 on Render, where the backend serves this website on the same origin).
// To host under a sub-path, build with e.g. `npm run build -- --base=/flowbooks/`;
// the router reads the same base (import.meta.env.BASE_URL).
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    }
  }
});
