import { defineConfig } from 'vite';

export default defineConfig({
  server: { proxy: { '/oauth': 'http://127.0.0.1:5000' } }
});
