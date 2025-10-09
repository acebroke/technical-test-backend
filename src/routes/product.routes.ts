import type { FastifyInstance } from 'fastify';
import { ProductService } from '../services/product.service';
import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';
import {
  createProductSchema,
  updateProductSchema,
  productQuerySchema,
  productIdSchema,
} from '../schemas/product.schema';

export async function productRoutes(app: FastifyInstance) {
  const productService = new ProductService(app.redis);

  app.get('/', async (request, reply) => {
    try {
      const query = productQuerySchema.parse(request.query);
      const result = await productService.getProducts(query);
      return reply.send(result);
    } catch (err: any) {
      if (err.name === 'ZodError') {
        return reply.code(400).send({
          error: 'Validation error',
          details: err.errors,
        });
      }
      
      app.log.error(err, 'Error fetching products');
      return reply.code(500).send({
        error: 'Internal server error',
        message: 'Failed to fetch products',
      });
    }
  });

  app.post('/', { 
    preHandler: [authMiddleware, adminMiddleware] 
  }, async (request, reply) => {
    try {
      const data = createProductSchema.parse(request.body);
      const product = await productService.createProduct(data);
      
      app.log.info({ productId: product.id }, 'Product created');
      return reply.code(201).send(product);
    } catch (err: any) {
      if (err.name === 'ZodError') {
        return reply.code(400).send({
          error: 'Validation error',
          details: err.errors,
        });
      }
      
      app.log.error(err, 'Error creating product');
      return reply.code(500).send({
        error: 'Internal server error',
        message: 'Failed to create product',
      });
    }
  });

  app.patch('/:id', { 
    preHandler: [authMiddleware, adminMiddleware] 
  }, async (request, reply) => {
    try {
      const params = productIdSchema.parse(request.params);
      const data = updateProductSchema.parse(request.body);
      const product = await productService.updateProduct(params.id, data);
      
      app.log.info({ productId: product.id }, 'Product updated');
      return reply.send(product);
    } catch (err: any) {
      if (err.name === 'ZodError') {
        return reply.code(400).send({
          error: 'Validation error',
          details: err.errors,
        });
      }
      
      if (err.message === 'Product not found') {
        return reply.code(404).send({
          error: 'Not found',
          message: err.message,
        });
      }
      
      app.log.error(err, 'Error updating product');
      return reply.code(500).send({
        error: 'Internal server error',
        message: 'Failed to update product',
      });
    }
  });

  app.delete('/:id', { 
    preHandler: [authMiddleware, adminMiddleware] 
  }, async (request, reply) => {
    try {
      const params = productIdSchema.parse(request.params);
      await productService.deleteProduct(params.id);
      
      app.log.info({ productId: params.id }, 'Product deleted');
      return reply.code(204).send();
    } catch (err: any) {
      if (err.name === 'ZodError') {
        return reply.code(400).send({
          error: 'Validation error',
          details: err.errors,
        });
      }
      
      if (err.message === 'Product not found') {
        return reply.code(404).send({
          error: 'Not found',
          message: err.message,
        });
      }
      
      app.log.error(err, 'Error deleting product');
      return reply.code(500).send({
        error: 'Internal server error',
        message: 'Failed to delete product',
      });
    }
  });
}
