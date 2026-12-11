const menuRepository = require('../repositories/menuRepository');
const { InvalidInputError, NotFoundError } = require('../errors');
const { DEFAULT_MENUS, CATEGORIES } = require('../data/defaultMenus');

const MAX_BASE64_CHARS = 5 * 1024 * 1024; // ~3,7MB gambar asli
const BASE64_RE = /^[A-Za-z0-9+/=\s]+$/;

// Bentuk JSON-nya persis MenuItem.toJson() di Flutter (camelCase).
function toDto(m) {
  return {
    id: m.id,
    name: m.name,
    category: m.category,
    price: m.price,
    description: m.description,
    imageUrl: m.image_url ?? null,
    imageBase64: m.image_base64 ?? null,
  };
}

function parseId(raw) {
  if (!/^\d+$/.test(String(raw)) || Number(raw) > 2147483647) {
    throw new NotFoundError('menu tidak ditemukan');
  }
  return Number(raw);
}

function validate(body) {
  const b = body && typeof body === 'object' ? body : {};

  const name = typeof b.name === 'string' ? b.name.trim() : '';
  if (!name || name.length > 100) throw new InvalidInputError('nama menu wajib diisi (maks 100 karakter)');

  if (!CATEGORIES.includes(b.category)) {
    throw new InvalidInputError(`kategori harus salah satu dari: ${CATEGORIES.join(', ')}`);
  }

  if (!Number.isInteger(b.price) || b.price < 0 || b.price > 100000000) {
    throw new InvalidInputError('harga harus berupa bilangan bulat >= 0');
  }

  const description = typeof b.description === 'string' ? b.description.trim() : '';
  if (description.length > 500) throw new InvalidInputError('deskripsi maksimal 500 karakter');

  let imageBase64 = null;
  if (typeof b.imageBase64 === 'string' && b.imageBase64 !== '') {
    if (b.imageBase64.length > MAX_BASE64_CHARS || !BASE64_RE.test(b.imageBase64)) {
      throw new InvalidInputError('foto tidak valid atau terlalu besar');
    }
    imageBase64 = b.imageBase64;
  }

  let imageUrl = null;
  if (!imageBase64 && typeof b.imageUrl === 'string' && b.imageUrl !== '') {
    if (b.imageUrl.length > 2048 || !/^https?:\/\//i.test(b.imageUrl)) {
      throw new InvalidInputError('imageUrl harus berupa alamat http(s)');
    }
    imageUrl = b.imageUrl;
  }

  // Satu menu hanya punya satu sumber foto; foto unggahan menang atas URL.
  return { name, category: b.category, price: b.price, description, image_url: imageUrl, image_base64: imageBase64 };
}

async function list() {
  return (await menuRepository.findAll()).map(toDto);
}

async function create(body) {
  return toDto(await menuRepository.create(validate(body)));
}

async function update(rawId, body) {
  const id = parseId(rawId);
  const data = validate(body);
  try {
    return toDto(await menuRepository.update(id, data));
  } catch (err) {
    if (err.code === 'P2025') throw new NotFoundError('menu tidak ditemukan');
    throw err;
  }
}

async function remove(rawId) {
  const id = parseId(rawId);
  try {
    await menuRepository.remove(id);
  } catch (err) {
    if (err.code === 'P2025') throw new NotFoundError('menu tidak ditemukan');
    throw err;
  }
}

// Padanan MenuService.resetToDummy() di Flutter.
async function reset() {
  const rows = DEFAULT_MENUS.map((m) => ({
    name: m.name,
    category: m.category,
    price: m.price,
    description: m.description,
    image_url: m.imageUrl,
  }));
  return (await menuRepository.replaceAll(rows)).map(toDto);
}

module.exports = { list, create, update, remove, reset };
