import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';
import './components/atoms/kontrol.css';
import './components/templates/dialog.css';
import './components/templates/responsif.css';

// Setelah situs diperbarui, tab lama meminta berkas yang sudah diganti. Muat ulang sekali untuk mengambil versi baru.
window.addEventListener('vite:preloadError', () => {
  const terakhir = Number(sessionStorage.getItem('muat_ulang')) || 0;
  if (Date.now() - terakhir < 60000) return;
  sessionStorage.setItem('muat_ulang', Date.now());
  window.location.reload();
});

const container = document.getElementById('root');
const root = createRoot(container);

root.render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

