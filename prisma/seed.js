// Mengisi Neon dengan akun & menu bawaan (sama seperti DummyData di Flutter dulu).
// Jalankan sekali:  npm run seed
// Aman dijalankan berulang: akun yang sudah ada tidak ditimpa, menu hanya
// diisi kalau tabel menus masih kosong.
require('dotenv').config();
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const { DEFAULT_MENUS } = require('../src/data/defaultMenus');

const prisma = new PrismaClient();

async function main() {
  const users = [
    {
      name: 'Admin Warteg',
      email: 'admin@warteg.com',
      phone: '081200000000',
      password: process.env.SEED_ADMIN_PASSWORD || 'admin123',
      role: 'admin',
    },
    {
      name: 'Budi Santoso',
      email: 'demo@warteg.com',
      phone: '081234567890',
      password: '123456',
      role: 'user',
    },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { ...u, password: await bcrypt.hash(u.password, 10) },
    });
  }
  console.log('akun bawaan siap (admin@warteg.com, demo@warteg.com)');

  if ((await prisma.menu.count()) === 0) {
    await prisma.menu.createMany({
      data: [...DEFAULT_MENUS].reverse().map((m) => ({
        name: m.name,
        category: m.category,
        price: m.price,
        description: m.description,
        image_url: m.imageUrl,
      })),
    });
    console.log(`${DEFAULT_MENUS.length} menu bawaan dimasukkan`);
  } else {
    console.log('tabel menus sudah berisi, dilewati');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
