import React from 'react';
import ReactDOM from 'react-dom/client';
import VendRoot from './vend/VendApp';
import './styles/index.css';

// One app on every address (zenerlink.com, staging, previews): the buy app.
// The old full dashboard is gone; staff tools live under /staff and Ops.
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <VendRoot />
  </React.StrictMode>,
);
