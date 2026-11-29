import { blogs, personalInfo, projects, services } from '../src/data/portfolioData.js';
import { projectCaseStudyContent } from '../src/pages/project-case-study-content.js';
import { projectDetailMedia } from '../src/pages/project-detail-media.js';
import { serviceDetailContent } from '../src/pages/service-detail-content.js';
import { siteCopy } from './site-copy.js';
import { galleryPhotos } from '../src/data/galleryContent.js';

const blogBody = {
  heading: siteCopy.BlogDetailPage.textWhyCleanArchitecturePerformanceMatter.value,
  firstParagraph: siteCopy.BlogDetailPage.multilineBuildingAWebsiteIsnTJust.value,
  leftImage: siteCopy.BlogDetailPage.mediaArchitectureDiagram.value,
  leftAlt: siteCopy.BlogDetailPage.textArchitectureDiagram.value,
  rightImage: siteCopy.BlogDetailPage.mediaCodePerformance.value,
  rightAlt: siteCopy.BlogDetailPage.textCodePerformance.value,
  secondParagraph: siteCopy.BlogDetailPage.multilineStepIntoAnEcosystemWhereTechnical.value,
  quote: siteCopy.BlogDetailPage.multilineEngineeringExcellenceIsNotAnAccident.value,
  quoteAuthor: siteCopy.BlogDetailPage.textRehanAyaz.value,
  takeawaysHeading: siteCopy.BlogDetailPage.textKeyEngineeringTakeaways.value,
  takeaways: [
    siteCopy.BlogDetailPage.textModularComponentDesignAllowsRapidFeature.value,
    siteCopy.BlogDetailPage.textSubSecondLoadTimesDirectlyCorrelate.value,
    siteCopy.BlogDetailPage.textSemanticHtml5AndJsonLdSchemas.value,
  ],
  closing: siteCopy.BlogDetailPage.multilineTurnYourWebPlatformIntoYour.value,
};

const primary = {
  name: personalInfo.name,
  brandFirstName: 'Rehan',
  brandLastName: 'Ayaz',
  role: personalInfo.role,
  email: personalInfo.email,
  phone: personalInfo.phone,
  whatsappUrl: personalInfo.whatsappUrl,
  experienceYears: personalInfo.experienceYears,
  projectsCompleted: personalInfo.projectsCompleted,
  clientSatisfaction: personalInfo.clientSatisfaction,
  happyClients: '95+',
  authorAvatar: personalInfo.authorAvatar,
  social: { ...personalInfo.social, google: 'https://share.google/utjvSBhLUilRx9qRa' },
};
export const websiteMetrics = ['projectsCompleted', 'experienceYears', 'clientSatisfaction', 'happyClients'];
const articleDefaults = blogs.map(({ content, ...article }) => ({ ...article, body: blogBody }));
export const activePostStatuses = ['Published', 'Draft', 'Pending'];
export const postStatus = post => post.status ?? 'Published';

export function publishedBlogPosts(posts) {
  return posts.filter(post => postStatus(post) === 'Published')
    .map(({ status, previousStatus, ...post }) => post);
}

const projectDefaults = projects.map(project => {
  const media = projectDetailMedia[project.slug];
  return {
    ...project,
    shortTitle: project.shortTitle || '',
    legacySlug: project.legacySlug || '',
    client: project.client || '',
    caseStudy: projectCaseStudyContent[project.slug],
    media: {
      hero: media.hero,
      supporting: media.supporting.map(({ file, alt }) => ({
        image: '/assets/images/project-details/' + project.slug + '/' + file,
        alt,
      })),
    },
  };
});
const serviceDefaults = services.map(service => {
  const detail = serviceDetailContent[service.slug];
  return {
    ...service,
    cardImage: '/assets/images/services/' + siteCopy.ServicesPage.objectServiceimages.value[service.slug],
    detail: {
      ...detail,
      images: detail.images.map(({ file, alt }) => ({
        image: '/assets/images/service-details/' + service.slug + '/' + file,
        alt,
      })),
    },
  };
});

