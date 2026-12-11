-- Samakan tabel users dengan model AppUser di Flutter (name, phone, role)
ALTER TABLE "users" RENAME COLUMN "nama" TO "name";
ALTER TABLE "users" ADD COLUMN "phone" VARCHAR(30) NOT NULL DEFAULT '';
ALTER TABLE "users" ADD COLUMN "role" VARCHAR(10) NOT NULL DEFAULT 'user';

-- CreateTable
CREATE TABLE "menus" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "category" VARCHAR(20) NOT NULL,
    "price" INTEGER NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "image_url" TEXT,
    "image_base64" TEXT,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL,

    CONSTRAINT "menus_pkey" PRIMARY KEY ("id")
);
