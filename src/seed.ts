import { prisma } from './prisma';
import bcrypt from 'bcryptjs';
import { env } from './env';

async function main() {
  const adminEmail = env.ADMIN_EMAIL || 'admin@visionyze.com';
  const adminPassword = env.ADMIN_PASSWORD || 'Admin@123456';

  // Create admin user
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: { 
      email: adminEmail, 
      password: await bcrypt.hash(adminPassword, 10), 
      role: 'ADMIN' 
    },
  });

  // Create sample products
  await prisma.product.createMany({
    data: [
      { name: 'Notebook', price_MAD: 1299, stock: 100 },
      { name: 'Pen', price_MAD: 199, stock: 500 },
      { name: 'Backpack', price_MAD: 4999, stock: 25 },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Database seeded successfully');
  console.log('Admin user:', admin.email);
  console.log('Admin password:', adminPassword);
}

main()
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
