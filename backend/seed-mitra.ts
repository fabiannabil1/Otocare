import prisma from './src/lib/prisma';
import bcrypt from 'bcryptjs';

async function main() {
  const password = await bcrypt.hash('password123', 10);

  const mitras = [
    { name: 'Bengkel Jaya Motor', ownerName: 'Pak Budi', phone: '081234567891', address: 'Jl. Merdeka No. 1, Jakarta', password, status: 'ACTIVE' },
    { name: 'Maju Mapan Servis', ownerName: 'Mas Yanto', phone: '081234567892', address: 'Jl. Sudirman No. 45, Jakarta', password, status: 'ACTIVE' },
  ];

  for (const m of mitras) {
    const exists = await prisma.mitra.findUnique({ where: { phone: m.phone } });
    if (!exists) {
      await prisma.mitra.create({ data: m as any });
    }
  }
  
  console.log('Seed Mitra berhasil!');
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
