import type { FastifyRequest, FastifyReply } from 'fastify';

export async function adminMiddleware(request: FastifyRequest, reply: FastifyReply) {
  if (!request.user || request.user.role !== 'ADMIN') {
    return reply.code(403).send({ 
      error: 'Forbidden', 
      message: 'Admin access required' 
    });
  }
}
