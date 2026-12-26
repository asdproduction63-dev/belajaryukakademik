<!-- PRD versi 1 dari BikinPakeAI. File ini ditimpa oleh `npx @bikinpakeai/cli plan pull`: ubah PRD di BikinPakeAI, bukan di sini. -->

# PRD — Project Requirements Document

## 1. Overview

**Buka Kelas** sudah memiliki fondasi jual-beli kelas dan ruang belajar: katalog, pembayaran otomatis, akses kelas, materi per pertemuan, progres belajar, dan panel admin. Plan 2 melanjutkan aplikasi yang sudah berjalan, bukan membangun ulang fitur sebelumnya.

Masalah yang ingin diselesaikan pada tahap ini:
- Siswa sudah belajar, tetapi belum punya alat untuk menguji pemahaman dan belum mendapat bukti belajar yang nyata.
- Orang tua perlu melihat hasil yang konkret, bukan hanya materi yang sudah dibuka.
- Pengunjung baru masih ragu membeli karena belum merasakan pengalaman belajar di dalam platform.

Tujuan utama Plan 2:
1. Menambahkan **kuis latihan per pertemuan** agar siswa bisa menguji pemahaman, melihat jawaban yang benar, dan mengulang.
2. Menambahkan **sertifikat otomatis** setelah semua pertemuan selesai dan kuis lulus, sebagai bukti belajar yang bisa dicetak atau dibagikan.
3. Membuka **satu kuis contoh gratis** di halaman detail kelas sebagai pemikat pembeli baru tanpa membangun sistem diskon yang rumit.
4. Memberi admin kemampuan **mengisi soal kuis** per pertemuan dengan pola yang sama seperti pengelolaan materi saat ini.

Keberhasilan tahap ini diukur dari: siswa menyelesaikan kuis, sertifikat terbit otomatis, dan pengunjung yang mencoba kuis contoh terdorong masuk ke alur pembelian.

## 2. Requirements

**Persyaratan fungsional**
- Setiap pertemuan dapat memiliki satu kuis pilihan ganda berisi 5–10 soal.
- Kuis hanya bisa dikerjakan siswa yang sudah memiliki akses kelas, kecuali kuis contoh yang ditandai gratis dan bisa diakses pengunjung tanpa login.
- Setelah siswa mengirim jawaban, sistem langsung menghitung nilai, menampilkan jawaban benar/salah, dan memberi kesempatan mengulang.
- Kuis memiliki batas lulus yang diatur admin.
- Sertifikat terbit otomatis hanya jika semua pertemuan selesai dan semua kuis kelas lulus.
- Sertifikat mencantumkan nama siswa, judul kelas, tanggal terbit, dan kode unik untuk tautan sertifikat.
- Sertifikat dapat dibuka, dicetak, atau dibagikan melalui tautan unik.
- Admin dapat menambah, mengubah, mengurutkan, menerbitkan, atau menyembunyikan kuis dan soal per pertemuan.
- Kuis contoh gratis dapat ditandai admin dan tampil di halaman detail kelas.
- Fitur baru tidak mengubah alur pembelian, pembayaran, dan akses kelas yang sudah berjalan.

**Persyaratan non-fungsional**
- Tetap nyaman dipakai di ponsel, karena mayoritas siswa dan orang tua membuka dari HP.
- Halaman kuis dan sertifikat harus ringan dan cepat dibuka di jaringan seluler Indonesia.
- Jawaban benar tidak boleh dikirim ke browser sebelum siswa mengirim jawaban, agar kuis tidak mudah diakali.
- Tautan sertifikat menggunakan kode acak yang sulit ditebak; halaman sertifikat hanya menampilkan data yang diperlukan.
- Data kuis, jawaban, dan sertifikat disimpan aman dan hanya bisa diubah oleh pengguna atau admin yang berhak.
- Tampilan sertifikat siap cetak A4 dan tetap terbaca saat disimpan sebagai PDF dari browser.

