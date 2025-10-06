import Fastify from 'fastify';
import sensible from '@fastify/sensible';
import rate from '@fastify/rate-limit';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import fastifyRedis from '@fastify/redis';
import { env } from './env';
import { registerRoutes } from './routes';

const app = Fastify({ logger: true });

await app.register(sensible);
await app.register(cors, { origin: true });
await app.register(rate, { max: 100, timeWindow: '15 minutes' });
await app.register(jwt, { secret: env.JWT_SECRET });
await app.register(fastifyRedis, { url: env.REDIS_URL });

app.get('/health', async () => ({ ok: true }));

registerRoutes(app);

app.listen({ port: env.PORT, host: '0.0.0.0' }).then(() => {
  app.log.info(`Server :${env.PORT}`);
}).catch(err => {
  app.log.error(err);
  process.exit(1);
});
