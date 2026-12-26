#!/usr/bin/env node
// 用法：node run.cjs <web_*.js> <job.json>
// 用 Playwright 自帶的 Chromium（背景、空白瀏覽器）開 Packer maker，把 job.json 填進去並下載 zip。
const fs = require('fs'), os = require('os'), path = require('path');
const die = (m) => { console.error('[!] ' + m); process.exit(1); };
const [, , tpl, jobFile] = process.argv; if (!tpl || !jobFile) die('用法：node run.cjs <web_*.js> <job.json>');
const J = JSON.parse(fs.readFileSync(jobFile, 'utf8'));
const imgs = [...(J.groups || []).flatMap((g) => [...(g.images || []), ...(g.image ? [g.image] : [])]), ...(J.rows || []).flatMap((r) => [r.photo, r.cover])];
const miss = imgs.filter((p) => !p || !fs.existsSync(p)); if (miss.length) die('找不到圖檔：\n' + miss.join('\n'));
if (fs.existsSync(J.out)) die('輸出已存在，不覆蓋：' + J.out);
const newest = (dir, re, tail) => (fs.existsSync(dir) ? fs.readdirSync(dir) : []).filter((d) => re.test(d))
  .map((d) => path.join(dir, d, tail)).filter((p) => fs.existsSync(p)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
const core = newest(path.join(os.homedir(), '.npm/_npx'), /./, 'node_modules/playwright-core');
if (!core) die('找不到 playwright-core（說明：跑一次 npx -y @playwright/mcp@latest --version 會抓回來）');
const { chromium } = require(core);
const src = fs.readFileSync(tpl, 'utf8'); if (src.split('__JOB__').length !== 2) die('腳本裡的 __JOB__ 不是剛好一個');
const fn = eval('(' + src.trim().replace(/;$/, '').replace('__JOB__', () => JSON.stringify(J)) + ')');
(async () => {
  const cache = path.join(os.homedir(), 'Library/Caches/ms-playwright');
  let exe = chromium.executablePath();
  if (!fs.existsSync(exe)) {   // 版本對不上時，用快取裡現有的 Chromium
    const dirs = (fs.existsSync(cache) ? fs.readdirSync(cache) : []).filter((d) => /^chromium/.test(d)).sort().reverse();
    const find = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { const r = find(p); if (r) return r; } else if (/^(chrome-headless-shell|headless_shell|Chromium|Google Chrome for Testing)$/.test(e.name) && (fs.statSync(p).mode & 0o111)) return p; } return null; };
    exe = dirs.map((d) => find(path.join(cache, d))).find(Boolean);
  }
  if (!exe) die('找不到 Playwright 的 Chromium，停下問使用者要不要安裝');
  const b = await chromium.launch({ executablePath: exe, headless: true });
  try { const page = await (await b.newContext({ acceptDownloads: true, viewport: { width: 1440, height: 1000 } })).newPage(); console.log(JSON.stringify(await fn(page), null, 1)); }
  finally { await b.close(); }
})().catch((e) => die(e.message));