**Batasan cakupan Plan 2**
- Tidak membangun kupon diskon, bundling kelas, forum diskusi, notifikasi WhatsApp/email, atau dasbor pendapatan baru.
- Fokus pada kuis, sertifikat, kuis contoh gratis, dan pengisian soal oleh admin.

## 3. Core Features

**A. Kuis Latihan per Pertemuan**
1. **Kuis di setiap pertemuan** — admin dapat menambahkan kuis pilihan ganda 5–10 soal pada pertemuan tertentu.
2. **Penilaian langsung** — setelah siswa mengirim jawaban, sistem langsung menampilkan nilai, jawaban yang benar, jawaban yang salah, dan penjelasan singkat bila diisi.
3. **Bisa mengulang** — siswa dapat mencoba lagi bila belum lulus, tanpa menghapus catatan percobaan sebelumnya.
4. **Batas lulus** — admin menentukan nilai minimum lulus untuk setiap kuis.
5. **Kuis terkunci untuk non-pembeli** — siswa hanya bisa membuka kuis berbayar jika sudah memiliki akses kelas.

**B. Sertifikat Otomatis**
6. **Syarat sertifikat** — sertifikat terbit otomatis setelah semua pertemuan ditandai selesai dan semua kuis kelas lulus.
7. **Sertifikat bernama** — menampilkan nama siswa, judul kelas, tanggal terbit, dan kode sertifikat unik.
8. **Cetak dan bagikan** — sertifikat bisa dibuka melalui tautan unik, dicetak, disimpan sebagai PDF, atau dibagikan ke orang tua.
9. **Status sertifikat** — siswa dapat melihat apakah sertifikat sudah terbit atau masih ada syarat yang belum selesai.

**C. Kuis Contoh Gratis untuk Menarik Pembeli**
10. **Kuis contoh di halaman detail kelas** — admin dapat menandai satu kuis sebagai contoh gratis.
11. **Bisa dicoba tanpa login** — pengunjung dapat mencoba kuis contoh, melihat nilai dan pembahasan, lalu diarahkan untuk membeli kelas.
12. **Pembatas sederhana** — kuis contoh hanya menampilkan sebagian kecil soal agar tetap menjadi pemikat, bukan pengganti kelas.

**D. Pengelolaan Kuis di Panel Admin**
13. **Kelola kuis per pertemuan** — admin dapat membuat, mengubah, menerbitkan, atau menyembunyikan kuis.
14. **Kelola soal dan pilihan jawaban** — admin mengisi pertanyaan, pilihan A–D, kunci jawaban, urutan soal, dan penjelasan opsional.
15. **Atur kuis contoh** — admin dapat menandai kuis tertentu sebagai contoh gratis yang tampil di halaman detail kelas.

## 4. User Flow

**Alur siswa mengerjakan kuis dan mendapat sertifikat**
1. Siswa membuka kelas yang sudah dibeli di “Kelas Saya”.
2. Siswa masuk ke ruang belajar dan membuka pertemuan yang memiliki kuis.
3. Siswa membaca/menonton materi, lalu menekan “Mulai Kuis”.
4. Siswa menjawab 5–10 soal pilihan ganda dan menekan “Kirim Jawaban”.
5. Sistem langsung menampilkan nilai, jawaban benar/salah, dan penjelasan.
6. Jika belum lulus, siswa dapat mengulang kuis. Jika lulus, kuis ditandai selesai.
7. Siswa menandai semua pertemuan selesai. Setelah semua pertemuan selesai dan semua kuis lulus, sistem otomatis menerbitkan sertifikat.
8. Siswa membuka sertifikat, lalu mencetak, menyimpan PDF, atau membagikan tautannya.

**Alur pengunjung baru mencoba kuis contoh**
1. Pengunjung membuka halaman detail kelas dari katalog.
2. Di halaman detail, pengunjung melihat bagian “Coba Kuis Contoh Gratis”.
3. Pengunjung menjawab beberapa soal tanpa perlu login.
4. Sistem menampilkan nilai dan pembahasan singkat.
5. Pengunjung diarahkan untuk membeli kelas jika ingin mengakses kuis lengkap dan sertifikat.

