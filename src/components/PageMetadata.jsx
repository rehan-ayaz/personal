import React, { createContext, useContext, useEffect } from 'react';
import { siteUrl, socialImageUrl } from '../data/site-seo.js';

export const MetadataCollector = createContext(null);

export const privateMetadata = {
  title: 'Rehan Ayaz',
  robots: 'noindex, follow',
};

export const notFoundMetadata = {
  ...privateMetadata,
  title: '404 Page Not Found | Rehan Ayaz',
  description: 'The page you are looking for could not be found. Explore the Rehan Ayaz portfolio.',
};

function headElements(metadata) {
  const { title, description, path, image, imageAlt, schema = [], type = 'website', robots = 'index, follow' } = metadata;
  const canonical = path && siteUrl(path);
  const social = canonical ? {
    title,
    description,
    image: socialImageUrl(image),
    'image:alt': imageAlt || 'Portfolio hero portrait of Rehan Ayaz',
  } : {};

  const elements = [['title', {}, title], ['meta', { name: 'robots', content: robots }]];
  if (description) elements.push(['meta', { name: 'description', content: description }]);
  if (canonical) {
    elements.push(
      ['link', { rel: 'canonical', href: canonical }],
      ['meta', { property: 'og:url', content: canonical }],
      ['meta', { property: 'og:type', content: type }],
      ['meta', { property: 'og:site_name', content: 'Rehan Ayaz' }],
      ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    );
    for (const [name, content] of Object.entries(social)) {
      if (!content) continue;
      elements.push(['meta', { property: `og:${name}`, content }], ['meta', { name: `twitter:${name}`, content }]);
    }
  }
  for (const entry of schema) {
    elements.push(['script', { type: 'application/ld+json' }, JSON.stringify(entry).replaceAll('<', '\\u003c')]);
  }
  return elements;
}

export function PageHead({ metadata }) {
  return headElements(metadata).map(([tag, props, content], index) => React.createElement(tag, {
    ...props,
    key: index,
    'data-page-meta': '',
    ...(tag === 'script' && { dangerouslySetInnerHTML: { __html: content } }),
  }, tag === 'title' ? content : undefined));
}

export function usePageMetadata(metadata) {
  const collect = useContext(MetadataCollector);
  if (collect) collect(metadata);

  const serialized = JSON.stringify(metadata);
  useEffect(() => {
    const next = document.createDocumentFragment();
    for (const [tag, props, content] of headElements(JSON.parse(serialized))) {
      const element = document.createElement(tag);
      element.setAttribute('data-page-meta', '');
      for (const [name, value] of Object.entries(props)) element.setAttribute(name, value);
      if (content) element.textContent = content;
      next.append(element);
    }
    document.head.querySelectorAll('[data-page-meta]').forEach(element => element.remove());
    document.head.append(next);
  }, [serialized]);
}
