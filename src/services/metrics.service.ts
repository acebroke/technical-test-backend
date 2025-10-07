import { prisma } from '../prisma';

const DAYS_TO_TRACK = 7;

export class MetricsService {
  async getAdminMetrics() {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - DAYS_TO_TRACK);

    const [totalUsers, ordersCount, paidOrders] = await Promise.all([
      prisma.user.count(),
      
      prisma.order.count({
        where: { createdAt: { gte: startDate } },
      }),
      
      prisma.order.findMany({
        where: {
          status: 'PAID',
          createdAt: { gte: startDate },
        },
        select: { total_MAD: true },
      }),
    ]);

    const totalRevenue = paidOrders.reduce(
      (sum: number, order: any) => sum + order.total_MAD,
      0
    );

    return {
      totalUsers,
      ordersLast7Days: ordersCount,
      revenueLast7Days: totalRevenue,
    };
  }
}

export const metricsService = new MetricsService();
