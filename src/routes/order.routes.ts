import type { FastifyInstance } from 'fastify';
import { orderService } from '../services/order.service';
import { stripeService } from '../services/stripe.service';
import { authMiddleware } from '../middlewares/auth.middleware';
import { createOrderSchema, orderIdSchema } from '../schemas/order.schema';

export async function orderRoutes(app: FastifyInstance) {
  app.post('/', { 
    preHandler: [authMiddleware] 
  }, async (request, reply) => {
    try {
      const data = createOrderSchema.parse(request.body);
      const order = await orderService.createOrder(request.user!.id, data);
      
      app.log.info({ orderId: order.id, userId: request.user!.id }, 'Order created');
      return reply.code(201).send(order);
    } catch (err: any) {
      if (err.name === 'ZodError') {
        return reply.code(400).send({
          error: 'Validation error',
          details: err.errors,
        });
      }
      
      app.log.error(err, 'Error creating order');
      
      const isBadRequest = err.message.includes('not found') || 
                          err.message.includes('Insufficient stock');
      
      if (isBadRequest) {
        return reply.code(400).send({
          error: 'Bad request',
          message: err.message,
        });
      }
      
      return reply.code(500).send({
        error: 'Internal server error',
        message: 'Failed to create order',
      });
    }
  });

  app.get('/:id', { 
    preHandler: [authMiddleware] 
  }, async (request, reply) => {
    try {
      const params = orderIdSchema.parse(request.params);
      const isAdmin = request.user!.role === 'ADMIN';
      const order = await orderService.getOrder(params.id, request.user!.id, isAdmin);
      
      return reply.send(order);
    } catch (err: any) {
      if (err.name === 'ZodError') {
        return reply.code(400).send({
          error: 'Validation error',
          details: err.errors,
        });
      }
      
      app.log.error(err, 'Error fetching order');
      
      if (err.message === 'Order not found') {
        return reply.code(404).send({
          error: 'Not found',
          message: err.message,
        });
      }
      
      if (err.message === 'Forbidden') {
        return reply.code(403).send({
          error: 'Forbidden',
          message: 'You do not have permission to view this order',
        });
      }
      
      return reply.code(500).send({
        error: 'Internal server error',
        message: 'Failed to fetch order',
      });
    }
  });

  app.post('/:id/pay', { 
    preHandler: [authMiddleware] 
  }, async (request, reply) => {
    try {
      const params = orderIdSchema.parse(request.params);
      const isAdmin = request.user!.role === 'ADMIN';
      
      // Get order details
      const order = await orderService.getOrder(params.id, request.user!.id, isAdmin);
      
      if (order.status !== 'PENDING') {
        return reply.code(400).send({
          error: 'Bad request',
          message: 'Order is not in PENDING status',
        });
      }
      
      // Create Stripe checkout session
      const session = await stripeService.createCheckoutSession(
        order.id,
        order.total_MAD,
        order.items
      );
      
      app.log.info({ orderId: order.id, sessionId: session.id }, 'Stripe checkout session created');
      
      return reply.send({
        checkoutUrl: session.url,
        sessionId: session.id,
      });
    } catch (err: any) {
      if (err.name === 'ZodError') {
        return reply.code(400).send({
          error: 'Validation error',
          details: err.errors,
        });
      }
      
      app.log.error(err, 'Error processing payment');
      
      if (err.message === 'Order not found') {
        return reply.code(404).send({
          error: 'Not found',
          message: err.message,
        });
      }
      
      if (err.message === 'Forbidden') {
        return reply.code(403).send({
          error: 'Forbidden',
          message: 'You do not have permission to pay this order',
        });
      }
      
      return reply.code(500).send({
        error: 'Internal server error',
        message: 'Failed to process payment',
      });
    }
  });

  // Stripe webhook endpoint to handle payment confirmation
  app.post('/webhook', async (request, reply) => {
    try {
      const signature = request.headers['stripe-signature'];
      
      if (!signature) {
        return reply.code(400).send({ error: 'Missing stripe-signature header' });
      }
      
      const event = await stripeService.constructWebhookEvent(
        request.body as Buffer,
        signature as string
      );
      
      // Handle the checkout.session.completed event
      if (event.type === 'checkout.session.completed') {
        const session = event.data.object as any;
        const orderId = session.metadata.orderId;
        
        if (orderId) {
          // Mark order as paid and update stock
          const order = await orderService.payOrder(orderId, '', true);
          app.log.info({ orderId, sessionId: session.id }, 'Payment confirmed via webhook');
        }
      }
      
      return reply.send({ received: true });
    } catch (err: any) {
      app.log.error(err, 'Webhook error');
      return reply.code(400).send({
        error: 'Webhook error',
        message: err.message,
      });
    }
  });
}
