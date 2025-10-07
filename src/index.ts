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

// Add content type parser for Stripe webhooks (raw body needed)
app.addContentTypeParser(
  'application/json',
  { parseAs: 'buffer' },
  (req, body, done) => {
    if (req.url === '/orders/webhook') {
      done(null, body);
    } else {
      try {
        const json = JSON.parse(body.toString());
        done(null, json);
      } catch (err: any) {
        err.statusCode = 400;
        done(err, undefined);
      }
    }
  }
);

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
