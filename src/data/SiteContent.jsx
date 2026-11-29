import React, { createContext, useContext } from 'react';
import { siteDefaults } from '../../shared/site-content.js';

const SiteContent = createContext(siteDefaults);

export function SiteContentProvider({ content, children }) {
  return <SiteContent.Provider value={content}>{children}</SiteContent.Provider>;
}

export function useSiteContent() {
  return useContext(SiteContent);
}

export function useSiteSection(name) {
  return useSiteContent()[name];
}

