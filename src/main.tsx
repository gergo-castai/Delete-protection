import { StrictMode } from 'react';

import { createRoot } from 'react-dom/client';

import './assets/fonts/fonts.css';
import './design-system/tokens/tokens.css';
import './design-system/tokens/app-tokens.css';
import './design-system/tokens/typography.css';
import './global.css';

import { App } from './App';

const container = document.getElementById('root');

if (!container) {
  throw new Error('Root container #root is missing from index.html');
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>
);
