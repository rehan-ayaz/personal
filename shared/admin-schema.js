const text = (key, label, required = false) => ({ key, label, type: 'text', required });
const area = (key, label, required = false) => ({ key, label, type: 'textarea', required });
const choice = (key, label, options) => ({ key, label, type: 'select', options });
const json = (key, label) => ({ key, label, type: 'json' });
const status = choice('status', 'Status', ['Draft', 'Published', 'Archived']);
const title = text('title', 'Title', true);
const slug = text('slug', 'URL slug', true);
const description = area('description', 'Description');

export const collections = {
  blogs: { title: 'Blog Posts', fields: [title, slug, status, text('category', 'Category'), text('author', 'Author'), text('coverImg', 'Cover image URL'), area('excerpt', 'Excerpt'), area('content', 'Article content'), json('tags', 'Tags')] },
  categories: { title: 'Categories', fields: [text('name', 'Name', true), slug, description] },
  tags: { title: 'Tags', fields: [text('name', 'Name', true), slug] },
  projects: { title: 'Projects', fields: [title, slug, status, text('shortTitle', 'Banner title'), text('category', 'Category'), text('client', 'Client'), text('tag', 'Project type'), text('focus', 'Focus'), area('desc', 'Summary'), area('overview', 'Overview'), area('objective', 'Project goals'), area('solution', 'What I did'), text('desktopImg', 'Main image URL'), text('mobileImg', 'Mobile image URL'), json('highlights', 'Key highlights'), json('techStack', 'Tools')] },
  services: { title: 'Services', fields: [title, slug, status, text('shortTitle', 'Banner title'), area('shortDesc', 'Summary'), area('fullDesc', 'Service description'), json('capabilities', 'Capabilities'), json('process', 'Process'), json('faqs', 'Frequently asked questions'), json('techStack', 'Tools')] },
  testimonials: { title: 'Testimonials', fields: [text('name', 'Client name', true), text('position', 'Position'), area('content', 'Review', true), choice('status', 'Status', ['Pending', 'Approved', 'Archived'])] },
  team: { title: 'Team Members', fields: [text('name', 'Name', true), text('designation', 'Position'), { key: 'email', label: 'Email', type: 'email' }, text('linkedin', 'LinkedIn URL'), choice('status', 'Status', ['Active', 'Inactive'])] },
  faqs: { title: 'FAQs', fields: [text('q', 'Question', true), area('a', 'Answer', true), text('category', 'Category'), status] },
  folders: { title: 'Folders', fields: [text('name', 'Folder name', true), description] },
  forms: { title: 'Forms', fields: [text('name', 'Form name', true), description, choice('status', 'Status', ['Active', 'Inactive']), json('fields', 'Field definitions')] },
  submissions: { title: 'Submissions', fields: [text('name', 'Name', true), { key: 'email', label: 'Email', type: 'email', required: true }, text('form', 'Form'), area('message', 'Message', true), choice('status', 'Status', ['New', 'Reviewed', 'Replied', 'Archived'])] },
  subscribers: { title: 'Subscribers', fields: [{ key: 'email', label: 'Email', type: 'email', required: true }, text('name', 'Name'), choice('status', 'Status', ['Subscribed', 'Unsubscribed']), text('source', 'Source')] },
  leads: { title: 'Leads', fields: [text('name', 'Name', true), { key: 'email', label: 'Email', type: 'email', required: true }, text('company', 'Company'), text('service', 'Service'), choice('status', 'Status', ['New', 'Qualified', 'Proposal Sent', 'Converted', 'Closed']), choice('priority', 'Priority', ['Normal', 'High', 'Low']), { key: 'value', label: 'Estimated value', type: 'number' }, area('notes', 'Notes')] },
  redirects: { title: 'Redirects', fields: [text('source', 'Source path', true), text('target', 'Destination path', true), choice('status', 'HTTP status', ['301', '302'])] },
  schemas: { title: 'Structured Data', fields: [text('name', 'Name', true), text('path', 'Page path', true), json('schema', 'JSON-LD document')] },
  menus: { title: 'Navigation Menus', fields: [text('name', 'Menu name', true), choice('location', 'Location', ['Header', 'Footer']), json('items', 'Menu items')] },
  campaigns: { title: 'Campaigns', fields: [text('name', 'Campaign name', true), choice('status', 'Status', ['Draft', 'Planned', 'Completed', 'Archived']), text('channel', 'Channel'), { key: 'startDate', label: 'Start date', type: 'date' }, { key: 'endDate', label: 'End date', type: 'date' }, area('content', 'Campaign brief')] },
  integrations: { title: 'Integrations', fields: [text('name', 'Provider name', true), text('url', 'Provider URL'), text('purpose', 'Purpose'), choice('status', 'Configuration', ['Not configured', 'Configured', 'Disabled']), area('notes', 'Configuration notes')] },
  notifications: { title: 'Notifications', fields: [title, area('message', 'Message', true), choice('status', 'Status', ['Unread', 'Read'])] },
};

