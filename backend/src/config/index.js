import dotenv from 'dotenv';
dotenv.config();

const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/task_queue_db',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  redis: {
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: Number(process.env.REDIS_PORT) || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
    // Required by BullMQ when sharing a connection across blocking clients
    maxRetriesPerRequest: null,
  },
};

export default config;