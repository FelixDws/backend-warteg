# api-warteg

Backend Express + Prisma untuk aplikasi Flutter `warteg`. Seluruh data (akun
dan menu, termasuk foto) disimpan di PostgreSQL **Neon**.

## Menjalankan

```bash
cd api-warteg
cp .env.example .env        # isi DATABASE_URL (dari Neon) dan JWT_SECRET
npm install
npm run migrate             # membuat/ubah tabel di Neon
npm run seed                # akun admin & demo + 8 menu bawaan
npm run dev
```

Akun bawaan: `admin@warteg.com` / `admin123` (admin) dan `demo@warteg.com` /
`123456` (user). Ganti password admin untuk penggunaan sungguhan
(`SEED_ADMIN_PASSWORD` di `.env` sebelum `npm run seed`).

Kalau `npm run migrate` gagal karena connection string Neon memakai host
`-pooler`, pakai connection string **Direct** (tanpa `-pooler`) untuk migrate.

## Endpoint

Semua response: `{"data": ...}` atau `{"error": {"message", "code"}}`.

| Method | Path | Akses | Keterangan |
|---|---|---|---|
| POST | `/api/auth/register` | publik | `name, phone, email, password` (role selalu `user`) |
| POST | `/api/auth/login` | publik | `email, password` -> `{token, user}` (maks 5x/menit/IP) |
| GET | `/api/profile` | login | profil sendiri |
| PUT | `/api/profile` | login | `name, email, phone` |
| PUT | `/api/profile/password` | login | `password_lama, password_baru` |
| GET | `/api/menus` | login | semua menu, terbaru di atas |
| POST | `/api/menus` | admin | `name, category, price, description, imageUrl, imageBase64` |
| PUT | `/api/menus/:id` | admin | field sama seperti POST |
| DELETE | `/api/menus/:id` | admin | |
| POST | `/api/menus/reset` | admin | kembalikan ke 8 menu bawaan |

Kategori yang valid: `Nasi`, `Lauk`, `Sayur`, `Minuman`.

## Menghubungkan Flutter

```bash
cd warteg
flutter pub get
flutter run                                   # emulator Android -> http://10.0.2.2:8080
flutter run --dart-define=API_URL=http://192.168.1.10:8080   # HP asli (IP laptop)
flutter run --dart-define=API_URL=https://api-kamu.example.com   # backend yang sudah di-hosting
```