export const siteGroups = [
  { title: 'Sitewide', sections: [
    ['personalInfo', 'Name, contact and social links'],
    ['HomeSearch', 'Homepage search and social metadata'],
    ['Header', 'Header and primary menu'],
    ['Footer', 'Footer and both link columns'],
    ['InnerPageBanner', 'Shared page banner'],
    ['MarqueeRibbon', 'Shared capabilities ribbon'],
    ['Error404', 'Page not found'],
    ['Preloader', 'Loading screen'],
  ] },
  { title: 'Homepage', sections: [
    ['Hero', 'Hero'],
    ['ToolsMarquee', 'Technology logos'],
    ['About', 'Introduction'],
    ['ServicesShowcaseSection', 'Animated services showcase'],
    ['SelectedWorkSection', 'Selected work'],
    ['Experience', 'Experience and certifications'],
    ['WhyWorkWithMe', 'Why work with me'],
    ['WorkProcess', 'Animated work process'],
    ['Testimonials', 'Capabilities marquee'],
    ['FAQSection', 'Homepage FAQs'],
    ['GallerySection', 'Gallery introduction'],
    ['gallery', 'Gallery photos'],
    ['ProjectModal', 'Service and project dialogs'],
    ['Contact', 'Homepage WhatsApp form'],
  ] },
  { title: 'About', sections: [
    ['AboutPage', 'About page metadata'],
    ['AboutBanner', 'About banner'],
    ['AboutBio', 'Biography and contact links'],
    ['AboutStats', 'About statistics'],
    ['AboutProcess', 'About process'],
    ['AboutServices', 'About service previews'],
    ['AboutContact', 'About inquiry form'],
  ] },
  { title: 'Services', sections: [
    ['ServicesPage', 'Services page and cards'],
    ['services', 'Services and detail content'],
    ['ServiceDetailPage', 'Shared service detail labels'],
  ] },
  { title: 'Projects', sections: [
    ['ProjectsPage', 'Projects listing'],
    ['projects', 'Projects and case studies'],
    ['ProjectDetailPage', 'Shared case study labels'],
    ['ProjectHighlights', 'Case study highlights heading'],
  ] },
  { title: 'Blog', sections: [
    ['BlogPage', 'Blog listing and filters'],
    ['blogs', 'Articles'],
    ['BlogDetailPage', 'Article page labels and author box'],
  ] },
  { title: 'Pricing', sections: [
    ['PricingPage', 'Pricing page and FAQs'],
    ['Pricing', 'Shared plans'],
    ['TrustStatsSection', 'Pricing trust statistics'],
  ] },
  { title: 'Contact', sections: [
    ['ContactPage', 'Contact page'],
    ['ContactCtaSection', 'Shared inquiry form'],
  ] },
  { title: 'Legal', sections: [
    ['TermsModal', 'Terms and conditions'],
    ['PrivacyModal', 'Privacy policy'],
  ] },
];

const homeTitle = 'Rehan Ayaz - Professional Web Developer & WordPress Specialist';
const homeDescription = 'Rehan Ayaz is a professional web developer and WordPress specialist creating responsive, SEO-friendly websites for businesses, bloggers, and eCommerce brands.';
const copyDefaults = Object.fromEntries(Object.entries(siteCopy).map(([key, fields]) => [
  key,
  Object.fromEntries(Object.entries(fields).map(([field, config]) => [field, config.value])),
]));
for (const [field, config] of Object.entries(siteCopy.BlogDetailPage)) {
  if (Object.values(blogBody).includes(config.value) || blogBody.takeaways.includes(config.value)) {
    if (field !== 'textRehanAyaz') delete copyDefaults.BlogDetailPage[field];
  }
}

export const siteDefaults = {
  ...copyDefaults,
  personalInfo: primary,
  projects: projectDefaults,
  services: serviceDefaults,
  blogs: articleDefaults,
  gallery: galleryPhotos,
  HomeSearch: {
    title: homeTitle,
    description: homeDescription,
    socialImage: 'https://rehanayaz.com/assets/images/header/mens.png',
    socialImageAlt: 'Portfolio hero portrait of Rehan Ayaz',
  },
};

