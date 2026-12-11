// Menu & akun bawaan, dipindah dari lib/data/dummy_data.dart di Flutter.
// Dipakai oleh prisma/seed.js dan endpoint POST /api/menus/reset.

const commons = (fileName) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=600`;

// Urutan = urutan tampil di aplikasi (GET /api/menus mengurutkan id DESC,
// jadi saat dimasukkan ke database daftar ini dibalik, lihat menuRepository).
const DEFAULT_MENUS = [
  { name: 'Nasi Uduk', category: 'Nasi', price: 6000, description: 'Nasi gurih santan dengan tempe dan telur dadar', imageUrl: commons('Nasi uduk netherlands.jpg') },
  { name: 'Nasi Goreng', category: 'Nasi', price: 12000, description: 'Nasi goreng khas Jawa, lengkap dengan telur', imageUrl: commons('Nasi Goreng Breakfast Set in Solo.JPG') },
  { name: 'Ayam Goreng', category: 'Lauk', price: 12000, description: 'Ayam goreng bumbu kuning ala Jakarta', imageUrl: commons('Ayam goreng in Jakarta.JPG') },
  { name: 'Ayam Goreng Kalasan', category: 'Lauk', price: 14000, description: 'Ayam goreng manis gurih khas Yogyakarta', imageUrl: commons('Ayam goreng kalasan.JPG') },
  { name: 'Ayam Kecap', category: 'Lauk', price: 13000, description: 'Ayam goreng saus kecap manis', imageUrl: commons('Ayam Kecap 2.jpg') },
  { name: 'Telur Balado', category: 'Lauk', price: 6000, description: 'Telur rebus dengan sambal balado pedas', imageUrl: commons('Telur Balado.jpg') },
  { name: 'Pecel Lele', category: 'Lauk', price: 15000, description: 'Lele goreng, sambal, dan lalapan segar', imageUrl: commons('Pecel Lele 1.JPG') },
  { name: 'Tahu Goreng', category: 'Lauk', price: 3000, description: 'Tahu goreng renyah', imageUrl: commons('Tahu digoreng.JPG') },
];

const CATEGORIES = ['Nasi', 'Lauk', 'Sayur', 'Minuman'];

module.exports = { DEFAULT_MENUS, CATEGORIES };
