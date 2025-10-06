import Fastify from 'fastify';
import sensible from '@fastify/sensible';
import rateLimit from '@fastify/rate-limit';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import redis from '@fastify/redis';
import { env } from './env';
import { registerRoutes } from './routes';

const app = Fastify({ logger: true });

await app.register(sensible);
await app.register(cors, { origin: true });
await app.register(rateLimit, { 
  max: 100, 
  timeWindow: '15 minutes' 
});
await app.register(jwt, { 
  secret: env.JWT_SECRET 
});
await app.register(redis, { 
  url: env.REDIS_URL 
});

app.get('/health', async () => ({ ok: true }));

registerRoutes(app);

const start = async () => {
  try {
    await app.listen({ port: env.PORT, host: '0.0.0.0' });
    app.log.info(`🚀 Server running on port ${env.PORT}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
