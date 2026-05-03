import prisma from './src/lib/prisma';
import bcrypt from 'bcryptjs';

async function main() {
  console.log('--- START FRESH SEEDING ---');
  const password = await bcrypt.hash('password123', 10);

  // 1. Clean Database (ORDER MATTERS due to foreign keys)
  console.log('🗑 Cleaning database...');
  await prisma.orderStatusHistory.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.paymentTransaction.deleteMany();
  await prisma.order.deleteMany();
  await prisma.customerVehicle.deleteMany();
  await prisma.masterItem.deleteMany();
  await prisma.mitra.deleteMany();
  await prisma.user.deleteMany();

  // 2. Seed Admin
  await prisma.user.create({
    data: { name: 'Super Admin Ottocare', phone: '081234567890', password, role: 'ADMIN' },
  });
  console.log('✅ Admin seeded');

  // 3. Seed Drivers
  const drivers = [
    { name: 'Anto Mekanik', phone: '085555555551' },
    { name: 'Budi Service', phone: '085555555552' },
  ];
  for (const d of drivers) {
    await prisma.user.create({
      data: { ...d, password, role: 'DRIVER' },
    });
  }
  console.log('✅ Drivers seeded');

  // 4. Seed Mitra (Bengkel) with Coordinates
  const mitras = [
    { name: 'Bengkel Jaya Motor', owner: 'Pak Jaya', phone: '081111111111', address: 'Jl. Ahmad Yani No. 10, Jakarta', lat: -6.224, lng: 106.842 },
    { name: 'Prima Spesialis Matic', owner: 'Ibu Prima', phone: '081111111112', address: 'Jl. Sudirman No. 45, Jakarta', lat: -6.215, lng: 106.825 },
    { name: 'Sentosa Motor', owner: 'Pak Sentosa', phone: '081111111113', address: 'Jl. Diponegoro No. 8, Jakarta', lat: -6.195, lng: 106.835 },
    { name: 'Flash Speed Service', owner: 'Koh Aliong', phone: '081111111114', address: 'Jl. Gajah Mada No. 100, Jakarta', lat: -6.155, lng: 106.815 },
  ];

  for (const m of mitras) {
    const user = await prisma.user.create({
      data: { name: m.owner, phone: m.phone, password, role: 'MITRA' },
    });
    
    await prisma.mitra.create({
      data: { 
        userId: user.id, 
        name: m.name, 
        address: m.address, 
        status: 'ACTIVE',
        latitude: m.lat,
        longitude: m.lng
      },
    });
  }
  console.log('✅ Mitra seeded with coordinates');

  // 5. Seed Global Master Items
  const globalItems = [
    { name: 'Servis Ringan (Matic/Bebek)', type: 'SERVICE' as const, price: 65000, description: 'Cek CVT, filter, rem, & rantai' },
    { name: 'Servis Besar (Tune Up)', type: 'SERVICE' as const, price: 150000, description: 'Bongkar injeksi, setel klep' },
    { name: 'Ganti Oli Mesin Shell Advance', type: 'PART' as const, price: 65000, description: 'Oli 0.8L 10W-40' },
    { name: 'Ganti Oli MPX Honda', type: 'PART' as const, price: 55000, description: 'Oli mineral standar AHM' },
    { name: 'Kampas Rem Depan Original', type: 'PART' as const, price: 55000, description: 'Disk Pad Front' },
    { name: 'Ban Luar IRC 80/90-14', type: 'PART' as const, price: 195000, description: 'Ban tubeless original matic' },
  ];

  for (const item of globalItems) {
    await prisma.masterItem.create({ data: item });
  }
  console.log('✅ Global Master Items seeded');

  // 6. Seed Customers & Vehicles
  const customers = [
    { name: 'Rizky Amalia', phone: '081222222221', address: 'Apartemen Green Pramuka' },
    { name: 'Doni Salman', phone: '081222222222', address: 'Jl. Kebon Jeruk No. 12' },
  ];

  const vehicles = [
    { plate: 'B 1234 ABC', brand: 'Honda', model: 'Vario 150' },
    { plate: 'B 4567 DEF', brand: 'Yamaha', model: 'NMAX' },
  ];

  for (let i = 0; i < customers.length; i++) {
    const user = await prisma.user.create({
      data: { ...customers[i], password, role: 'CUSTOMER' },
    });

    await prisma.customerVehicle.create({
      data: { 
        customerId: user.id, 
        plateNumber: vehicles[i].plate, 
        brand: vehicles[i].brand, 
        model: vehicles[i].model 
      },
    });
  }
  console.log('✅ Customers & Vehicles seeded');

  // 7. Create some dummy orders
  const allCustomers = await prisma.user.findMany({ where: { role: 'CUSTOMER' } });
  const allMitras = await prisma.mitra.findMany();
  const allVehicles = await prisma.customerVehicle.findMany();
  const allItems = await prisma.masterItem.findMany();

  console.log('📦 Creating dummy orders...');
  for (let i = 0; i < 10; i++) {
    const customer = allCustomers[i % allCustomers.length];
    const mitra = allMitras[i % allMitras.length];
    const vehicle = allVehicles.find(v => v.customerId === customer.id);
    const item = allItems[i % allItems.length];

    if (!vehicle) continue;

    const ticketId = `OTC-${String(i + 1).padStart(5, '0')}`;
    const status = i < 3 ? 'FINISHED' : i < 6 ? 'IN_PROGRESS' : 'PENDING';

    await prisma.order.create({
      data: {
        ticketId,
        customerId: customer.id,
        mitraId: mitra.id,
        vehicleId: vehicle.id,
        complaint: 'Ganti oli dan cek rem',
        status: status as any,
        pickupAddress: customer.address || 'Alamat Default',
        latitude: (mitra.latitude || -6.2) + 0.01,
        longitude: (mitra.longitude || 106.8) + 0.01,
        serviceCost: item.price,
        deliveryFee: 15000,
        totalPrice: item.price + 15000,
        items: {
          create: [{
            itemId: item.id,
            quantity: 1,
            priceSnapshot: item.price,
            isApproved: true
          }]
        },
        statusHistory: {
          create: [{ status: status as any, notes: 'Seeded' }]
        },
        payment: {
          create: { amount: item.price + 15000, status: status === 'FINISHED' ? 'PAID' : 'PENDING' }
        }
      }
    });
  }

  console.log('--- SEEDING COMPLETED SUCCESSFULLY ---');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
