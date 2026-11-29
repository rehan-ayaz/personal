/**
 * @file main.jsx
 * @description React 18 client entry point rendering App root within StrictMode.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { SiteContentProvider } from './data/SiteContent.jsx';
import { mergeSiteContent } from '../shared/site-content.js';
import { fetchWebsite } from './data/site-api.js';

const root = ReactDOM.createRoot(document.getElementById('root'));
const isAdmin = /^\/(admin|dashboard)(\/|$)/.test(window.location.pathname);

function render(content) {
  root.render(
    <React.StrictMode>
      <SiteContentProvider content={mergeSiteContent(content)}>
        <App />
      </SiteContentProvider>
    </React.StrictMode>
  );
}

if (isAdmin) render();
else {
  fetchWebsite(AbortSignal.timeout(2000)).then(render, () => render());
  window.addEventListener('storage', event => {
    if (event.key === 'portfolio-cms-updated') window.location.reload();
  });
}

