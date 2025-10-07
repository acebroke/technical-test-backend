import type { FastifyInstance } from 'fastify';
import { metricsService } from '../services/metrics.service';
import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';

export async function adminRoutes(app: FastifyInstance) {
  app.get('/metrics', { 
    preHandler: [authMiddleware, adminMiddleware] 
  }, async (request, reply) => {
    try {
      const metrics = await metricsService.getAdminMetrics();
      return reply.send(metrics);
    } catch (err: any) {
      app.log.error(err, 'Error fetching metrics');
      return reply.code(500).send({
        error: 'Internal server error',
        message: 'Failed to fetch metrics',
      });
    }
  });
}
