import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// On hosting platforms the API address may be given as a bare host name (VITE_API_HOST);
// turn it into the full API base URL the app expects.
if (!process.env.VITE_BASE_URL && process.env.VITE_API_HOST) {
  process.env.VITE_BASE_URL = `https://${process.env.VITE_API_HOST}/api/v1`;
}

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    }
  }
});
