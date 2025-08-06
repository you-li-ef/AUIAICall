import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { addRootClass } from '@/common/utils.ts';
import { I18nProvider } from '@/common/i18nContext.tsx';

const root = document.getElementById('root');
if (!root) throw new Error('root element not found');
addRootClass(root);
createRoot(root).render(
  <I18nProvider>
    <App shareToken={new URLSearchParams(location.search).get("token") || ""} />
  </I18nProvider>
);
