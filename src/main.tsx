import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppLayout } from '@ui/layout/AppLayout.tsx';
import '@tokens/tokens.css';
import './global.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppLayout />
  </StrictMode>,
);
