# BukaKelas

Katalog dan kursus online akademik SD, SMP, dan SMA. Next.js (App Router), Tailwind + shadcn/ui, Postgres di Neon via Drizzle ORM.

## Menjalankan

```bash
npm install
neon login                   # sekali saja
neon env pull                # isi DATABASE_URL dan DATABASE_URL_UNPOOLED di .env.local
npm run db:migrate           # buat/perbarui tabel
npm run db:seed              # isi 10 kelas + pertemuan contoh (aman diulang)
npm run dev
```

## Database

- Skema: `src/db/schema.ts`, migrasi SQL: `drizzle/`.
- Setelah mengubah skema: `npm run db:generate -- --name <nama>` lalu `npm run db:migrate`.
- `npm run db:studio` membuka penjelajah data.
- Aplikasi memakai `DATABASE_URL` (pooled); migrasi memakai `DATABASE_URL_UNPOOLED` (direct).
- Konfigurasi project Neon: `neon.ts` dan `.neon`.

## Ruang live (Agora)

Pertemuan dengan tempat "Ruang BelajarYuk" berlangsung di `/belajar/<slug>/<urutan>/live`.

1. Buat project di console.agora.io dengan mode App ID + App Certificate.
2. Isi `AGORA_APP_ID` dan `AGORA_APP_CERTIFICATE` di `.env.local` dan di environment hosting.
3. Di panel admin, buka Pertemuan kelas, pilih "Ruang BelajarYuk", lalu isi jadwalnya.

Admin masuk sebagai pengajar; siswa harus memiliki kelasnya. Token dibuat di server dan berakhir saat ruang ditutup.
Kamera hanya berjalan di https atau di localhost / 127.0.0.1.
