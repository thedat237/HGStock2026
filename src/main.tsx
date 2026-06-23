import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
// Design tokens (auto-generated — edit tokens/**/*.json, then run: npm run build:tokens)
import './generated/tokens-dark.css';
import './generated/tokens-light.css';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
