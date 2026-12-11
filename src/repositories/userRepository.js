const prisma = require('../db');

const userSelect = { id: true, name: true, email: true, phone: true, role: true, password: true };

async function create(user) {
  return prisma.user.create({
    data: { name: user.name, email: user.email, phone: user.phone, password: user.password },
    select: userSelect,
  });
}

async function findByEmail(email) {
  return prisma.user.findUnique({ where: { email }, select: userSelect });
}

async function findById(id) {
  return prisma.user.findUnique({ where: { id }, select: userSelect });
}

async function updateProfile(id, name, email, phone) {
  // phone undefined = tidak diubah (Prisma mengabaikan field undefined)
  await prisma.user.update({ where: { id }, data: { name, email, phone } });
}

async function updatePassword(id, hashedPassword) {
  await prisma.user.update({ where: { id }, data: { password: hashedPassword } });
}

module.exports = { create, findByEmail, findById, updateProfile, updatePassword };
