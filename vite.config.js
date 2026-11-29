import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function legacyAdminRoutes() {
  return {
    name: 'legacy-admin-route-redirects',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = (req.url || '').split('?')[0];
        if (path.startsWith('/src/html/')) {
          const slug = path.slice('/src/html/'.length).replace(/\.html$/, '').replace(/\/$/, '');
          res.writeHead(302, { Location: '/admin/' + (slug || 'dashboards/sales') });
          res.end();
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), legacyAdminRoutes()],
  server: {
    port: 3000,
    open: false,
    proxy: { "/api": "http://127.0.0.1:3001" },
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) {
            return 'vendor-three';
          }
          if (id.includes('node_modules/gsap')) {
            return 'vendor-gsap';
          }
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
        }
      }
    }
  }
});

