import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppRoutes } from './App.jsx';
import { MetadataCollector, PageHead } from './components/PageMetadata.jsx';
import { SiteContentProvider } from './data/SiteContent.jsx';
import { mergeSiteContent, publishedBlogPosts } from '../shared/site-content.js';
import { siteUrl } from './data/site-seo.js';

export { siteUrl };

export function loadPublicContent() {
  const content = mergeSiteContent();
  return { ...content, blogs: publishedBlogPosts(content.blogs) };
}

export function publicPaths(content) {
  const paths = ['/', '/about', '/services', '/projects', '/blog', '/pricing', '/contact'];
  for (const [base, items] of Object.entries({
    services: content.services,
    projects: content.projects,
    blog: content.blogs,
  })) {
    for (const { slug } of items) {
      if (typeof slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
        paths.push(`/${base}/${slug}`);
      }
    }
  }
  return [...new Set(paths)];
}

export function renderPublicPage(path, content) {
  let metadata;
  const body = renderToStaticMarkup(
    <StaticRouter location={path}>
      <SiteContentProvider content={content}>
        <MetadataCollector.Provider value={value => { metadata = value; }}>
          <AppRoutes />
        </MetadataCollector.Provider>
      </SiteContentProvider>
    </StaticRouter>,
  );
  if (!metadata) throw new Error(`Missing page metadata for ${path}`);
  return { body, head: renderToStaticMarkup(<PageHead metadata={metadata} />) };
}
