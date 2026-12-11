const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const config = require('../config');
const userRepository = require('../repositories/userRepository');
const { InvalidInputError, ConflictError, NotFoundError } = require('../errors');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Sama seperti Flutter: email selalu disimpan huruf kecil & tanpa spasi.
const normEmail = (v) => (typeof v === 'string' ? v.trim().toLowerCase() : '');
const trim = (v) => (typeof v === 'string' ? v.trim() : '');

// Bentuk JSON-nya sama dengan AppUser.fromJson() di Flutter (password tidak ikut).
function toSafeUser(user) {
  return { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role };
}

function validPassword(p) {
  // bcrypt hanya membaca 72 byte pertama
  return typeof p === 'string' && p.length >= 6 && Buffer.byteLength(p) <= 72;
}

async function register(name, email, password, phone) {
  name = trim(name);
  email = normEmail(email);
  phone = trim(phone);

  if (!name || name.length > 100 || !EMAIL_RE.test(email) || email.length > 150 || !validPassword(password)) {
    throw new InvalidInputError('nama, email valid, dan password (min 6 karakter) wajib diisi');
  }
  if (phone.length > 30) throw new InvalidInputError('nomor HP terlalu panjang');

  if (await userRepository.findByEmail(email)) throw new ConflictError('email sudah terdaftar');

  const hashed = await bcrypt.hash(password, 10);
  try {
    // role TIDAK diambil dari request: pendaftaran publik selalu 'user'.
    return toSafeUser(await userRepository.create({ name, email, phone, password: hashed }));
  } catch (err) {
    if (err.code === 'P2002') throw new ConflictError('email sudah terdaftar'); // balapan dua request
    throw err;
  }
}

async function login(email, password) {
  const user = await userRepository.findByEmail(normEmail(email));
  if (!user) throw new NotFoundError('email atau password salah');

  if (typeof password !== 'string' || !(await bcrypt.compare(password, user.password))) {
    throw new InvalidInputError('email atau password salah');
  }

  return { token: generateToken(user.id), user: toSafeUser(user) };
}

async function profile(userId) {
  const user = await userRepository.findById(userId);
  if (!user) throw new NotFoundError();
  return toSafeUser(user);
}

async function updateProfile(userId, name, email, phone) {
  name = trim(name);
  email = normEmail(email);
  if (!name || name.length > 100 || !EMAIL_RE.test(email)) {
    throw new InvalidInputError('gagal memperbarui profil');
  }
  const newPhone = phone === undefined ? undefined : trim(phone);
  if (newPhone !== undefined && newPhone.length > 30) throw new InvalidInputError('nomor HP terlalu panjang');

  const other = await userRepository.findByEmail(email);
  if (other && other.id !== userId) throw new ConflictError('email sudah dipakai akun lain');

  await userRepository.updateProfile(userId, name, email, newPhone);
}

async function updatePassword(userId, passwordLama, passwordBaru) {
  const user = await userRepository.findById(userId);
  if (!user) throw new NotFoundError();

  const match = typeof passwordLama === 'string' && (await bcrypt.compare(passwordLama, user.password));
  if (!match || !validPassword(passwordBaru)) {
    throw new InvalidInputError('password lama salah atau password baru terlalu pendek');
  }

  await userRepository.updatePassword(userId, await bcrypt.hash(passwordBaru, 10));
}

function generateToken(userId) {
  return jwt.sign({ sub: userId }, config.jwtSecret, { algorithm: 'HS256', expiresIn: '24h' });
}

module.exports = { register, login, profile, updateProfile, updatePassword };