export const sectionPermission = key => ({
  Header: 'appearance', Footer: 'appearance', InnerPageBanner: 'appearance', personalInfo: 'settings',
  Contact: 'leads', AboutContact: 'leads', ContactCtaSection: 'leads', HomeSearch: 'seo',
  gallery: 'media',
})[key] || 'content';

export function valueKind(key, value) {
  if (/^(url|href|link|to|path|whatsappUrl)$/i.test(key)) return 'link';
  if (/^(src|image|coverImg|desktopImg|mobileImg|authorAvatar|socialImage|logo|avatar|poster|darkLogo|lightLogo|leftImage|rightImage)$/i.test(key)) return 'media';
  if (/^(facebook|linkedin|github|google|whatsapp)$/i.test(key)) return 'link';
  if (key === 'email') return 'email';
  if (typeof value === 'string' && (value.startsWith('https://') || /^\/(assets|gallery|audio|api\/site\/media)\//.test(value))) return 'link';
  return typeof value === 'string' && value.length > 100 ? 'multiline' : typeof value;
}

export function safeSiteUrl(value, kind) {
  if (value === '' || /^[#?][^\s]*$/.test(value)) return kind === 'link' || value === '';
  if (value !== value.trim() || /[\u0000-\u001F\u007F\\]/.test(value) || value.startsWith('//')) return false;
  const match = /^([a-z][a-z\d+.-]*):/i.exec(value);
  if (!match) return true;
  const protocol = match[1].toLowerCase();
  if (['https', 'http'].includes(protocol)) {
    if (kind === 'media' && protocol === 'http') return false;
    try {
      const url = new URL(value);
      return !url.username && !url.password && Boolean(url.hostname);
    } catch { return false; }
  }
  return kind === 'link' && ['mailto', 'tel'].includes(protocol);
}

function validateValue(value, sample, path, kind) {
  if (Array.isArray(sample)) {
    if (!Array.isArray(value) || value.length > 200) throw new Error(path + ' must be a list with up to 200 entries.');
    if (!sample.length) {
      value.forEach(item => validateValue(item, '', path));
      return;
    }
    if (sample.every(item => typeof item === 'string' && item.startsWith('/'))) {
      value.forEach((item, index) => validateValue(item, sample[0], path + ' ' + (index + 1), 'link'));
      return;
    }
    if (typeof sample[0] === 'object' || sample.every(item => typeof item === typeof sample[0])) {
      value.forEach((item, index) => validateValue(item, sample[0], path + ' ' + (index + 1)));
      return;
    }
    if (value.length !== sample.length) throw new Error(path + ' needs all its fields.');
    value.forEach((item, index) => validateValue(item, sample[index], path + ' ' + (index + 1)));
    return;
  }
  if (sample && typeof sample === 'object') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(path + ' must be an object.');
    for (const key of Object.keys(sample)) {
      if (!Object.hasOwn(value, key)) throw new Error('Missing ' + key + ' in ' + path + '.');
    }
    for (const [key, field] of Object.entries(value)) {
      if (!Object.hasOwn(sample, key)) throw new Error('Unknown field in ' + path + '.');
      validateValue(field, sample[key], path + ' / ' + key, valueKind(key, sample[key]));
    }
    return;
  }
  if (typeof value !== typeof sample) throw new Error(path + ' has an invalid value.');
  if (typeof value === 'string') {
    if (value.length > 20000) throw new Error(path + ' is too long.');
    if (['link', 'media'].includes(kind) && !safeSiteUrl(value, kind)) throw new Error(path + ' needs a valid URL.');
    if (kind === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new Error(path + ' needs a valid email address.');
    if (path.endsWith(' / metric') && !websiteMetrics.includes(value)) throw new Error(path + ' needs an existing website statistic.');
  }
}

export function validateSiteSection(key, value) {
  if (!Object.hasOwn(siteDefaults, key)) throw new Error('Unknown website section.');
  const defaultValue = siteDefaults[key];
  if (Array.isArray(defaultValue) && ['projects', 'services', 'blogs', 'gallery'].includes(key)) {
    if (!Array.isArray(value) || value.length > 200 || new Set(value.map(item => item?.id)).size !== value.length) {
      throw new Error('This collection requires distinct record IDs and up to 200 items.');
    }
    const slugs = new Set();
    for (const record of value) {
      if (!record || typeof record.id !== 'string' || !/^[a-z0-9-]{1,120}$/.test(record.id)) throw new Error('Invalid record ID.');
      if (key === 'gallery') {
        validateValue(record, galleryItemShape, key);
        if (typeof record.src !== 'string' || !record.src) throw new Error('Every gallery item needs an image.');
        continue;
      }
      const original = defaultValue.find(item => item.id === record.id);
      const values = original || defaultValue[0];
      if (key === 'blogs') {
        const { status, previousStatus, ...article } = record;
        if ((Object.hasOwn(record, 'status') && ![...activePostStatuses, 'Trash'].includes(status)) ||
          (Object.hasOwn(record, 'previousStatus') && (status !== 'Trash' || !activePostStatuses.includes(previousStatus)))) {
          throw new Error('Invalid article status.');
        }
        validateValue(article, values, key);
      } else {
        validateValue(record, values, key);
      }
      if (!record.title?.trim() || typeof record.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(record.slug) || slugs.has(record.slug)) {
        throw new Error('Every record requires a title and unique URL slug.');
      }
      if (original && record.slug !== original.slug) throw new Error('The URL of an existing page is fixed.');
      if (key === 'services' && (!record.cardImage || record.detail?.images?.length !== 3 || record.detail.images.some(image => !image.image))) {
        throw new Error('A service needs a listing image and its three detail images.');
      }
      if (key === 'projects' && (!record.desktopImg || !record.mobileImg || !record.caseStudy || !record.media || !Array.isArray(record.highlights))) {
        throw new Error('A project needs desktop and mobile images, a case study and highlights.');
      }
      if (key === 'blogs' && (!record.body || typeof record.category !== 'string')) throw new Error('An article needs a category and article body.');
      slugs.add(record.slug);
    }
    return value;
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid section content.');
  for (const [field, item] of Object.entries(value)) {
    if (!Object.hasOwn(defaultValue, field)) throw new Error('Unknown field ' + field + '.');
    validateValue(item, defaultValue[field], field, siteCopy[key]?.[field]?.kind ?? valueKind(field, defaultValue[field]));
    if (key === 'AboutProcess' && field === 'listProcess' && item.some(entry => entry.length !== 2)) {
      throw new Error('Each process step needs a title and description.');
    }
    if (key === 'AboutServices' && field === 'listOfferings' && item.some(entry => !entry.title.trim() || !/^[a-z0-9-]+$/.test(entry.slug) || !entry.image)) {
      throw new Error('Each service card needs a title, service URL slug and image.');
    }
  }
  if (key === 'personalInfo' && value.whatsappUrl && !/^https:\/\/wa\.me\/\d+\/?$/.test(value.whatsappUrl)) {
    throw new Error('Use a WhatsApp link in the format https://wa.me/ followed by the phone number.');
  }
  if (key === 'personalInfo') {
    for (const field of websiteMetrics) {
      if (value[field] !== undefined && !/^\d{1,7}[+%]?$/.test(value[field])) throw new Error(field + ' must be a number with an optional + or %.');
    }
  }
  return { ...defaultValue, ...value };
}

const galleryItemShape = { id: '', src: '/gallery/gallery-01.jpg', alt: '', title: '', category: '' };

export function mergeSiteContent(stored = {}) {
  return Object.fromEntries(Object.entries(siteDefaults).map(([key, fallback]) => {
    const value = stored[key];
    if (value === undefined || value === null) return [key, fallback];
    try { return [key, validateSiteSection(key, value)]; }
    catch { return [key, fallback]; }
  }));
}


