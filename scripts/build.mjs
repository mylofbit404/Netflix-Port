import { readFile, writeFile, readdir, mkdir, cp, rm, stat } from 'node:fs/promises';
import { join, dirname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const SRC = join(ROOT, 'src');
const PUBLIC = join(ROOT, 'public');
const DIST = join(ROOT, 'dist');

function attr(meta, name, fallback) {
  const match = meta.match(new RegExp(`@${name}\\s+(.+)`));
  return match ? match[1].trim() : fallback;
}

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function loadPartial(name) {
  return readFile(join(SRC, 'partials', `${name}.html`), 'utf8');
}

async function main() {
  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });

  const [header, headerMinimal, footer, footerMinimal] = await Promise.all([
    loadPartial('header'),
    loadPartial('header-minimal'),
    loadPartial('footer'),
    loadPartial('footer-minimal'),
  ]);

  const pagesDir = join(SRC, 'pages');
  const files = (await readdir(pagesDir)).filter((f) => f.endsWith('.html'));

  for (const file of files) {
    const raw = await readFile(join(pagesDir, file), 'utf8');

    const metaMatch = raw.match(/<!--([\s\S]*?)-->/);
    const meta = metaMatch ? metaMatch[1] : '';
    let body = metaMatch ? raw.slice(metaMatch[0].length).trimStart() : raw;

    const title = attr(meta, 'title', 'Netflix');
    const description = attr(
      meta,
      'desc',
      'Watch Netflix movies and TV shows online. Recreation of the Netflix.com marketing site.'
    );
    const headerVariant = attr(meta, 'header', 'default');
    const footerVariant = attr(meta, 'footer', 'default');
    const bodyClass = attr(meta, 'bodyclass', '');
    const route = attr(meta, 'route', null);
    const aliases = attr(meta, 'alias', null);
    const noindex = attr(meta, 'noindex', null);

    const headerHtml = headerVariant === 'minimal' ? headerMinimal : header;
    const footerHtml = footerVariant === 'minimal' ? footerMinimal : footer;

    body = await resolveIncludes(body, pagesDir);

    const html = `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta name="theme-color" content="#000000">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" href="/assets/img/netflix-logo.png">
<link rel="apple-touch-icon" href="/assets/img/app-icon-152.jpg">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preload" href="/assets/fonts/netflix-sans-variable.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/netflix-sans-mono.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/site.css">
${bodyClass === 'home' ? `<link rel="preload" as="image" href="/assets/img/hero-small.jpg" media="(max-width: 599px)">
<link rel="preload" as="image" href="/assets/img/hero-medium.jpg" media="(min-width: 600px) and (max-width: 1099px)">
<link rel="preload" as="image" href="/assets/img/hero-large.jpg" media="(min-width: 1100px)">` : ''}
</head>
<body class="${escapeHtml(bodyClass)}">
${headerHtml}
<main id="main">
${body}
</main>
${footerHtml}
<script type="module" src="/assets/js/site.js"></script>
</body>
</html>
`;

    const outName = file === 'index.html' ? 'index.html' : `${file.replace(/\.html$/, '')}.html`;
    const outPath = join(DIST, outName);
    await mkdir(dirname(outPath), { recursive: true });
    await writeFile(outPath, html, 'utf8');

    const extraRoutes = [];
    if (route) extraRoutes.push(route);
    if (aliases) extraRoutes.push(...aliases.split(',').map((a) => a.trim()).filter(Boolean));
    for (const r of extraRoutes) {
      const aliasPath = join(DIST, r, 'index.html');
      await mkdir(dirname(aliasPath), { recursive: true });
      await writeFile(aliasPath, html, 'utf8');
    }
  }

  if (await exists(PUBLIC)) {
    await cp(PUBLIC, DIST, { recursive: true });
  }

  // minify CSS (no dependency)
  const cssPath = join(DIST, 'assets', 'css', 'site.css');
  if (await exists(cssPath)) {
    const rawCss = await readFile(cssPath, 'utf8');
    const minCss = rawCss
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\s+/g, ' ')
      .replace(/\s*([{}:;,>+~])\s*/g, '$1')
      .replace(/;}/g, '}')
      .trim();
    await writeFile(cssPath, minCss, 'utf8');
  }

  await writeFile(
    join(DIST, '404.html'),
    await readFile(join(DIST, 'not-found.html'), 'utf8').catch(() => '<!doctype html><title>404</title><h1>Not found</h1>'),
    'utf8'
  );

  await writeFile(join(DIST, 'robots.txt'), 'User-agent: *\nAllow: /\n', 'utf8');

  const manifest = {
    name: 'Netflix Port',
    short_name: 'Netflix',
    start_url: '/',
    display: 'standalone',
    background_color: '#000000',
    theme_color: '#000000',
    icons: [
      { src: '/assets/img/app-icon-152.jpg', sizes: '152x152', type: 'image/jpeg' },
      { src: '/assets/img/netflix-logo.png', sizes: 'any', type: 'image/png' },
    ],
  };
  await writeFile(join(DIST, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2), 'utf8');

  console.log(`[OK] Built ${files.length} pages into ${DIST}`);
}

async function resolveIncludes(text, pagesDir) {
  // inline SVG icons
  const iconRe = /\{\{icon:([^}]+)\}\}/g;
  let iconMatch;
  while ((iconMatch = iconRe.exec(text)) !== null) {
    const name = iconMatch[1].trim();
    try {
      let svg = await readFile(join(PUBLIC, 'assets', 'img', `${name}.svg`), 'utf8');
      svg = svg.trim()
        .replace(/id="([^"]+)"/g, `id="${name}-$1"`)
        .replace(/url\(#([^)]+)\)/g, `url(#${name}-$1)`)
        .replace(/(xlink:href|href)="#([^"]+)"/g, `$1="#${name}-$2"`);
      text = text.split(iconMatch[0]).join(svg);
    } catch { /* skip */ }
  }
  const re = /\{\{include:([^}]+)\}\}/g;
  let out = text;
  let match;
  while ((match = re.exec(text)) !== null) {
    const rel = match[1].trim();
    const fragPath = normalize(join(pagesDir, '..', rel));
    try {
      const frag = await readFile(fragPath, 'utf8');
      out = out.split(match[0]).join(frag.trim());
    } catch {
      out = out.split(match[0]).join('');
    }
  }
  return out;
}

async function exists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

main().catch((err) => {
  console.error('[ERROR] Build failed:', err);
  process.exit(1);
});
