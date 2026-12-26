import React from 'react';
import ReactDOM from 'react-dom/client';
import VendRoot from './vend/VendApp';
import { BusinessApp } from './vend/Business';
import './styles/index.css';
import { captureAttribution } from './lib/attribution';

captureAttribution();

// One build on every address. business.zenerlink.ng is the agent site
// (Zenerlink Business: sign up, sign in, application status); everywhere
// else (zenerlink.ng, staging, previews) is the buy app. ?app=business
// opens the agent site on any address, for previews and local testing.
const forced = (() => {
  try {
    if (new URLSearchParams(window.location.search).get('app') === 'business') sessionStorage.setItem('zl.app', 'business');
    return sessionStorage.getItem('zl.app') === 'business';
  } catch {
    return false;
  }
})();
const isBusiness = window.location.hostname.startsWith('business.') || forced;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>{isBusiness ? <BusinessApp /> : <VendRoot />}</React.StrictMode>,
);
