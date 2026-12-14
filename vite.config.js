import { defineConfig } from 'vite';

export default defineConfig({
  optimizeDeps: {
    entries: ['index.html'],
  },
  server: {
    allowedHosts: ['smell-snippet-thrift.ngrok-free.dev'],
  },
});
