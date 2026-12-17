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

## Akun terkunci

Setelah 3 kali salah kata sandi berturut-turut, akun terkunci (`login_locks`) sampai admin menekan "Reset kata sandi" di menu Pengguna. Berlaku juga untuk admin.
Jika satu-satunya admin terkunci: `npm run user:reset-password -- email@admin` (memakai `DATABASE_URL` di `.env.local`).

## Ruang live (Agora)

Pertemuan dengan tempat "Ruang BelajarYuk" berlangsung di `/belajar/<slug>/<urutan>/live`.

1. Buat project di console.agora.io dengan mode App ID + App Certificate.
2. Isi `AGORA_APP_ID` dan `AGORA_APP_CERTIFICATE` di `.env.local` dan di environment hosting.
3. Di panel admin, buka Pertemuan kelas, pilih "Ruang BelajarYuk", lalu isi jadwalnya.

Yang memimpin ruang: admin, dan akun berperan guru yang ditugaskan di bagian "Guru kelas ini" pada halaman Pertemuan kelas.
Guru masuk dari Panel guru. Siswa harus memiliki kelasnya.
Guru bisa mematikan mikrofon dan mengeluarkan siswa; keputusan disimpan di `live_controls` dan berlaku untuk sesi itu.
Token berlaku paling lama 10 menit lalu diperbarui, jadi siswa yang dikeluarkan tidak bisa bertahan di ruang.
Kamera hanya berjalan di https atau di localhost / 127.0.0.1.
