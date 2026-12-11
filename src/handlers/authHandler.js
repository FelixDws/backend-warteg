const authService = require('../services/authService');
const { ok } = require('../utils/response');
const { AppError, InvalidInputError, NotFoundError } = require('../errors');

async function register(req, res, next) {
  try {
    const { name, email, password, phone } = req.body || {};
    const user = await authService.register(name, email, password, phone);
    ok(res, 201, user);
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    const result = await authService.login(email, password);
    ok(res, 200, result);
  } catch (err) {
    // "email tidak ditemukan" dan "password salah" sengaja dibalas SAMA (401)
    // supaya tidak membocorkan email mana yang terdaftar. Error lain (mis.
    // database Neon tidak terjangkau) JANGAN disamarkan jadi "password salah".
    if (err instanceof NotFoundError || err instanceof InvalidInputError) {
      return next(new AppError('email atau password salah', 'UNAUTHORIZED', 401));
    }
    next(err);
  }
}

async function profile(req, res, next) {
  try {
    ok(res, 200, await authService.profile(req.userId));
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const { name, email, phone } = req.body || {};
    await authService.updateProfile(req.userId, name, email, phone);
    ok(res, 200, { message: 'profil berhasil diperbarui' });
  } catch (err) {
    next(err);
  }
}

async function updatePassword(req, res, next) {
  try {
    const { password_lama, password_baru } = req.body || {};
    await authService.updatePassword(req.userId, password_lama, password_baru);
    ok(res, 200, { message: 'password berhasil diperbarui' });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, profile, updateProfile, updatePassword };