**Alur admin mengisi kuis**
1. Admin masuk ke panel admin dan membuka kelas.
2. Admin memilih pertemuan yang akan diberi kuis.
3. Admin membuat kuis: judul, batas lulus, dan status terbit.
4. Admin menambahkan 5–10 soal, pilihan jawaban, kunci jawaban, dan penjelasan.
5. Admin mengatur urutan soal, lalu menyimpan dan menerbitkan kuis.
6. Jika ingin menarik pengunjung, admin menandai satu kuis sebagai “Kuis Contoh Gratis”.
7. Kuis langsung tersedia di ruang belajar siswa dan/atau halaman detail kelas.

## 5. Architecture

Aplikasi tetap berupa satu aplikasi web full stack **Next.js App Router** yang sudah berjalan. Plan 2 menambahkan modul kuis dan sertifikat di dalam aplikasi yang sama, tanpa layanan eksternal baru.

**Komponen utama**
- **Web App (Next.js App Router)** — menampilkan kuis di ruang belajar, kuis contoh di halaman detail kelas, halaman sertifikat, dan form kuis di panel admin.
- **API Route Handlers & Server Actions** — menangani pengiriman jawaban, penilaian kuis, pengecekan syarat sertifikat, dan pengelolaan soal oleh admin.
- **Database (Neon Postgres via Drizzle ORM)** — menyimpan kuis, soal, pilihan jawaban, percobaan kuis, dan sertifikat; tetap memakai tabel kelas, pertemuan, akses kelas, dan progres belajar yang sudah ada.
- **Auth (Better Auth)** — memastikan hanya siswa dengan akses kelas yang bisa mengerjakan kuis berbayar, dan hanya admin yang bisa mengelola kuis.
- **Modul Sertifikat** — membuat kode sertifikat unik dan merender halaman sertifikat siap cetak; tidak memerlukan penyimpanan file PDF terpisah.

**Alur kuis dan sertifikat (diagram)**

```mermaid
sequenceDiagram
    autonumber
    actor A as Admin
    actor S as Siswa
    actor P as Pengunjung
    participant W as Web App (Next.js)
    participant API as API / Server Action
    participant DB as Database (Neon Postgres)

    A->>W: Buka pertemuan dan buat kuis
    W->>API: Simpan kuis, soal, dan pilihan jawaban
    API->>DB: Simpan quizzes, quiz_questions, quiz_options
    API-->>W: Kuis tersimpan
    W-->>A: Kuis terbit di ruang belajar

    P->>W: Buka halaman detail kelas
    W->>DB: Ambil kuis contoh gratis
    W-->>P: Tampilkan kuis contoh
    P->>API: Kirim jawaban kuis contoh
    API->>DB: Simpan quiz_attempts (guest)
    API-->>P: Nilai + pembahasan
    W-->>P: Arahkan ke pembelian kelas

    S->>W: Buka pertemuan dan mulai kuis
    W->>DB: Cek enrollment dan ambil kuis
    S->>API: Kirim jawaban kuis
    API->>DB: Simpan quiz_attempts, hitung nilai
    API-->>S: Nilai, jawaban benar/salah, opsi ulang

    S->>API: Tandai pertemuan selesai
    API->>DB: Simpan lesson_progress
    API->>DB: Cek semua pertemuan selesai dan semua kuis lulus
    alt Syarat sertifikat terpenuhi
        API->>DB: Buat certificates dengan kode unik
        API-->>S: Tautan sertifikat terbit
    else Belum terpenuhi
        API-->>S: Tampilkan syarat yang belum selesai
    end

    S->>W: Buka, cetak, atau bagikan sertifikat
    W->>DB: Ambil sertifikat berdasarkan kode unik
    W-->>S: Halaman sertifikat siap cetak
```

## 6. Database Schema

