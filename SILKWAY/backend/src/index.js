import { createServer } from 'node:http';
import app from './app.js';
import { env } from './lib/env.js';
import prisma from './lib/prisma.js';
import { startTelegram } from './modules/telegram/bot.js';
import { attachSocket } from './realtime/socket.js';

const server = createServer(app);
const io = attachSocket(server);
let stopTelegram = null;

server.once('error', (error) => {
  console.error(`Server ishga tushmadi: ${error.message}`);
  process.exit(1);
});
server.listen(env.PORT, () => {
  console.log(`Silkway API:  http://localhost:${env.PORT}/api`);
  console.log(`Swagger:      http://localhost:${env.PORT}/api/docs`);
  console.log(`WebSocket:    ws://localhost:${env.PORT}`);
  stopTelegram = startTelegram();
});

let stopping = false;
const shutdown = async () => {
  if (stopping) return;
  stopping = true;
  // Biror ulanish osilib qolsa ham jarayon yopiladi
  setTimeout(() => process.exit(1), 10_000).unref();
  await stopTelegram?.().catch((error) => console.error(error.message));
  await io.close(); // HTTP serverni ham yopadi
  await prisma.$disconnect();
  process.exit(0);
};
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, shutdown);
