import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const PORT = 4173;
const BASE_URL = `http://localhost:${PORT}/`;
const REPORT_ONLY = process.argv.includes('--report-only');

const VIEWPORTS = [
  { width: 320, height: 640 },
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1366, height: 768 },
];

const SCREENSHOT_ROUTES = new Set([
  'contents',
  'lesson/u1-l1',
  'lesson/u3-l2',
  'map',
  'glossary',
  'prompts',
]);

function loadLessonIds() {
  const indexPath = path.resolve('src/data/units/index.ts');
  const indexSrc = fs.readFileSync(indexPath, 'utf8');
  const unitImports = [...indexSrc.matchAll(/from\s+['"](\.\/unit\d+)['"]/g)].map(
    (m) => m[1]
  );

  const ids = [];
  const seen = new Set();
  for (const rel of unitImports) {
    const filePath = path.resolve('src/data/units', `${rel}.ts`);
    if (!fs.existsSync(filePath)) continue;
    const src = fs.readFileSync(filePath, 'utf8');
    for (const match of src.matchAll(/\bid:\s*['"](u\d+-l\d+)['"]/g)) {
      const id = match[1];
      if (!seen.has(id)) {
        seen.add(id);
        ids.push(id);
      }
    }
  }
  return ids;
}

function resolveBrowserExecutable() {
  const defaultPath = chromium.executablePath();
  if (defaultPath && fs.existsSync(defaultPath)) {
    return undefined;
  }

  const candidates = [
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  return undefined;
}

function startPreviewServer() {
  const child = spawn(
    'npx',
    ['vite', 'preview', '--port', String(PORT), '--strictPort'],
    {
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: true,
    }
  );

  let logs = '';
  child.stdout?.on('data', (chunk) => {
    logs += chunk.toString();
  });
  child.stderr?.on('data', (chunk) => {
    logs += chunk.toString();
  });

  return { child, getLogs: () => logs };
}

function stopPreviewServer(child) {
  if (!child || child.killed || child.exitCode !== null) return;
  try {
    process.kill(-child.pid, 'SIGTERM');
  } catch {
    try {
      child.kill('SIGTERM');
    } catch {
      // Ignore already exited process
    }
  }
}

async function waitForServer(url, child, getLogs, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (child.exitCode !== null) {
      throw new Error(
        `vite preview exited early with code ${child.exitCode}:\n${getLogs()}`
      );
    }
    try {
      const res = await fetch(url);
      if (res.status === 200) return;
    } catch {
      // Server not listening yet
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Timed out waiting for ${url} (200 OK):\n${getLogs()}`);
}

function formatTable(rows) {
  const headers = ['route', 'viewport', 'overflow', 'tinyText', 'smallTargets', 'pageErrors'];
  const stringRows = rows.map((r) => [
    r.route,
    r.viewport,
    r.skipped ? 'SKIP' : String(r.overflow),
    r.skipped ? '-' : String(r.tinyText),
    r.skipped ? '-' : String(r.smallTargets),
    String(r.pageErrors),
  ]);

  const widths = headers.map((h, i) =>
    Math.max(h.length, ...stringRows.map((row) => row[i].length))
  );

  const line = (cells) =>
    cells.map((c, i) => (i <= 1 ? c.padEnd(widths[i]) : c.padStart(widths[i]))).join(' | ');

  const sep = widths.map((w) => '-'.repeat(w)).join('-+-');
  return [line(headers), sep, ...stringRows.map(line)].join('\n');
}

async function main() {
  const lessonIds = loadLessonIds();
  const routes = [
    'contents',
    'map',
    'daily',
    'review',
    'prompts',
    'glossary',
    ...lessonIds.map((id) => `lesson/${id}`),
  ];

  const outputDir = path.resolve('audit-output');
  fs.mkdirSync(outputDir, { recursive: true });

  const { child: server, getLogs } = startPreviewServer();
  const onSignal = () => {
    stopPreviewServer(server);
    process.exit(1);
  };
  process.on('SIGINT', onSignal);
  process.on('SIGTERM', onSignal);

  let browser;
  const results = [];
  const errorDetails = [];

  try {
    await waitForServer(BASE_URL, server, getLogs);

    const executablePath = resolveBrowserExecutable();
    browser = await chromium.launch(
      executablePath ? { executablePath, headless: true } : { headless: true }
    );

    for (const vp of VIEWPORTS) {
      const vpLabel = `${vp.width}x${vp.height}`;
      const context = await browser.newContext({ viewport: vp });
      const page = await context.newPage();

      let currentErrors = [];
      page.on('pageerror', (err) => {
        currentErrors.push(err.message || String(err));
      });

      for (let i = 0; i < routes.length; i += 1) {
        const route = routes[i];
        currentErrors = [];

        await page.goto(`${BASE_URL}#${route}`, {
          waitUntil: i === 0 ? 'networkidle' : 'load',
        });

        await page.evaluate(async () => {
          if (document.fonts?.ready) {
            await document.fonts.ready;
          }
          await new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve))
          );
        });

        const metrics = await page.evaluate(() => {
          const main = document.querySelector('main');
          if (!main) {
            return { skipped: true, overflow: false, tinyText: 0, smallTargets: 0 };
          }

          const overflow =
            document.documentElement.scrollWidth - document.documentElement.clientWidth > 0;

          let tinyText = 0;
          for (const el of main.querySelectorAll('svg text')) {
            const rect = el.getBoundingClientRect();
            if (rect.height > 0 && rect.height < 10) {
              tinyText += 1;
            }
          }

          let smallTargets = 0;
          for (const el of main.querySelectorAll('button, a, [role="button"]')) {
            const rect = el.getBoundingClientRect();
            if (!(rect.width > 0 && rect.height > 0)) continue;
            if (rect.width >= 24 && rect.height >= 24) continue;

            const parentBlock = el.closest('p, li, dd');
            if (parentBlock) {
              const parentText = (parentBlock.textContent ?? '').trim();
              const elText = (el.textContent ?? '').trim();
              if (parentText.length > elText.length) {
                continue;
              }
            }

            smallTargets += 1;
          }

          return { skipped: false, overflow, tinyText, smallTargets };
        });

        if (!metrics.skipped && SCREENSHOT_ROUTES.has(route)) {
          const filename = `${route.replace(/\//g, '_')}-${vpLabel}.png`;
          await page.screenshot({
            path: path.join(outputDir, filename),
            fullPage: true,
          });
        }

        if (currentErrors.length > 0) {
          errorDetails.push({ route, viewport: vpLabel, errors: [...currentErrors] });
        }

        results.push({
          route,
          viewport: vpLabel,
          skipped: metrics.skipped,
          overflow: metrics.overflow,
          tinyText: metrics.tinyText,
          smallTargets: metrics.smallTargets,
          pageErrors: currentErrors.length,
        });
      }

      await context.close();
    }
  } finally {
    if (browser) {
      await browser.close();
    }
    stopPreviewServer(server);
    process.off('SIGINT', onSignal);
    process.off('SIGTERM', onSignal);
  }

  console.log(formatTable(results));
  console.log('');

  let hasFailures = false;
  for (const vp of VIEWPORTS) {
    const vpLabel = `${vp.width}x${vp.height}`;
    const vpRows = results.filter((r) => r.viewport === vpLabel && !r.skipped);
    const failing = vpRows.filter(
      (r) => r.overflow || r.tinyText > 0 || r.smallTargets > 0 || r.pageErrors > 0
    );
    if (failing.length > 0) hasFailures = true;
    console.log(
      `Viewport ${vpLabel}: ${failing.length}/${vpRows.length} failing routes ` +
        `(overflow=${vpRows.filter((r) => r.overflow).length}, ` +
        `tinyText=${vpRows.filter((r) => r.tinyText > 0).length}, ` +
        `smallTargets=${vpRows.filter((r) => r.smallTargets > 0).length}, ` +
        `pageErrors=${vpRows.filter((r) => r.pageErrors > 0).length})`
    );
  }

  if (errorDetails.length > 0) {
    console.log('\nPage errors:');
    for (const d of errorDetails) {
      console.log(`- ${d.route} @ ${d.viewport}: ${d.errors.join(' | ')}`);
    }
  }

  if (hasFailures && !REPORT_ONLY) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
