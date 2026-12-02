import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/ui-kit/ui-kit.css';
import './styles/jazz-code.css';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
