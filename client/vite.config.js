import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('/recharts/') || /\/node_modules\/d3-/.test(id)) return 'charts';
          if (id.includes('/@tanstack/')) return 'query';
          if (id.includes('/react-router') || id.includes('/@remix-run/')) return 'router';
          if (id.includes('/lucide-react/')) return 'icons';
          if (id.includes('/react-dom/') || id.includes('/scheduler/')) return 'react';
          if (id.includes('/react/')) return 'react';
          return undefined;
        },
      },
    },
  },
});