Semua ID menggunakan teks UUID. Harga, nilai, dan timestamp mengikuti pola yang sudah ada: nilai kuis berupa bilangan bulat 0–100, timestamp berupa integer epoch.

**Tabel baru**

**`quizzes`** — kuis untuk satu pertemuan
| Field | Tipe | Kegunaan |
|---|---|---|
| id | text (PK) | Identitas kuis |
| lesson_id | text (FK → lessons.id, unik) | Pertemuan pemilik kuis; satu pertemuan satu kuis |
| title | text | Judul kuis |
| pass_score | integer | Nilai minimum lulus, 0–100 |
| is_published | integer (boolean) | Tampil/tidak di ruang belajar |
| is_free_sample | integer (boolean) | Ditandai sebagai kuis contoh gratis di detail kelas |
| created_at | integer (timestamp) | Waktu dibuat |
| updated_at | integer (timestamp) | Waktu terakhir diubah |

**`quiz_questions`** — soal di dalam kuis
| Field | Tipe | Kegunaan |
|---|---|---|
| id | text (PK) | Identitas soal |
| quiz_id | text (FK → quizzes.id) | Kuis pemilik soal |
| prompt | text | Pertanyaan |
| explanation | text (nullable) | Pembahasan singkat setelah menjawab |
| order_index | integer | Urutan soal |
| created_at | integer (timestamp) | Waktu dibuat |

**`quiz_options`** — pilihan jawaban soal
| Field | Tipe | Kegunaan |
|---|---|---|
| id | text (PK) | Identitas pilihan |
| question_id | text (FK → quiz_questions.id) | Soal pemilik pilihan |
| label | text | Label pilihan, misal A/B/C/D |
| text | text | Isi pilihan jawaban |
| is_correct | integer (boolean) | Menandai kunci jawaban |
| order_index | integer | Urutan pilihan |

**`quiz_attempts`** — catatan percobaan kuis
| Field | Tipe | Kegunaan |
|---|---|---|
| id | text (PK) | Identitas percobaan |
| quiz_id | text (FK → quizzes.id) | Kuis yang dikerjakan |
| enrollment_id | text (FK → enrollments.id, nullable) | Akses kelas siswa; kosong untuk kuis contoh publik |
| user_id | text (FK → users.id, nullable) | Siswa yang mengerjakan; kosong untuk pengunjung |
| guest_token | text (nullable) | Penanda percobaan pengunjung tanpa login |
| answers | jsonb | Jawaban siswa per soal |
| score | integer | Nilai hasil penilaian |
| passed | integer (boolean) | Lulus/tidak lulus |
| attempt_number | integer | Urutan percobaan siswa pada kuis tersebut |
| submitted_at | integer (timestamp) | Waktu jawaban dikirim |
| created_at | integer (timestamp) | Waktu percobaan dibuat |

**`certificates`** — sertifikat otomatis
| Field | Tipe | Kegunaan |
|---|---|---|
| id | text (PK) | Identitas sertifikat |
| enrollment_id | text (FK → enrollments.id, unik) | Akses kelas yang memenuhi syarat; satu akses satu sertifikat |
| user_id | text (FK → users.id) | Pemilik sertifikat |
| course_id | text (FK → courses.id) | Kelas yang diselesaikan |
| certificate_code | text (unik) | Kode acak untuk tautan sertifikat |
| recipient_name | text | Nama penerima saat sertifikat diterbitkan |
| course_title | text | Judul kelas saat sertifikat diterbitkan |
| issued_at | integer (timestamp) | Tanggal sertifikat terbit |

**Tabel lama yang dipakai ulang**
| Tabel | Field utama yang terhubung | Kegunaan di Plan 2 |
|---|---|---|
| users | id, name, email, role | Menentukan siswa/admin dan nama penerima sertifikat |
| courses | id, title, slug | Menghubungkan kuis dan sertifikat ke kelas |
| lessons | id, course_id, title, order_index | Menentukan pertemuan yang memiliki kuis |
| enrollments | id, user_id, course_id | Memastikan siswa berhak mengerjakan kuis dan menerima sertifikat |
| lesson_progress | id, enrollment_id, lesson_id, completed_at | Mengecek semua pertemuan sudah selesai sebelum sertifikat terbit |

