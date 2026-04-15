import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { initTheme } from './store/themeStore';
import useI18nStore from './store/i18nStore';
import './styles/index.css';

initTheme();

// 初始化 html[lang]
document.documentElement.lang =
  useI18nStore.getState().locale === 'zh' ? 'zh-CN' : 'en';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
