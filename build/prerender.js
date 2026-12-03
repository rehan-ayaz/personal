import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { transform } from 'esbuild';

const metadataSlot = /<!-- page-metadata -->[\s\S]*?<!-- \/page-metadata -->/;
const rootSlot = '<div id="root"></div>';
const require = createRequire(import.meta.url);
const revealWithoutScript = `<noscript><style>
  #preloader { display: none !important; }
  .fade_up, .fade_down, .fade_left, .fade_right, .zoom_in, .zoom_out,
  .flip_left, .flip_right, .flip_up, .flip_down {
    opacity: 1 !important; visibility: visible !important; transform: none !important;
  }
</style></noscript>`;

export function prerenderPages() {
  let config;
  return {
    name: 'prerender-public-pages',
    apply: 'build',
    configResolved(value) { config = value; },
    async writeBundle(output) {
      const dir = resolve(config.root, output.dir);
      const template = await readFile(resolve(dir, 'index.html'), 'utf8');
      if (!metadataSlot.test(template) || !template.includes(rootSlot)) {
        throw new Error('The public HTML template is missing its metadata or app root slot.');
      }
      const renderer = await createServer({
        configFile: false,
        root: config.root,
        mode: config.mode,
        envDir: config.envDir,
        plugins: [react()],
        resolve: {
          alias: [{
            find: /^react-router-dom$/,
            replacement: require.resolve('react-router').replace(/\.js$/, '.mjs'),
          }],
        },
        optimizeDeps: { noDiscovery: true, include: [] },
        server: { middlewareMode: true, ws: false, watch: null, preTransformRequests: false },
        ssr: { noExternal: ['gsap'] },
      });

      try {
        const { loadPublicContent, publicPaths, renderPublicPage, siteUrl } =
          await renderer.ssrLoadModule('/src/prerender.jsx');
        const content = loadPublicContent();
        const paths = publicPaths(content);
        const robots = await readFile(resolve(dir, 'robots.txt'), 'utf8');
        if (!/^Sitemap: /m.test(robots)) throw new Error('robots.txt is missing its sitemap directive.');

        const pages = [...paths, '/404.html'].map(path => {
          const { body, head } = renderPublicPage(path, content);
          const file = path === '/' ? 'index.html' : path === '/404.html' ? '404.html' : path.slice(1) + '.html';
          const html = template.replace(metadataSlot, () => head + revealWithoutScript)
            .replace(rootSlot, () => `<div id="root">${body}</div>`);
          return [file, html];
        });

        const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n'
          + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
          + paths.map(path => `  <url><loc>${siteUrl(path).replaceAll('&', '&amp;')}</loc></url>\n`).join('')
          + '</urlset>\n';

        await Promise.all([
          ...pages.map(async ([name, html]) => {
            const file = resolve(dir, name);
            await mkdir(dirname(file), { recursive: true });
            await writeFile(file, html);
          }),
          writeFile(resolve(dir, 'llms.txt'), '# Rehan Ayaz\n\n> Web development portfolio, services and technical articles.\n\n## Pages\n' + paths.map(path => `- [${path === '/' ? 'Home' : path.slice(1)}](${siteUrl(path)})`).join('\n') + '\n'),
          ...['assets/css/slick.css', 'assets/js/button-motion.js'].map(async name => {
            const file = resolve(dir, name);
            const source = await readFile(file, 'utf8');
            const result = await transform(source, { loader: name.endsWith('.css') ? 'css' : 'js', minify: true, legalComments: 'inline' });
            await writeFile(file, result.code);
          }),
          writeFile(resolve(dir, 'sitemap.xml'), sitemap),
          writeFile(resolve(dir, 'robots.txt'), robots.replace(/^Sitemap: .*$/m, `Sitemap: ${siteUrl('/sitemap.xml')}`)),
        ]);
        config.logger.info(`Prerendered ${paths.length} public routes and the error page.`);
      } finally {
        await renderer.close();
      }
    },
  };
}
