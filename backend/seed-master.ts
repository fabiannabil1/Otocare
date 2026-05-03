import prisma from './src/lib/prisma';

async function main() {
  const items = [
    { name: 'Servis Ringan / Rutin', type: 'SERVICE', price: 65000, description: 'Cek oli, rem, rantai, dan lampu.' },
    { name: 'Servis Besar / Turun Mesin', type: 'SERVICE', price: 350000, description: 'Bongkar dan cek komponen mesin dalam.' },
    { name: 'Ganti Oli Mesin', type: 'SERVICE', price: 15000, description: 'Jasa penggantian oli mesin (belum termasuk oli).' },
    { name: 'Ganti Kampas Rem', type: 'SERVICE', price: 20000, description: 'Jasa pasang kampas rem depan/belakang.' }
  ];

  for (const item of items) {
    await prisma.masterItem.create({ data: item as any });
  }
  
  console.log('Seed MasterItem berhasil!');
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
