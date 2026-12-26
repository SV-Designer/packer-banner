#!/usr/bin/env node
// 用法：node packermaker_open.cjs <製作檔.pka4｜.pkbanner>
// 開一個看得到的獨立視窗（Playwright 快取裡的 Chromium），進 Packer maker、切到對的分頁、匯入製作檔，視窗留給使用者看和調。
// 每次都用全新的暫存設定檔：不碰使用者平常的瀏覽器，也不蓋掉前一個視窗裡還沒存的修改。
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const URL_ = 'https://sv-designer.github.io/packermaker/';
const die = (m) => { console.error('[!] ' + m); process.exit(1); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const file = process.argv[2] && path.resolve(process.argv[2]);
if (!file || !fs.existsSync(file)) die('找不到製作檔：' + (file || '（沒給路徑）'));
const S = { '.pka4': { site: 'a4', input: 'input[accept*=".pka4"]', read: `[...document.querySelectorAll('.a4-row [data-a]')].map((e) => e.value).filter(Boolean)` },
  '.pkbanner': { site: 'web', input: '#workFile', read: `[...document.querySelectorAll('[data-tw],[data-cn]')].map((e) => e.value).filter(Boolean)` } }[path.extname(file).toLowerCase()];
if (!S) die('只吃 .pka4 或 .pkbanner');
const cache = path.join(os.homedir(), 'Library/Caches/ms-playwright');
const app = (fs.existsSync(cache) ? fs.readdirSync(cache) : []).filter((d) => /^chromium-\d+$/.test(d)).sort((a, b) => b.split('-')[1] - a.split('-')[1])
  .flatMap((d) => fs.readdirSync(path.join(cache, d)).filter((x) => x.startsWith('chrome-mac')).flatMap((x) => fs.readdirSync(path.join(cache, d, x)).filter((y) => y.endsWith('.app')).map((y) => path.join(cache, d, x, y))))[0];
if (!app) die('找不到 Playwright 的 Chromium → 改請使用者自己按「匯入舊檔」');
(async () => {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'packermaker-view-')), pf = path.join(prof, 'DevToolsActivePort');
  execFileSync('open', ['-na', app, '--args', '--user-data-dir=' + prof, '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check', '--window-size=1440,1000', URL_]);
  for (let i = 0; i < 40 && !(fs.existsSync(pf) && fs.statSync(pf).size); i++) await sleep(500);
  if (!fs.existsSync(pf)) die('視窗沒開起來');
  const port = fs.readFileSync(pf, 'utf8').split('\n')[0]; let t;
  for (let i = 0; i < 40 && !t; i++) { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page' && x.url.startsWith(URL_)); if (!t) await sleep(500); }
  if (!t) die('網站沒打開（檢查網路）');
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('連不上視窗')); });
  let done = false; ws.onclose = () => { if (!done) die('匯入途中視窗被關掉了'); };
  let id = 0, alertMsg = ''; const wait = {};
  const cdp = (method, params = {}) => new Promise((r, j) => { wait[++id] = [r, j]; ws.send(JSON.stringify({ id, method, params })); });
  ws.onmessage = (m) => { const d = JSON.parse(m.data);
    if (d.method === 'Page.javascriptDialogOpening') { alertMsg = d.params.message; cdp('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); }
    if (d.id && wait[d.id]) d.error ? wait[d.id][1](new Error(d.error.message)) : wait[d.id][0](d.result); };
  const ev = async (e) => (await cdp('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result.value;
  await cdp('Page.enable');
  let ready = false; for (let i = 0; i < 100 && !ready; i++) {   // 約 10 秒還在載入 → 重新整理一次再等
    if (i === 33) await cdp('Page.reload').catch(() => {});
    ready = await ev(`document.readyState === 'complete' && !!document.querySelector('${S.input}')`); if (!ready) await sleep(300); }
  if (!ready) die('網站沒載完，或「匯入舊檔」的欄位改了（要更新這支腳本）');
  await ev(`document.querySelector('[data-site="${S.site}"]').click()`); await sleep(500);
  const { root } = await cdp('DOM.getDocument'), { nodeId } = await cdp('DOM.querySelector', { nodeId: root.nodeId, selector: S.input });
  await cdp('DOM.setFileInputFiles', { files: [file], nodeId });
  let vals = []; for (let i = 0; i < 40 && !vals.length && !alertMsg; i++) { await sleep(300); vals = (await ev(S.read)) || []; }
  if (alertMsg) die('網站說：' + alertMsg); if (!vals.length) die('匯入後欄位還是空的');
  await cdp('Page.bringToFront'); done = true; ws.close();
  console.log(JSON.stringify({ opened: URL_, file, profile: prof, fields: vals }, null, 1));
})().catch((e) => die(e.message));
