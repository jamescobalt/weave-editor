// Temporary: finds the step at which the browser dies when a stored folder handle is read back.
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const os = require('os'); const path = require('path');
const server = http.createServer((q, s) => { s.setHeader('content-type', 'text/html'); s.end('<body style="height:900px">x</body>'); }).listen(4199);
const real = fs.mkdtempSync(path.join(os.tmpdir(), 'story-')); fs.mkdirSync(real + '/My Story'); fs.writeFileSync(real + '/My Story/a.wav', Buffer.alloc(2000, 128));
const helpers = () => {
  window.db = (mode, use) => new Promise((ok, no) => { const o = indexedDB.open('x', 1); o.onupgradeneeded = () => o.result.createObjectStore('f'); o.onerror = () => no(o.error);
    o.onsuccess = () => { const t = o.result.transaction('f', mode); const r = use(t.objectStore('f')); t.oncomplete = () => { o.result.close(); ok(r.result); }; }; });
  window.opfs = async () => { const root = await navigator.storage.getDirectory(); const d = await root.getDirectoryHandle('My Story', { create: true });
    const w = await (await d.getFileHandle('a.wav', { create: true })).createWritable(); await w.write(new Uint8Array(2000)); await w.close(); return d; };
};
const steps = {
  get: async () => { window.h = await db('readonly', (s) => s.get('k')); return String(h) + ' ' + h?.name; },
  permission: async () => h.queryPermission({ mode: 'read' }),
  list: async () => { window.e = []; for await (const x of h.values()) e.push(x); return e.map((x) => x.name).join(); },
  file: async () => { window.f = await e[0].getFile(); return f.size; },
  read: async () => (await f.slice(0, 1).arrayBuffer()).byteLength,
  url: async () => { window.u = URL.createObjectURL(f); return (await fetch(u)).status; },
};
(async () => {
  for (const kind of ['opfs', 'real']) for (const persistent of [false, true]) {
    const name = `${kind} ${persistent ? 'normal profile' : 'private window'}`; let last = 'start';
    let browser, context;
    try {
      if (persistent) context = await chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'prof-')));
      else { browser = await chromium.launch(); context = await browser.newContext(); }
      const page = await context.newPage(); await page.addInitScript(helpers); await page.goto('http://127.0.0.1:4199/');
      if (kind === 'opfs') await page.evaluate(async () => { const d = await opfs(); await db('readwrite', (s) => s.put(d, 'k')); });
      else {
        await page.evaluate(() => { window.done = new Promise((ok, no) => { document.ondragover = (e) => e.preventDefault(); document.ondrop = async (e) => { e.preventDefault(); try { const d = await e.dataTransfer.items[0].getAsFileSystemHandle(); await db('readwrite', (s) => s.put(d, 'k')); ok(d.kind + ' ' + d.name); } catch (x) { no(x); } }; }); });
        const cdp = await context.newCDPSession(page); const data = { items: [], files: [real + '/My Story'], dragOperationsMask: 1 };
        for (const type of ['dragEnter', 'dragOver', 'drop']) await cdp.send('Input.dispatchDragEvent', { type, x: 50, y: 50, data });
        console.log(name, 'dropped:', await page.evaluate(() => Promise.race([done, new Promise((ok) => setTimeout(() => ok('no drop'), 3000))])));
      }
      last = 'reload'; await page.reload();
      for (const [step, run] of Object.entries(steps)) { last = step; const got = await page.evaluate(run).catch((x) => { if (/closed|crash/i.test(x.message)) throw x; return 'refused: ' + x.message.split('\n')[0]; }); console.log(name, step, '->', got); if (String(got).startsWith('refused')) break; await page.waitForTimeout(200); }
      console.log(name, 'OK');
    } catch (x) { console.log(name, 'DIED at', last, '|', x.message.split('\n')[0]); }
    await context?.close().catch(() => {}); await browser?.close().catch(() => {});
  }
  server.close(); process.exit();
})();
