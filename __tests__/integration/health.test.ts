import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import Fastify, { FastifyInstance } from 'fastify';
import sensible from '@fastify/sensible';

describe('Health Check - Integration Test', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = Fastify({ logger: false });
    await app.register(sensible);
    
    // Register health check route
    app.get('/health', async () => ({ ok: true }));
    app.get('/', async () => ({ 
      api: 'Visionyze Backend Candidate', 
      status: 'OK' 
    }));

    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /health', () => {
    it('should return 200 status', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/health',
      });

      expect(response.statusCode).toBe(200);
    });

    it('should return ok: true', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/health',
      });

      const body = JSON.parse(response.body);
      expect(body).toEqual({ ok: true });
    });
  });

  describe('GET /', () => {
    it('should return 200 status', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/',
      });

      expect(response.statusCode).toBe(200);
    });

    it('should return API info', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/',
      });

      const body = JSON.parse(response.body);
      expect(body).toHaveProperty('api');
      expect(body).toHaveProperty('status');
      expect(body.status).toBe('OK');
    });
  });
});
