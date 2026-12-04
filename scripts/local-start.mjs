import { createAppServer, createProxyServer } from '../server.mjs';
import { loadServerConfig } from '../server-config.mjs';

// Only the port is configurable: never inherit public binding, remote relays,
// proxy origins or credentials from the surrounding process environment.
const env = { HOST: '127.0.0.1', PORT: process.env.PORT || '3000' };
if (process.env.PROXY_PORT) env.PROXY_PORT = process.env.PROXY_PORT;

try {
  const config = loadServerConfig(env);
  const app = createAppServer({ env });
  const proxy = createProxyServer({ env });
  const close = () => { app.close(); proxy.close(); };
  for (const server of [app, proxy]) server.on('error', error => {
    console.error(`Unable to start Mochii: ${error.message}`);
    process.exitCode = 1;
    close();
  });
  app.listen(config.port, config.host, () => console.log(`Mochii: http://127.0.0.1:${config.port}/`));
  proxy.listen(config.proxyPort, config.host, () => console.log(`Local proxy: http://127.0.0.1:${config.proxyPort}/`));
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, close);
} catch (error) {
  console.error(`Unable to start Mochii: ${error.message}`);
  process.exitCode = 1;
}
