async (page) => {
  // 把 JOB 填進 Packer maker「官網圖」並下載 zip。JOB 由 packermaker_run.cjs 塞入。
  const JOB = __JOB__;
  const log = [], die = (m) => { throw new Error(m); };
  const onDialog = (d) => { log.push('dialog: ' + d.message()); d.accept().catch(() => {}); };
  page.on('dialog', onDialog);
  try {
    await page.goto(JOB.url, { waitUntil: 'networkidle' });
    await page.click('[data-site="web"]');
    await page.click('#reset');                      // 只清這個自動瀏覽器裡的暫存
    const setText = async (k, tw, cn) => {
      await page.fill(`[data-k="${k}"]`, tw || '');
      const got = await page.evaluate(([k, tw, cn]) => {
        const put = (sel, v) => { const el = document.querySelector(sel); const auto = el.value; if (v != null && auto !== v) { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); } return auto; };
        return { tw: put(`[data-tw="${k}"]`, tw), cn: put(`[data-cn="${k}"]`, cn) };
      }, [k, tw, cn]);
      if (cn != null && got.cn !== cn) log.push(`簡體改照信件 ${k}: 「${got.cn}」→「${cn}」`);
      if (got.tw !== (tw || '')) log.push(`繁體改照信件 ${k}: 「${got.tw}」→「${tw}」`);
    };
    for (let i = 0; i < JOB.groups.length; i++) {
      const g = JOB.groups[i];
      if (i) await page.click('.tab-add');
      await page.click(`#modeSeg [data-mode="${g.mode}"]`);
      if (g.mode === 'flash') {
        if (g.images.length !== 8) die('速報要 8 張圖，現在 ' + g.images.length);
        await page.setInputFiles('#slotFile', g.images);
        await page.waitForFunction(() => document.querySelectorAll('#slots .slot.has').length === 8, null, { timeout: 30000 });
      } else {
        await page.setInputFiles('#file', g.image);
        await page.waitForFunction(() => !document.getElementById('thumb').hidden, null, { timeout: 30000 });
      }
      for (const k of Object.keys(g.text)) await setText(k, g.text[k].tw, g.text[k].cn);
      await page.waitForTimeout(1200);
      const errs = await page.$$eval('#webView .msg.err', (m) => m.map((x) => x.textContent).filter(Boolean));
      if (errs.length) log.push(`第 ${i + 1} 組提示：${errs.join('；')}`);
    }
    const wait = page.waitForEvent('download', { timeout: 60000 }).catch(() => null);
    await page.click('#saveFile');
    // 網站擋下載時會標紅：不等到逾時，馬上回報
    const stop = page.waitForFunction((v) => [...document.querySelectorAll(v + ' .msg.err')].some((m) => m.textContent) || document.querySelector(v + ' .bad'), '#webView', { timeout: 60000 }).then(() => null, () => null);
    const d = await Promise.race([wait, stop]);
    if (!d) die('網站沒有出圖：' + (await page.$$eval('.msg.err', (m) => m.map((x) => x.textContent).filter(Boolean))).join('；') + '｜' + log.join('｜'));
    await d.saveAs(JOB.out);
    return { saved: JOB.out, tabs: await page.$$eval('#tabs .tab', (t) => t.map((x) => x.textContent)), log };
  } finally { page.off('dialog', onDialog); }
}
