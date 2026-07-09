import { Redis } from 'ioredis';
import config from './index.js';

const connection = new Redis(config.redis);

connection.on('connect', () => {
  console.log('[redis] connected');
});

connection.on('error', (err) => {
  console.error('[redis] connection error:', err.message);
});

export default connection;