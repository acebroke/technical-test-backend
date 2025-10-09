import type { FastifyInstance } from 'fastify';
import { authRoutes } from './routes/auth.routes';
import { productRoutes } from './routes/product.routes';
import { orderRoutes } from './routes/order.routes';
import { adminRoutes } from './routes/admin.routes';

export function registerRoutes(app: FastifyInstance) {
  app.get('/', async () => ({ 
    api: 'Visionyze Backend Candidate', 
    status: 'OK' 
  }));
  
  app.register(authRoutes, { prefix: '/auth' });
  app.register(productRoutes, { prefix: '/products' });
  app.register(orderRoutes, { prefix: '/orders' });
  app.register(adminRoutes, { prefix: '/admin' });
}
