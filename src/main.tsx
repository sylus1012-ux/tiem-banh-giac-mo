import {createRoot} from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';

if (typeof window !== 'undefined') {
  try {
    if (window.self === window.top) {
      registerSW({ immediate: true });
    }
  } catch {
    // Ignore restricted preview contexts
  }
}

window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  try {
    const last = Number(window.sessionStorage.getItem('tbgm_preload_reload_at') || 0);
    if (!Number.isFinite(last) || Date.now() - last > 15000) {
      window.sessionStorage.setItem('tbgm_preload_reload_at', String(Date.now()));
      window.location.reload();
    }
  } catch {
    window.location.reload();
  }
});

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
