import React from 'react';
import ReactDOM from 'react-dom/client';
import { MesaProvider } from '@/store/MesaContext';
import { PreviewWorkbench } from './PreviewWorkbench';
import '@/styles/globals.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MesaProvider>
      <PreviewWorkbench />
    </MesaProvider>
  </React.StrictMode>,
);
