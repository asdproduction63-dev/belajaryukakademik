# DESIGN.md: BelajarYuk!! Akademik

Arah desain untuk semua halaman. Sumber identitas: logo di folder `LOGO/`
(indigo dan violet di atas krem, huruf tebal membulat, kilau empat sudut,
garis coretan tangan di bawah "Yuk!!").

Dial: ENERGY 3 / RHYTHM 3 / MOTION 2

## Siapa yang dilayani

Siswa SD, SMP, SMA dan orang tua yang membayar. Kebanyakan membuka dari HP di
jaringan seluler. Janji utama produk: harga terlihat dalam hitungan detik, bayar
otomatis, kelas langsung terbuka.

## Kepribadian

Ceria dan bertenaga, seperti buku tulis yang baru dibeli: bersemangat, tapi
tetap rapi supaya orang tua percaya. Ceria datang dari huruf, warna, dan coretan
tangan, bukan dari dekorasi yang menumpuk.

## Warna

| Token | Nilai | Dipakai untuk | Alasan |
|---|---|---|---|
| Krem (latar) | `#FBF6EC` | Latar halaman | Latar krem di logo; lebih hangat dan tidak silau dibanding putih untuk dibaca lama |
| Kertas | `#FFFDF8` | Permukaan kartu dan form | Sedikit lebih terang dari latar supaya kartu terbaca sebagai lembar di atas meja |
| Tinta | `#1F1B4D` | Teks utama | Indigo sangat gelap: sekeluarga dengan logo, kontras di atas krem lebih dari 14:1 |
| Indigo | `#4338CA` | Warna inti: tombol utama, tautan, jenjang SMA | Warna "Belajar" di logo |
| Violet | `#6D28D9` | Warna inti kedua: jenjang SMP, momen "Yuk" | Warna "Yuk!!" di logo |
| Kunyit | `#F6B73C` | Aksen tunggal: label harga dan jenjang SD | Harga adalah janji utama produk, jadi aksen hanya jatuh di sana |

Gradien indigo ke violet hanya dipakai di logo dan pada coretan tangan (motif
identitas), karena itu memang warna merek, bukan efek dekorasi.

## Huruf

- Judul: **Fredoka** (600 dan 700). Huruf membulat dan gemuk, paling dekat dengan
  bentuk huruf logo, ramah untuk anak SD tanpa terasa kekanakan di judul SMA.
- Isi: **Plus Jakarta Sans**. Dirancang oleh studio huruf Indonesia, nyaman
  dibaca kecil di layar HP, angka harga tegas.

## Motif identitas

Coretan tangan dari logo (garis melengkung di bawah "Yuk!!") muncul di bawah
satu kata penting di setiap judul halaman utama. Kilau empat sudut hanya muncul
di logo dan satu kali di bagian pembuka beranda, tidak dipakai sebagai ikon fitur.

## Kartu dan pita

- **Kartu belajar.** Setiap kelas adalah satu kartu dengan garis tinta, sampul
  gambar mapel, dan lembar kedua berwarna jenjangnya di belakang, seperti kartu
  berikutnya dalam tumpukan. Di beranda ketiga jenjang dipegang seperti kartu di
  tangan, dan katalognya tumpukan yang digeser. Alasannya: memilih kelas jadi satu
  gerakan yang sudah dikenal di HP, dan harga tetap terlihat di setiap kartu.
- **Rel geser** (`card-rail.tsx`): usap, seret dengan mouse, tombol, atau Tab. Kartu
  berikutnya selalu mengintip. Untuk membandingkan semuanya ada "Lihat semua".
- **Pita halaman** (`page-band.tsx`): halaman milik sebuah kelas memakai warna muda
  jenjangnya, halaman lain memakai indigo merek. Alasannya: orang tahu sedang di
  kelas mana sebelum membaca judul. Checkout dan pembayaran sengaja tanpa pita,
  supaya perhatian tetap di nominal.
- **Garis tinta penuh** untuk kartu utama halaman, garis tipis untuk isi pendukung.
- **Panel admin** memakai menu berlatar tinta dan tanpa footer toko, karena itu
  tempat kerja.

## Bentuk

- Sudut: kartu kelas dan kartu utama 28px, kartu pendukung 20px, tombol dan input 14px, chip filter bulat penuh (chip memang
  tombol pilihan yang ditekan, bentuk bulat membedakannya dari tombol aksi).
- Bayangan: tinta tegas 3px pada tombol utama dan kartu harga; lembar warna jenjang
  5px di belakang kartu kelas. Elemen lain rata.
- Ikon: Lucide dengan garis 2.25 supaya setebal huruf logo; hanya untuk penunjuk
  fungsi (cari, kunci, centang, panah kembali), tidak sebagai hiasan fitur.

## Gerak (MOTION 2)

Transisi saat disorot dan ditekan, kartu kelas terangkat sedikit. Tidak ada
animasi berulang. Semua gerak berhenti pada `prefers-reduced-motion`.

## Tema

Terang saja (keputusan pemilik). Tidak ada mode gelap.
