import type { FastifyInstance } from 'fastify';
export function registerRoutes(app: FastifyInstance) {
  // TODO: implémenter toutes les routes décrites dans l'énoncé
  app.get('/', async () => ({ api: 'Visionyze Backend Candidate', status: 'OK' }));
}
