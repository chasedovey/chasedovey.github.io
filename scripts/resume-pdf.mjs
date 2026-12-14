// Prints /resume/ to public/chase-dovey-resume.pdf. Run with `npm run resume` after changing the résumé.
// Needs Playwright with Chromium available on the machine.
import { preview } from 'astro';
import { createRequire } from 'node:module';

// Loaded this way so a globally installed Playwright is found too.
const { chromium } = createRequire(import.meta.url)('playwright');

const server = await preview({ server: { port: 4399 }, logLevel: 'silent' });
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.emulateMedia({ media: 'print', colorScheme: 'light' });
  await page.goto('http://localhost:4399/resume/', { waitUntil: 'networkidle' });
  await page.pdf({ path: 'public/chase-dovey-resume.pdf', format: 'Letter', margin: { top: '0.6in', bottom: '0.6in', left: '0.7in', right: '0.7in' } });
  console.log('Wrote public/chase-dovey-resume.pdf');
} finally {
  await browser.close();
  await server.stop();
}
