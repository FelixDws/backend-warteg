const express = require('express');
const cors = require('cors');
const path = require('path');

const config = require('./config');
const { requireAuth, requireAdmin } = require('./middleware/auth');
const { loginLimiter } = require('./middleware/rateLimit');
const { errorHandler } = require('./middleware/errorHandler');

const authHandler = require('./handlers/authHandler');
const menuHandler = require('./handlers/menuHandler');

const app = express();

app.use(cors());
// Foto menu dari galeri dikirim sebagai base64 di dalam JSON, jadi batas
// default 100kb terlalu kecil.
app.use(express.json({ limit: '8mb' }));

// auth
app.post('/api/auth/register', authHandler.register);
app.post('/api/auth/login', loginLimiter, authHandler.login);

// profile (butuh login)
app.get('/api/profile', requireAuth, authHandler.profile);
app.put('/api/profile', requireAuth, authHandler.updateProfile);
app.put('/api/profile/password', requireAuth, authHandler.updatePassword);

// menu: semua user login boleh melihat, hanya admin yang boleh mengubah.
// /reset harus didaftarkan sebelum /:id.
app.get('/api/menus', requireAuth, menuHandler.list);
app.post('/api/menus/reset', requireAuth, requireAdmin, menuHandler.reset);
app.post('/api/menus', requireAuth, requireAdmin, menuHandler.create);
app.put('/api/menus/:id', requireAuth, requireAdmin, menuHandler.update);
app.delete('/api/menus/:id', requireAuth, requireAdmin, menuHandler.remove);

// static file untuk foto yang sudah diupload
app.use('/uploads', express.static(path.resolve(config.uploadDir)));
app.get('/healthz', (req, res) => res.sendStatus(200));

app.use(errorHandler);

module.exports = app;
