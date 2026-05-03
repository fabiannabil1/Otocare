import prisma from './src/lib/prisma';

async function check() {
  const mitras = await prisma.mitra.findMany();
  console.log('MITRAS IN DB:');
  console.log(JSON.stringify(mitras, null, 2));
}

check()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
