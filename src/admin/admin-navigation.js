import { adminPages, pagePermission } from '../../shared/admin-schema.js';
import { sectionPermission, siteGroups } from '../../shared/site-content.js';

export const dashboard = 'dashboards/sales';
export const posts = 'content/blog-posts';
export const adminPath = slug => '/admin/' + slug;
export const editorPath = (slug, action, id) => adminPath(`${slug}/${action}${id === undefined ? '' : '/' + encodeURIComponent(id)}`);

const editorTitles = {
  posts: { new: 'Add New Post', edit: 'Edit Post', preview: 'Preview Post' },
  collection: { new: 'Add record', edit: 'Edit record' },
  media: { new: 'Upload Media', edit: 'Edit Media Details' },
  users: { new: 'Add User', edit: 'Edit User' },
  roles: { new: 'Add Role', edit: 'Edit Role Permissions' },
  tokens: { new: 'Create API Token' },
};

const projectConsole = 'https://supabase.com/dashboard/project/xrmnaiaqgofriqngebkf';
const editors = Object.fromEntries(siteGroups.flatMap(group => group.sections.map(([key, title]) => [
  key, { slug: 'site/' + key, title, kind: 'site', resource: key, group: group.title },
])));
const specialPages = {
  [posts]: { title: 'Posts', kind: 'posts', group: 'Posts' },
  'seo/performance': { title: 'Performance', kind: 'searchPerformance', group: 'Tools' },
  'content/comments': { title: 'Comments', kind: 'comments', group: 'Comments' },
  'appearance/theme-settings': { title: 'Appearance', kind: 'preferences', group: 'Appearance' },
  'pages/profile': { title: 'Account Profile', kind: 'profile', group: 'Settings' },
  'pages/notifications': { title: 'Notifications', kind: 'collection', resource: 'notifications', group: 'Settings' },
  'appearance/menus': { title: 'Primary Menu', kind: 'site', resource: 'Header', group: 'Menus', fields: ['listNavitems'] },
  'appearance/footer-menu': { title: 'Footer Menus', kind: 'site', resource: 'Footer', group: 'Menus', fields: ['listMenuleft', 'listMenuright'] },
};
const aliases = {
  'content/projects': 'projects',
  'content/services': 'services',
  'content/faqs': 'FAQSection',
  'appearance/header': 'Header',
  'appearance/footer': 'Footer',
  'settings/general': 'personalInfo',
  'forms-leads/all-forms': 'ContactCtaSection',
  'pages/profile-settings': 'personalInfo',
};
const legacy = Object.fromEntries(adminPages.map(page => [page.slug, page]));
const cloudPages = {
  'users-roles/all-users': ['Supabase Auth Users', '/auth/users'],
  'users-roles/roles-permissions': ['Supabase Roles and Policies', '/database/policies'],
  'dashboards/analytics': ['Supabase Project Activity', ''],
  'security-system/activity-logs': ['Supabase Logs', '/logs'],
  'security-system/backups': ['Supabase Backups', '/database/backups/scheduled'],
  'settings/email': ['Supabase Auth Email and SMTP', '/auth/templates'],
};
const cloudKinds = new Set(['site', 'posts', 'overview', 'comments', 'profile', 'preferences', 'media', 'searchPerformance']);
const edit = key => editors[key].slug;
const group = title => siteGroups.find(item => item.title === title).sections.map(([key]) => key);