**Hubungan antar tabel**

```mermaid
erDiagram
    USERS ||--o{ ENROLLMENTS : "memiliki"
    COURSES ||--o{ ENROLLMENTS : "dibeli"
    COURSES ||--o{ LESSONS : "berisi"
    ENROLLMENTS ||--o{ LESSON_PROGRESS : "mencatat"
    LESSONS ||--o{ LESSON_PROGRESS : "dipelajari"

    LESSONS ||--|| QUIZZES : "punya"
    QUIZZES ||--o{ QUIZ_QUESTIONS : "berisi"
    QUIZ_QUESTIONS ||--o{ QUIZ_OPTIONS : "memiliki"
    QUIZZES ||--o{ QUIZ_ATTEMPTS : "dikerjakan"
    ENROLLMENTS ||--o{ QUIZ_ATTEMPTS : "menghasilkan"
    USERS ||--o{ QUIZ_ATTEMPTS : "mengerjakan"

    ENROLLMENTS ||--|| CERTIFICATES : "mendapat"
    USERS ||--o{ CERTIFICATES : "memiliki"
    COURSES ||--o{ CERTIFICATES : "diterbitkan untuk"

    USERS {
        text id PK
        text name
        text email
        text role
    }

    COURSES {
        text id PK
        text title
        text slug
    }

    LESSONS {
        text id PK
        text course_id FK
        text title
        int order_index
    }

    ENROLLMENTS {
        text id PK
        text user_id FK
        text course_id FK
    }

    LESSON_PROGRESS {
        text id PK
        text enrollment_id FK
        text lesson_id FK
        int completed_at
    }

    QUIZZES {
        text id PK
        text lesson_id FK
        text title
        int pass_score
        boolean is_published
        boolean is_free_sample
    }

    QUIZ_QUESTIONS {
        text id PK
        text quiz_id FK
        text prompt
        text explanation
        int order_index
    }

    QUIZ_OPTIONS {
        text id PK
        text question_id FK
        text label
        text text
        boolean is_correct
        int order_index
    }

    QUIZ_ATTEMPTS {
        text id PK
        text quiz_id FK
        text enrollment_id FK
        text user_id FK
        text guest_token
        jsonb answers
        int score
        boolean passed
        int attempt_number
    }

    CERTIFICATES {
        text id PK
        text enrollment_id FK
        text user_id FK
        text course_id FK
        text certificate_code
        text recipient_name
        text course_title
        int issued_at
    }
```

## 7. Tech Stack

Plan 2 mengikuti stack yang sudah dipakai aplikasi agar tidak menambah kompleksitas.

- **Frontend:** Next.js 16 App Router, React 19, Tailwind CSS 4, shadcn/ui, lucide-react.
- **Backend:** API Route Handlers dan Server Actions di dalam proyek Next.js yang sama.
- **Database:** Neon Postgres dengan Drizzle ORM dan drizzle-kit.
- **Autentikasi:** Better Auth, dengan peran `student` dan `admin`.
- **Pembayaran:** Midtrans tetap dipakai untuk fitur yang sudah ada; Plan 2 tidak mengubah alur pembayaran.
- **Deployment:** Vercel, memanfaatkan Vercel Cron yang sudah berjalan untuk pembersihan pesanan kedaluwarsa.
- **Validasi:** Zod untuk validasi form kuis dan jawaban.
- **Sertifikat:** Halaman sertifikat dirender sebagai HTML/CSS siap cetak; pengguna dapat menyimpan PDF melalui fitur cetak browser. Tidak perlu layanan pembuat PDF terpisah untuk tahap ini.
- **Penyimpanan file:** Tidak ada penyimpanan file baru; soal, jawaban, dan data sertifikat disimpan di database.
