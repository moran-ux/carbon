import http from 'node:http';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const PORT = Number(process.env.PORT || 3011);
const SB = 3012;
const root = fileURLToPath(new URL('../../../', import.meta.url));
const app = fileURLToPath(new URL('../', import.meta.url));
const child = spawn(process.execPath, [`${root}node_modules/storybook/dist/bin/dispatcher.js`, 'dev', '-p', String(SB), '--no-open', '--host', '127.0.0.1'], { cwd: app, stdio: 'inherit', env: process.env });
child.on('exit', (c) => process.exit(c ?? 1));
process.on('SIGTERM', () => { child.kill('SIGTERM'); process.exit(0); });
const preferred = ['components-datatable-toolbar--default', 'components-button--default'];
let storyId = null;
async function pickStory() {
  if (storyId) return storyId;
  try {
    const idx = await (await fetch(`http://127.0.0.1:${SB}/index.json`)).json();
    storyId = preferred.find((p) => idx.entries[p]) || null;
  } catch {}
  return storyId || 'components-button--default';
}
const server = http.createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  if (path === '/' || path === '/index.html') {
    try {
      const id = await pickStory();
      const r = await fetch(`http://127.0.0.1:${SB}/iframe.html`);
      let html = await r.text();
      const inject = `<script>history.replaceState(null,'','/?viewMode=story&id=${id}');</script>`;
      html = html.replace(/<head[^>]*>/i, (m) => m + inject);
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
      res.end(html);
    } catch (e) {
      res.writeHead(503); res.end('storybook starting');
    }
    return;
  }
  if (path === '/@vite/client') {
    try {
      const r = await fetch(`http://127.0.0.1:${SB}${req.url}`);
      let js = await r.text();
      js = js.replace('const hmrPort = 3012;', 'const hmrPort = null;').replace('"localhost:3012/"', 'location.host + "/"');
      res.writeHead(200, { 'content-type': 'text/javascript', 'cache-control': 'no-store' });
      res.end(js);
    } catch (e) { res.writeHead(502); res.end(); }
    return;
  }
  const p = http.request({ host: '127.0.0.1', port: SB, path: req.url, method: req.method, headers: { ...req.headers, host: `127.0.0.1:${SB}` } }, (pr) => {
    res.writeHead(pr.statusCode, pr.headers); pr.pipe(res);
  });
  p.on('error', () => { res.writeHead(502); res.end(); });
  req.pipe(p);
});
server.on('upgrade', (req, socket, head) => {
  const up = net.connect(SB, '127.0.0.1', () => {
    up.write(`${req.method} ${req.url} HTTP/1.1\r\n` + Object.entries({ ...req.headers, host: `127.0.0.1:${SB}` }).map(([k, v]) => `${k}: ${v}`).join('\r\n') + '\r\n\r\n');
    if (head && head.length) up.write(head);
    up.pipe(socket); socket.pipe(up);
  });
  up.on('error', () => socket.destroy());
  socket.on('error', () => up.destroy());
});
server.listen(PORT, '127.0.0.1');
