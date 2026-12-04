const { app, BrowserWindow, dialog, session } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { once } = require('node:events');
const fs = require('node:fs/promises');
let window;
let servers = [];
let quitting = false;
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (window) { if (window.isMinimized()) window.restore(); window.show(); window.focus(); } });
  app.whenReady().then(start).catch(error => { dialog.showErrorBox('Mochii could not start', error.message); app.quit(); });
}
async function start() {
  app.setAppUserModelId('dev.mochii.desktop');
  process.env.MOCHII_ASSET_ROOT = path.join(__dirname, 'site');
  process.env.MOCHII_VENDOR_ROOT = path.join(__dirname, 'site/vendor-packages');
  const { createAppServer, createProxyServer } = await import(pathToFileURL(path.join(__dirname, 'runtime/server.mjs')).href);
  let origin;
  for (let offset = 0; offset < 20; offset += 2) {
    const port = 37840 + offset;
    const env = { HOST: '127.0.0.1', PORT: String(port), PROXY_PORT: String(port + 1) };
    const appServer = createAppServer({ env });
    const proxyServer = createProxyServer({ env });
    try {
      appServer.listen(port, '127.0.0.1'); await once(appServer, 'listening');
      proxyServer.listen(port + 1, '127.0.0.1'); await once(proxyServer, 'listening');
      servers = [appServer, proxyServer]; origin = `http://127.0.0.1:${port}`; break;
    } catch (error) {
      appServer.close(); proxyServer.close();
      if (error.code !== 'EADDRINUSE') throw error;
    }
  }
  if (!origin) throw new Error('Mochii’s local ports are in use. Close other Mochii windows and try again.');
  const desktopSession = session.fromPartition('persist:mochii');
  desktopSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
  desktopSession.setPermissionCheckHandler(() => false);
  window = new BrowserWindow({
    width: 1320, height: 900, minWidth: 900, minHeight: 640, show: false,
    title: 'Mochii', backgroundColor: '#101519', autoHideMenuBar: true,
    titleBarStyle: 'hidden', titleBarOverlay: { color: '#101519', symbolColor: '#cbd5db', height: 44 },
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), session: desktopSession,
      contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: true },
  });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event, url) => { if (new URL(url).origin !== origin) event.preventDefault(); });
  await window.loadURL(origin);
  window.show();
  const verifyArgument = process.argv.find(value => value.startsWith('--verify-output='));
  if (verifyArgument) {
    const output = verifyArgument.slice('--verify-output='.length);
    const health = await (await fetch(origin + '/api/health')).json();
    const assets = {};
    for (const name of ['/vendor/inter/latin-400.css','/vendor/inter/files/inter-latin-400-normal.woff2','/vendor/material-symbols/material-symbols-outlined.woff2','/vendor/codemirror/lib/codemirror.js','/vendor/ruffle/ruffle.js','/bearmux/worker.js','/bearmux/epoxy/index.mjs']) { const response = await fetch(origin + name); assets[name] = { status: response.status, bytes: (await response.arrayBuffer()).byteLength }; }
    const config = await (await fetch(origin + '/api/config')).json();
    await fs.writeFile(output, JSON.stringify({ health, config, assets, packaged: app.isPackaged, electron: process.versions.electron, node: process.versions.node, origin }, null, 2));
  }
}
app.on('window-all-closed', () => app.quit());
app.on('before-quit', event => {
  if (quitting || !servers.length) return;
  event.preventDefault(); quitting = true;
  for (const server of servers) { server.close(); server.closeAllConnections(); }
  app.quit();
});
