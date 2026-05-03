// Quick test to verify Prisma create with password field
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');

const adapter = new PrismaPg({ connectionString: 'postgresql://postgres:%40Fabian1@localhost:5432/ottocare' });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Clean up test data first
  await prisma.user.deleteMany({ where: { phone: { in: ['08123', '081234567890'] } } });
  
  const user = await prisma.user.create({
    data: {
      name: 'Test User',
      phone: '081234567890',
      password: 'hashed_password',
      role: 'CUSTOMER',
    },
  });
  console.log('User created:', JSON.stringify(user, null, 2));
  await prisma.$disconnect();
}

main().catch(console.error);
