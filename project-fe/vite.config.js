import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const situs = (env.VITE_SITE_URL || 'http://localhost:5173').replace(/\/$/, '');

  const server = (env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace(/\/api\/?$/, '');

  return {
    plugins: [
      react(),
      {
        // WhatsApp dan media sosial hanya menerima alamat gambar yang lengkap.
        name: 'alamat-situs',
        transformIndexHtml: (html) => html.replaceAll('%SITUS%', situs),
        // Peta situs dibuat server karena isinya mengikuti produk dan portofolio di database.
        generateBundle() {
          const tutup = ['/admin', '/akun', '/riwayat', '/sukses', '/atur-sandi'].map((alamat) => `Disallow: ${alamat}`);
          this.emitFile({ type: 'asset', fileName: 'robots.txt', source: ['User-agent: *', ...tutup, '', `Sitemap: ${server}/sitemap.xml`, ''].join('\n') });
        },
      },
    ],
    server: {
      port: 5173,
      open: true,
    },
  };
});
