import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom'; // HashRouter funciona com arquivos locais (file://)
import App from './App.jsx';
import { ToastProvider } from './components/Toast.jsx';
import LimiteDeErro from './components/LimiteDeErro.jsx';
import '@fontsource-variable/plus-jakarta-sans'; // Headline
import '@fontsource/be-vietnam-pro/latin-400.css'; // Body e Label
import '@fontsource/be-vietnam-pro/latin-500.css';
import '@fontsource/be-vietnam-pro/latin-600.css';
import '@fontsource/be-vietnam-pro/latin-700.css';
import './styles/index.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LimiteDeErro>
      <HashRouter>
        <ToastProvider>
          <App />
        </ToastProvider>
      </HashRouter>
    </LimiteDeErro>
  </React.StrictMode>
);
