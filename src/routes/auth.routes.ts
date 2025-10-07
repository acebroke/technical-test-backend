import type { FastifyInstance } from 'fastify';
import { authService } from '../services/auth.service';
import { registerSchema, loginSchema } from '../schemas/auth.schema';

export async function authRoutes(app: FastifyInstance) {
  app.post('/register', async (request, reply) => {
    try {
      const data = registerSchema.parse(request.body);
      const user = await authService.register(data);
      
      app.log.info({ email: user.email }, 'User registered');
      
      return reply.code(201).send({
        message: 'User registered successfully',
        user,
      });
    } catch (err: any) {
      if (err.name === 'ZodError') {
        return reply.code(400).send({
          error: 'Validation error',
          details: err.errors,
        });
      }
      
      app.log.error(err, 'Registration error');
      
      if (err.message === 'Email already registered') {
        return reply.code(409).send({
          error: 'Conflict',
          message: err.message,
        });
      }
      
      return reply.code(500).send({
        error: 'Internal server error',
        message: 'Failed to register user',
      });
    }
  });

  app.post('/login', async (request, reply) => {
    try {
      const data = loginSchema.parse(request.body);
      const user = await authService.login(data);
      const token = app.jwt.sign(user, { expiresIn: '7d' });
      
      app.log.info({ email: user.email }, 'User logged in');
      
      return reply.send({ token, user });
    } catch (err: any) {
      if (err.name === 'ZodError') {
        return reply.code(400).send({
          error: 'Validation error',
          details: err.errors,
        });
      }
      
      app.log.error(err, 'Login error');
      
      if (err.message === 'Invalid credentials') {
        return reply.code(401).send({
          error: 'Unauthorized',
          message: err.message,
        });
      }
      
      return reply.code(500).send({
        error: 'Internal server error',
        message: 'Failed to login',
      });
    }
  });
}
