import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    // This allows the app to access the API key via process.env.API_KEY
    // even though it's running in the browser.
    'process.env': process.env
  }
});