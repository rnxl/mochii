import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { test } from 'node:test';
import WebSocket from 'ws';

async function freePort() {
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const port = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return port;
}

test('local launcher serves its assets and a loopback-only Wisp gateway', async t => {
  const port = await freePort();
  let proxyPort = await freePort();
  while (proxyPort === port) proxyPort = await freePort();
  const appOrigin = `http://127.0.0.1:${port}`;
  const proxyOrigin = `http://127.0.0.1:${proxyPort}`;
  const child = spawn(process.execPath, ['scripts/local-start.mjs'], {
    env: { ...process.env, PORT: String(port), PROXY_PORT: String(proxyPort), HOST: '0.0.0.0', WISP_BACKUPS_JSON: '[{"url":"wss://remote.example/"}]' },
    stdio: 'ignore',
  });
  t.after(() => child.kill());
  let response;
  for (let attempt = 0; attempt < 100; attempt++) {
    if (child.exitCode !== null) throw new Error(`Local launcher exited: ${child.exitCode}`);
    try { response = await fetch(`${appOrigin}/api/config`); break; }
    catch { await new Promise(resolve => setTimeout(resolve, 50)); }
  }
  assert.ok(response, 'local server started');
  const config = await response.json();
  assert.deepEqual(config.wispEndpoints, [{ name: 'Primary', url: '/wisp/' }]);
  assert.equal(config.proxyOrigin, proxyOrigin);
  for (const path of ['/', '/vendor/inter/latin-400.css', '/vendor/material-symbols/outlined.css', '/vendor/codemirror/lib/codemirror.js', '/vendor/jszip/dist/jszip.min.js', '/vendor/ruffle/ruffle.js']) {
    assert.equal((await fetch(appOrigin + path)).status, 200, path);
  }
  assert.match(await (await fetch(appOrigin + '/')).text(), /<title>mochii<\/title>/);
  for (const path of ['/proxy-host.html', '/browser-tools/proxy-host.js', '/browser-tools/transport-lock.js', '/bearmux/worker.js']) {
    assert.equal((await fetch(proxyOrigin + path)).status, 200, path);
  }
  const socket = new WebSocket(proxyOrigin.replace('http:', 'ws:') + '/wisp/', { origin: proxyOrigin });
  t.after(() => socket.close());
  const [message] = await once(socket, 'message');
  assert.ok(message.length > 0, 'local gateway sends a Wisp greeting');
});
