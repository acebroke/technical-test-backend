import { prisma } from '../prisma';
import type { FastifyRedis } from '@fastify/redis';
import type { CreateProductInput, UpdateProductInput, ProductQuery } from '../schemas/product.schema';

const CACHE_TTL = 60;
const CACHE_PREFIX = 'products:';

export class ProductService {
  constructor(private redis: FastifyRedis) {}

  private getCacheKey(query: ProductQuery): string {
    return `${CACHE_PREFIX}search=${query.search || ''}&page=${query.page}&limit=${query.limit}`;
  }

  async invalidateCache() {
    const keys = await this.redis.keys(`${CACHE_PREFIX}*`);
    if (keys.length > 0) {
      await this.redis.del(...keys);
    }
  }

  async getProducts(query: ProductQuery) {
    const cacheKey = this.getCacheKey(query);
    const cached = await this.redis.get(cacheKey);
    
    if (cached) {
      return JSON.parse(cached);
    }

    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const where = {
      active: true,
      ...(query.search && {
        name: {
          contains: query.search,
          mode: 'insensitive' as const,
        },
      }),
    };

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.count({ where }),
    ]);

    const result = {
      data: products,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };

    await this.redis.setex(cacheKey, CACHE_TTL, JSON.stringify(result));
    return result;
  }

  async createProduct(data: CreateProductInput) {
    const product = await prisma.product.create({
      data,
    });

    await this.invalidateCache();
    return product;
  }

  async updateProduct(id: string, data: UpdateProductInput) {
    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new Error('Product not found');
    }

    const updated = await prisma.product.update({
      where: { id },
      data,
    });

    await this.invalidateCache();
    return updated;
  }

  async deleteProduct(id: string) {
    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new Error('Product not found');
    }

    await prisma.product.update({
      where: { id },
      data: { active: false },
    });

    await this.invalidateCache();
  }
}
