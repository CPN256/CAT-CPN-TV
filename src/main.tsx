import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import PWAInstallPrompt from './PWAInstallPrompt';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
    <PWAInstallPrompt />
  </React.StrictMode>
);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(error => {
      console.warn('CAT CPN TV offline support could not be enabled:', error);
    });
  });
}