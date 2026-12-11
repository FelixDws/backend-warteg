const prisma = require('../db');

// Urut id DESC: menu yang baru ditambah muncul paling atas, sama seperti
// perilaku local storage di Flutter (items.insert(0, ...)).
async function findAll() {
  return prisma.menu.findMany({ orderBy: { id: 'desc' } });
}

async function create(data) {
  return prisma.menu.create({ data });
}

async function update(id, data) {
  return prisma.menu.update({ where: { id }, data });
}

async function remove(id) {
  await prisma.menu.delete({ where: { id } });
}

// Hapus semua menu lalu isi ulang dalam satu transaksi. `rows` dibalik supaya
// urutan id DESC cocok dengan urutan tampil aslinya.
async function replaceAll(rows) {
  await prisma.$transaction([
    prisma.menu.deleteMany(),
    prisma.menu.createMany({ data: [...rows].reverse() }),
  ]);
  return findAll();
}

module.exports = { findAll, create, update, remove, replaceAll };
