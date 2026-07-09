import { connectDB, disconnectDB } from './src/config/db.js';
import { createWorker } from './src/workers/task.worker.js';

async function bootstrap() {
  await connectDB(); // worker also needs DB access if processors read/write state
  const worker = createWorker();
  console.log('[worker] process started, waiting for jobs...');

  const shutdown = async (signal) => {
    console.log(`\n[worker] received ${signal}, finishing active jobs before exit...`);
    try {
      // close(true) waits for currently active jobs to complete first
      await worker.close();
      await disconnectDB();
      console.log('[worker] shutdown complete');
      process.exit(0);
    } catch (err) {
      console.error('[worker] error during shutdown:', err.message);
      process.exit(1);
    }
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap();