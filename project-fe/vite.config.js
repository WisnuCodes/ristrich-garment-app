import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const situs = (env.VITE_SITE_URL || 'http://localhost:5173').replace(/\/$/, '');

  return {
    plugins: [
      react(),
      {
        // WhatsApp dan media sosial hanya menerima alamat gambar yang lengkap.
        name: 'alamat-situs',
        transformIndexHtml: (html) => html.replaceAll('%SITUS%', situs),
      },
    ],
    server: {
      port: 5173,
      open: true,
    },
  };
});