export const adminNavigation = [
  { title: 'Dashboard', icon: 'dashboard', pages: [dashboard] },
  { title: 'Home', icon: 'home', pages: ['HomeSearch', ...group('Homepage').filter(key => !['Contact', 'gallery', 'GallerySection'].includes(key)), 'Preloader'].map(edit) },
  { title: 'Posts', icon: 'posts', primary: true, pages: [posts, edit('BlogPage'), edit('BlogDetailPage')] },
  { title: 'Media', icon: 'media', pages: ['media/all-media', edit('GallerySection'), edit('gallery'), 'media/folders'] },
  { title: 'Comments', icon: 'comments', pages: ['content/comments'] },
  { title: 'Header - Footer', icon: 'layout', pages: [edit('Header'), edit('Footer')] },
  { title: 'Contact Forms', icon: 'forms', pages: [edit('Contact'), edit('AboutContact'), edit('ContactCtaSection'), 'forms-leads/submissions'] },
  { title: 'Menus', icon: 'menus', pages: ['appearance/menus', 'appearance/footer-menu'] },
  { title: 'Appearance', icon: 'palette', pages: ['appearance/theme-settings'] },
  { title: 'Users', icon: 'users', pages: ['users-roles/all-users', 'users-roles/roles-permissions'] },
  { title: 'Tools', icon: 'tools', pages: ['seo/performance', 'dashboards/analytics', 'seo/audit', 'seo/sitemap'] },
  { title: 'Security', icon: 'shield', pages: ['security-system/activity-logs', 'security-system/backups', 'security-system/performance', 'security-system/error-logs'] },
  { title: 'Mail SMTP', icon: 'mail', pages: ['settings/email'] },
  { title: 'Settings', icon: 'settings', pages: [edit('personalInfo'), 'settings/notifications', 'settings/api-settings'] },
];

const editorPages = Object.fromEntries(Object.values(editors).map(page => [page.slug, page]));
const groupsBySlug = Object.fromEntries(adminNavigation.flatMap(item => item.pages.map(slug => [slug, item.title])));

export function getAdminPage(slug, cloud = false) {
  if (slug === 'site/blogs') slug = posts;
  const editor = /^(.+)\/(new|edit|preview)(?:\/([^/]+))?$/.exec(slug);
  if (editor) {
    const [, parent, action, encodedId] = editor;
    if ((action === 'new') !== (encodedId === undefined)) return null;
    const base = getAdminPage(parent, cloud);
    const title = editorTitles[base?.kind]?.[action];
    if (!title || base.action || (cloud && base.kind !== 'posts' && !(base.kind === 'media' && action === 'new'))) return null;
    let id;
    try { id = encodedId === undefined ? undefined : decodeURIComponent(encodedId); }
    catch { return null; }
    return { ...base, parentSlug: base.slug, slug, action, id,
      title: base.slug === 'seo/page-seo' ? action === 'new' ? 'Add Page SEO' : 'Edit Page SEO' : title };
  }
  const alias = aliases[slug];
  const page = specialPages[slug] || editorPages[slug] || (alias && editors[alias]) || legacy[slug];
  if (!page) return null;

  const canonical = alias ? page.slug : slug;
  const title = ({
    [dashboard]: 'Dashboard',
    'settings/email': 'Mail SMTP',
    'users-roles/all-users': 'Users',
  })[slug] || page.title;
  const result = { ...page, slug: canonical, title, group: groupsBySlug[canonical] || page.group };
  if (!cloud) return result;
  const consolePage = cloudPages[slug];
  if (consolePage) return { ...result, kind: 'console', consoleLabel: consolePage[0], href: projectConsole + consolePage[1] };
  if (cloudKinds.has(page.kind) || slug === 'forms-leads/submissions') return result;
  return null;
}

export function canAccessAdminPage(page, permissions) {
  if (!page) return false;
  const slug = page.parentSlug || page.slug;
  const permission = page.kind === 'site' ? sectionPermission(page.resource)
    : ['profile', 'preferences'].includes(page.kind) ? null
    : slug === 'pages/notifications' ? 'settings' : pagePermission({ slug });
  return !permission || permissions.includes('*') || permissions.includes(permission);
}

export function navigationFor(permissions, cloud) {
  return adminNavigation.map(item => ({
    ...item, pages: item.pages.map(slug => getAdminPage(slug, cloud)).filter(page => canAccessAdminPage(page, permissions)),
  })).filter(item => item.pages.length);
}

