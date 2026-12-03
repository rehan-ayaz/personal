/**
 * @file main.jsx
 * @description React 18 client entry point rendering App root within StrictMode.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { SiteContentProvider } from './data/SiteContent.jsx';
import { siteDefaults } from '../shared/site-content.js';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SiteContentProvider content={siteDefaults}>
      <App />
    </SiteContentProvider>
  </React.StrictMode>
);