export const settingsSchemas = {
  general: [text('siteName', 'Site name', true), text('siteUrl', 'Website URL', true), { key: 'adminEmail', label: 'Contact email', type: 'email' }, text('contactPhone', 'Contact phone'), text('timezone', 'Timezone')],
  header: [text('brandName', 'Brand name'), text('logo', 'Logo URL'), text('contactLabel', 'Contact label'), text('contactUrl', 'Contact URL')],
  footer: [area('description', 'Description'), text('copyright', 'Copyright'), json('links', 'Footer links')],
  theme: [choice('mode', 'Appearance', ['dark', 'light', 'system']), { key: 'accent', label: 'Accent color', type: 'color' }, choice('density', 'Table density', ['comfortable', 'compact'])],
  email: [text('host', 'SMTP host'), { key: 'port', label: 'SMTP port', type: 'number' }, text('username', 'SMTP username'), { key: 'from', label: 'From address', type: 'email' }, choice('encryption', 'Encryption', ['TLS', 'STARTTLS']), area('notes', 'Delivery configuration notes')],
  tracking: [text('analyticsId', 'Analytics property ID'), text('tagManagerId', 'Tag Manager ID'), text('pixelId', 'Pixel ID'), choice('consent', 'Consent policy', ['Required', 'Disabled'])],
  notificationPreferences: [choice('leadAlerts', 'Lead alerts', ['Enabled', 'Disabled']), choice('contentAlerts', 'Content change alerts', ['Enabled', 'Disabled']), choice('securityAlerts', 'Security alerts', ['Enabled', 'Disabled'])],
};

const page = (slug, title, kind, resource) => ({ slug, title, kind, resource });
export const adminGroups = [
  { title: 'Dashboard', icon: 'dashboard-line', pages: [page('dashboards/sales', 'Overview', 'overview'), page('dashboards/analytics', 'Analytics', 'analytics')] },
  { title: 'Content Management', icon: 'file-text-line', pages: Object.entries(collections).filter(([key]) => ['blogs', 'categories', 'tags', 'projects', 'services', 'testimonials', 'team', 'faqs'].includes(key)).map(([key, value]) => page('content/' + (key === 'blogs' ? 'blog-posts' : key), value.title, 'collection', key)) },
  { title: 'Media Library', icon: 'image-line', pages: [page('media/all-media', 'All Media', 'media'), page('media/folders', 'Folders', 'collection', 'folders')] },
  { title: 'SEO Management', icon: 'search-line', pages: [page('seo/overview', 'SEO Overview', 'seo'), page('seo/schema', 'Structured Data', 'collection', 'schemas'), page('seo/redirects', 'Redirects', 'collection', 'redirects'), page('seo/audit', 'SEO Audit', 'audit'), page('seo/sitemap', 'Sitemap', 'sitemap')] },
  { title: 'Forms & Leads', icon: 'contacts-line', pages: [page('forms-leads/all-forms', 'All Forms', 'collection', 'forms'), page('forms-leads/submissions', 'Submissions', 'collection', 'submissions'), page('forms-leads/subscribers', 'Subscribers', 'collection', 'subscribers'), page('forms-leads/leads', 'Leads', 'collection', 'leads')] },
  { title: 'Appearance', icon: 'palette-line', pages: [page('appearance/menus', 'Menus', 'collection', 'menus'), page('appearance/header', 'Header', 'settings', 'header'), page('appearance/footer', 'Footer', 'settings', 'footer'), page('appearance/theme-settings', 'Theme Settings', 'settings', 'theme')] },
  { title: 'Marketing', icon: 'megaphone-line', pages: [page('marketing/integrations', 'Integrations', 'collection', 'integrations'), page('marketing/tracking', 'Tracking', 'settings', 'tracking'), page('marketing/campaigns', 'Campaigns', 'collection', 'campaigns')] },
  { title: 'Users & Roles', icon: 'team-line', pages: [page('users-roles/all-users', 'All Users', 'users'), page('users-roles/roles-permissions', 'Roles & Permissions', 'roles')] },
  { title: 'Security & System', icon: 'shield-check-line', pages: [page('security-system/activity-logs', 'Activity Logs', 'activity'), page('security-system/backups', 'Backups', 'backups'), page('security-system/performance', 'Performance', 'performance'), page('security-system/error-logs', 'Error Logs', 'errors')] },
  { title: 'Settings', icon: 'settings-3-line', pages: [page('settings/general', 'General', 'settings', 'general'), page('settings/email', 'Email', 'settings', 'email'), page('settings/notifications', 'Notifications', 'settings', 'notificationPreferences'), page('settings/api-settings', 'API Settings', 'tokens')] },
];
export const adminPages = adminGroups.flatMap(group => group.pages.map(item => ({ ...item, group: group.title })));
export const permissions = ['content', 'media', 'seo', 'leads', 'appearance', 'marketing', 'users', 'system', 'settings'];
export function pagePermission(page) {
  const group = page.slug.split('/')[0];
  return ({ content: 'content', media: 'media', seo: 'seo', 'forms-leads': 'leads', appearance: 'appearance', marketing: 'marketing', 'users-roles': 'users', 'security-system': 'system', settings: 'settings' })[group];
}
export function collectionPermission(name) {
  if (['folders'].includes(name)) return 'media';
  if (['redirects', 'schemas'].includes(name)) return 'seo';
  if (['forms', 'submissions', 'subscribers', 'leads'].includes(name)) return 'leads';
  if (name === 'menus') return 'appearance';
  if (['campaigns', 'integrations'].includes(name)) return 'marketing';
  if (name === 'notifications') return 'settings';
  return 'content';
}
