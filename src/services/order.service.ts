import { prisma } from '../prisma';
import type { CreateOrderInput } from '../schemas/order.schema';

export class OrderService {
  async createOrder(userId: string, data: CreateOrderInput) {
    return await prisma.$transaction(async (tx: any) => {
      // Fetch all products
      const productIds = data.items.map((item: any) => item.productId);
      const products = await tx.product.findMany({
        where: {
          id: { in: productIds },
          active: true,
        },
      });

      if (products.length !== data.items.length) {
        throw new Error('One or more products not found or inactive');
      }

      // Check stock and calculate total
      let totalMAD = 0;
      const orderItems = [];

      for (const item of data.items) {
        const product = products.find((p: any) => p.id === item.productId);
        if (!product) {
          throw new Error(`Product ${item.productId} not found`);
        }

        if (product.stock < item.qty) {
          throw new Error(`Insufficient stock for product ${product.name}`);
        }

        totalMAD += product.price_MAD * item.qty;
        orderItems.push({
          productId: product.id,
          qty: item.qty,
          unit_price_MAD: product.price_MAD,
        });
      }

      // Create order
      const order = await tx.order.create({
        data: {
          userId,
          total_MAD: totalMAD,
          status: 'PENDING',
          items: {
            create: orderItems,
          },
        },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      return order;
    });
  }

  async getOrder(orderId: string, userId: string, isAdmin: boolean) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        user: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
      },
    });

    if (!order) {
      throw new Error('Order not found');
    }

    if (!isAdmin && order.userId !== userId) {
      throw new Error('Forbidden');
    }

    return order;
  }

  async payOrder(orderId: string, userId: string, isAdmin: boolean) {
    return await prisma.$transaction(async (tx: any) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true },
      });

      if (!order) {
        throw new Error('Order not found');
      }

      if (!isAdmin && order.userId !== userId) {
        throw new Error('Forbidden');
      }

      if (order.status !== 'PENDING') {
        throw new Error('Order is not in PENDING status');
      }

      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.qty } },
        });
      }

      const updatedOrder = await tx.order.update({
        where: { id: orderId },
        data: { status: 'PAID' },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      return updatedOrder;
    });
  }
}

export const orderService = new OrderService();
