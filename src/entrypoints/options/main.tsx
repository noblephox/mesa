import React from 'react';
import ReactDOM from 'react-dom/client';
import { OptionsView } from '@/components/OptionsView';
import { MesaProvider } from '@/store/MesaContext';
import '@/styles/globals.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MesaProvider>
      <OptionsView />
    </MesaProvider>
  </React.StrictMode>,
);
