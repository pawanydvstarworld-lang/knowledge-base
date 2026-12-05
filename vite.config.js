import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';

const SITE_URL = 'https://knowledge-base-eta-pink.vercel.app';

function autoSitemapPlugin() {
  return {
    name: 'auto-sitemap-generator',
    closeBundle() {
      try {
        const worksheetsDir = path.resolve(process.cwd(), 'src/worksheets');
        const distDir = path.resolve(process.cwd(), 'dist');
        if (!fs.existsSync(distDir)) return;

        const today = new Date().toISOString().split('T')[0];
        const urls = [
          { loc: `${SITE_URL}/`, priority: '1.0', changefreq: 'daily' }
        ];

        if (fs.existsSync(worksheetsDir)) {
          const files = fs.readdirSync(worksheetsDir).filter((f) => f.endsWith('.jsx'));
          for (const file of files) {
            const content = fs.readFileSync(path.join(worksheetsDir, file), 'utf-8');
            if (/hidden\s*:\s*true/.test(content)) continue;
            const slug = file.replace('.jsx', '').toLowerCase();
            urls.push({
              loc: `${SITE_URL}/${slug}`,
              priority: '0.9',
              changefreq: 'weekly'
            });
          }
        }

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
        fs.writeFileSync(path.join(distDir, 'sitemap.xml'), xml, 'utf-8');
      } catch (err) {
        console.warn('Sitemap generation skipped:', err);
      }
    }
  };
}

export default defineConfig({
  plugins: [react(), autoSitemapPlugin()],
});
