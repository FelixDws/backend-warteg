const jwt = require('jsonwebtoken');
const config = require('../config');
const userRepository = require('../repositories/userRepository');

// requireAuth membaca header Authorization, menerima baik "Bearer TOKEN"
// maupun token mentah tanpa prefix. jwt.verify dengan algorithms: ['HS256']
// memaksa algoritma HS256 saja, agar token dengan "alg" lain (termasuk
// "none") selalu ditolak.
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header) {
    return res.status(401).json({ error: { message: 'token tidak ditemukan', code: 'UNAUTHORIZED' } });
  }

  const token = header.slice(0, 7).toLowerCase() === 'bearer ' ? header.slice(7) : header;

  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    req.userId = Number(payload.sub);
    next();
  } catch (err) {
    return res.status(401).json({ error: { message: 'token tidak valid', code: 'UNAUTHORIZED' } });
  }
}

// requireAdmin dipasang SETELAH requireAuth. Role dibaca dari database (bukan
// dari token) supaya perubahan role langsung berlaku tanpa menunggu token habis.
async function requireAdmin(req, res, next) {
  try {
    const user = await userRepository.findById(req.userId);
    if (!user) {
      return res.status(401).json({ error: { message: 'token tidak valid', code: 'UNAUTHORIZED' } });
    }
    if (user.role !== 'admin') {
      return res.status(403).json({ error: { message: 'hanya admin yang boleh melakukan ini', code: 'FORBIDDEN' } });
    }
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { requireAuth, requireAdmin };
