const previewOrigin = 'https://personal-teal-eta.vercel.app';

export const siteOrigin = new URL(import.meta.env.VITE_SITE_URL || previewOrigin).origin;

export function siteUrl(path = '/') {
  return new URL(path, siteOrigin).href;
}

export const defaultSocialImage = '/assets/images/header/mens.webp';

export function socialImageUrl(image = defaultSocialImage) {
  let url;
  try {
    url = new URL(image || defaultSocialImage, siteOrigin);
  } catch {
    return siteUrl(defaultSocialImage);
  }
  if (!['https:', 'http:'].includes(url.protocol)) return siteUrl(defaultSocialImage);
  if (url.hostname === 'rehanayaz.com' && url.pathname.startsWith('/assets/')) {
    return siteUrl(url.pathname + url.search);
  }
  return url.href;
}

export function homeSchema(title, profile) {
  const home = siteUrl();
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person', '@id': `${home}#person`, name: profile.name, url: home,
        jobTitle: 'Web Developer & WordPress Specialist', image: siteUrl(defaultSocialImage),
        sameAs: [
          'https://www.facebook.com/rehan.ayaz.399',
          'https://www.linkedin.com/in/rehan-ayaz/',
          'https://github.com/rehan-ayaz',
          'https://share.google/utjvSBhLUilRx9qRa',
        ],
      },
      {
        '@type': 'WebSite', '@id': `${home}#website`, url: home, name: profile.name,
        inLanguage: 'en', publisher: { '@id': `${home}#person` },
      },
      {
        '@type': 'ProfilePage', '@id': `${home}#profile`, url: home, name: title,
        isPartOf: { '@id': `${home}#website` }, mainEntity: { '@id': `${home}#person` },
      },
    ],
  };
}
