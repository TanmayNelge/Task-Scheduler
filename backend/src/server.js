import http from 'http';
import { Server } from 'socket.io';
import app from './app.js';
import config from './config/index.js';
import { connectDB, disconnectDB } from './config/db.js';
import { initQueueEvents } from './sockets/queueEvents.js';

async function bootstrap() {
  await connectDB();

  const server = http.createServer(app);

  const io = new Server(server, {
    cors: { origin: config.clientUrl },
  });

  io.on('connection', (socket) => {
    console.log(`[socket] client connected: ${socket.id}`);
    socket.on('disconnect', () => console.log(`[socket] client disconnected: ${socket.id}`));
  });

  const queueEvents = initQueueEvents(io);

  server.listen(config.port, () => {
    console.log(`[api] listening on port ${config.port}`);
  });

  // shutdown — critical in production so in-flight requests and Redis/Mongo connections close cleanly on deploy/restart
  const shutdown = async (signal) => {
    console.log(`\n[server] received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      await queueEvents.close();
      await disconnectDB();
      process.exit(0);
    });
    // Force-exit if shutdown hangs beyond 10s
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap();