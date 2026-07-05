import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { ThemeProvider } from './core/ThemeContext.jsx';
import { AuthProvider } from './core/AuthContext.jsx';
import { ToastProvider } from './core/ToastContext.jsx';
import { PrefsProvider } from './core/PrefsContext.jsx';
import './index.css';

// Registrasi service worker (PWA) — hanya di produksi agar tidak mengganggu HMR dev.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <PrefsProvider>
          <ToastProvider>
            <AuthProvider>
              <App />
            </AuthProvider>
          </ToastProvider>
        </PrefsProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);
