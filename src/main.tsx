import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary';
import { initPwaLiveSync } from './utils/pwaUpdate';
import './index.css';

window.addEventListener('vite:preloadError', (event) => {
  try {
    const inIframe = (() => {
      try {
        return window.self !== window.top;
      } catch {
        return true;
      }
    })();
    if (inIframe) return;
    const last = Number(window.sessionStorage.getItem('tbgm_preload_reload_at') || 0);
    if (!Number.isFinite(last) || Date.now() - last > 20000) {
      event.preventDefault();
      window.sessionStorage.setItem('tbgm_preload_reload_at', String(Date.now()));
      window.location.reload();
    }
  } catch {
    // Ignore storage restrictions
  }
});

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);

// Defer PWA sync slightly so initial React mount is never blocked or interrupted
window.setTimeout(() => {
  try {
    initPwaLiveSync();
  } catch {
    // Ignore restricted WebView contexts
  }
}, 80);
