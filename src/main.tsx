import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary';
import { initPwaLiveSync } from './utils/pwaUpdate';
import './index.css';

initPwaLiveSync();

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

(window as unknown as { __TBGM_MOUNTED__?: boolean }).__TBGM_MOUNTED__ = true;

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
