import { readConfig } from './config.js';
import { createApp } from './app.js';

const config = readConfig();
const app = createApp({ config });

const server = app.listen(config.port, () => {
  const provider = config.provider === 'stub' ? 'stub (clearly marked, not real translation)' : 'deepl';
  console.log(`Ghost Translate listening on http://localhost:${config.port} — provider: ${provider}`);
});

function shutdown(signal: string) {
  console.log(`\n${signal} received, closing Ghost Translate.`);
  server.close(() => process.exit(0));
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
