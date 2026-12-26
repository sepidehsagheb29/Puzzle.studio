import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './style.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>
);

// Installable/offline web app support. Native Capacitor builds do not need a service worker.
if ('serviceWorker' in navigator && !window.location.protocol.includes('capacitor')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.warn('PUZZLE STUDIO offline worker registration failed:', error);
    });
  });
}
