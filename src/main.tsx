import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App';
import './styles/index.css';

// Initialize MSW
async function enableMocking() {
  if (typeof window === 'undefined') {
    return;
  }

  // Ensure process.env is available for MSW
  if (typeof process === 'undefined') {
    (window as any).process = { env: { NODE_ENV: 'development' } };
  }

  const { worker } = await import('./mocks/browser');
  return worker.start({
    onUnhandledRequest: 'bypass',
  });
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
});