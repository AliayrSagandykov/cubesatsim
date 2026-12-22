// npm run dev — static server; open http://localhost:8765/site/index.html (SIM_PORT changes the port)
import { startServer } from './lib/server.mjs';
import { PORT, SERVER } from './lib/paths.mjs';
try {
  await startServer(PORT);
  console.log(`serving on ${SERVER}  (Ctrl+C stops it)`);
} catch (e) {
  console.error(
    e.code === 'EADDRINUSE' ? `port ${PORT} is already in use — is the server running already? (${SERVER})` : e.message,
  );
  process.exit(1);
}
