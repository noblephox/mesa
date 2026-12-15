import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { PopupView } from '@/components/PopupView';
import { MesaProvider } from '@/store/MesaContext';
import '@/styles/globals.css';

function PopupEntry() {
  const [tabUrl, setTabUrl] = useState<string>('');

  useEffect(() => {
    const g = globalThis as unknown as {
      browser?: { tabs?: { query: (q: object) => Promise<{ url?: string }[]> } };
      chrome?: { tabs?: { query: (q: object) => Promise<{ url?: string }[]> } };
    };
    const tabs = g.browser?.tabs ?? g.chrome?.tabs;
    if (tabs?.query) {
      tabs
        .query({ active: true, currentWindow: true })
        .then((res) => {
          if (res?.[0]?.url) setTabUrl(res[0].url);
        })
        .catch(() => {});
    }
  }, []);

  return <PopupView currentUrl={tabUrl} />;
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MesaProvider>
      <PopupEntry />
    </MesaProvider>
  </React.StrictMode>,
);
