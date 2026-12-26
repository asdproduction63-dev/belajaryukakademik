// Data contoh prototipe. Di aplikasi asli semuanya dari database, dan kunci jawaban
// TIDAK dikirim ke browser sebelum siswa mengirim jawaban.
const soal = (prompt, options, answer, explanation) => ({ prompt, options, answer, explanation });

const DATA = {
  student: "Siswa Contoh",
  code: "BY-7K4Q-M9XT-2HVP",
  course: {
    title: "Matematika SMP Kelas 8: Aljabar dan Persamaan Garis",
    level: "SMP", subject: "Matematika", price: 149000,
    about: "Kuasai bentuk aljabar, fungsi, dan persamaan garis lurus dengan latihan bertingkat dari dasar hingga soal HOTS.",
    topics: ["Bentuk aljabar", "Relasi dan fungsi", "Gradien", "Persamaan garis lurus", "Sistem persamaan linear dua variabel"],
  },
  lessons: [
    { title: "Mengenal bentuk aljabar", text: "Bentuk aljabar tersusun dari variabel, koefisien, dan konstanta.\n\nPada 5x + 7, huruf x adalah variabel, 5 adalah koefisien, dan 7 adalah konstanta. Suku sejenis punya variabel dan pangkat yang sama, misalnya 3x² dan −7x²." },
    { title: "Operasi hitung bentuk aljabar", text: "Suku yang bisa dijumlahkan hanya suku sejenis.\n\nContoh: 5x + 2x = 7x, tetapi 5x + 2y tidak bisa disederhanakan lagi." },
    { title: "Relasi dan fungsi", text: "Fungsi memasangkan setiap anggota daerah asal dengan tepat satu anggota daerah kawan.\n\nUntuk mencari f(4) dari f(x) = 3x − 2, ganti x dengan 4." },
    { title: "Koordinat Kartesius", text: "Titik ditulis (x, y): geser mendatar sejauh x, lalu tegak sejauh y." },
    { title: "Gradien garis lurus", text: "Gradien menunjukkan kemiringan garis: selisih y dibagi selisih x.\n\nDari titik (1, 2) dan (3, 8): m = (8 − 2) / (3 − 1) = 3. Garis yang sejajar punya gradien sama. Dua garis tegak lurus jika hasil kali gradiennya −1." },
    { title: "Persamaan garis lurus", text: "Bentuk umum y = mx + c, dengan m gradien dan c titik potong terhadap sumbu y." },
    { title: "Sistem persamaan linear dua variabel", text: "SPLDV mencari nilai x dan y yang memenuhi dua persamaan sekaligus.\n\nEliminasi: jumlahkan atau kurangkan dua persamaan supaya satu variabel hilang. Substitusi: ganti satu variabel dengan bentuk dari persamaan lain." },
    { title: "Latihan campuran", text: "Kerjakan ulang contoh dari pertemuan 1 sampai 7, lalu catat bagian yang masih membingungkan." },
  ],
  // Kunci = nomor pertemuan. Satu pertemuan paling banyak satu kuis.
  quizzes: {
    1: { title: "Kuis bentuk aljabar", pass: 70, published: true, sample: true, questions: [
      soal("Berapa koefisien x pada 5x − 3y + 7?", ["−3", "5", "7", "x"], 1, "Koefisien adalah angka yang menempel pada variabel. Di depan x ada angka 5."),
      soal("Mana konstanta pada 4a + 2b − 9?", ["4", "2", "9", "−9"], 3, "Konstanta tidak punya variabel. Tanda kurangnya ikut, jadi −9."),
      soal("Mana suku yang sejenis dengan 3x²?", ["−7x²", "3x", "2y²", "3"], 0, "Suku sejenis punya variabel dan pangkat yang sama, yaitu x²."),
      soal("Bentuk sederhana dari 5x + 2x adalah …", ["7x²", "10x", "7x", "52x"], 2, "Jumlahkan koefisiennya: 5 + 2 = 7. Variabelnya tetap x."),
      soal("Jika a = 4, nilai 2a + 3 adalah …", ["9", "11", "14", "27"], 1, "2 × 4 + 3 = 8 + 3 = 11."),
    ] },
    3: { title: "Kuis relasi dan fungsi", pass: 70, published: true, sample: false, questions: [
      soal("Jika f(x) = 3x − 2, nilai f(4) adalah …", ["5", "10", "12", "14"], 1, "3 × 4 − 2 = 10."),
      soal("Himpunan pasangan berurutan mana yang merupakan fungsi?", ["{(1,2), (1,3)}", "{(2,1), (2,5)}", "{(1,2), (2,3), (3,4)}", "{(3,4), (3,6)}"], 2, "Setiap anggota daerah asal hanya boleh punya satu pasangan."),
      soal("Himpunan semua hasil pemetaan disebut …", ["Domain", "Kodomain", "Relasi", "Range"], 3, "Range adalah daerah hasil."),
      soal("Jika f(x) = 2x + 1 dan f(a) = 9, nilai a adalah …", ["4", "3", "5", "19"], 0, "2a + 1 = 9, maka 2a = 8 dan a = 4."),
      soal("Daerah asal {1, 2, 3} dan f(x) = x + 5. Daerah hasilnya …", ["{1, 2, 3}", "{6, 7, 8}", "{5, 6, 7}", "{5, 10, 15}"], 1, "Tambahkan 5 ke setiap anggota: 6, 7, 8."),
    ] },
    5: { title: "Kuis gradien garis lurus", pass: 80, published: true, sample: false, questions: [
      soal("Gradien garis y = 2x + 1 adalah …", ["1", "2", "3", "−2"], 1, "Pada y = mx + c, gradien adalah m, yaitu 2."),
      soal("Gradien garis yang melalui (1, 2) dan (3, 8) adalah …", ["2", "4", "3", "6"], 2, "(8 − 2) / (3 − 1) = 6 / 2 = 3."),
      soal("Gradien garis mendatar adalah …", ["0", "1", "−1", "Tidak terdefinisi"], 0, "Nilai y tidak berubah, jadi selisih y adalah 0."),
      soal("Gradien garis yang sejajar dengan y = 4x − 3 adalah …", ["−3", "−1/4", "1/4", "4"], 3, "Garis sejajar punya gradien yang sama."),
      soal("Garis bergradien 2 tegak lurus dengan garis bergradien …", ["2", "−1/2", "1/2", "−2"], 1, "Hasil kali dua gradien yang tegak lurus adalah −1: 2 × (−1/2) = −1."),
    ] },
    7: { title: "Kuis SPLDV", pass: 70, published: true, sample: false, questions: [
      soal("Penyelesaian x + y = 7 dan x − y = 3 adalah …", ["x = 5, y = 2", "x = 4, y = 3", "x = 2, y = 5", "x = 6, y = 1"], 0, "Jumlahkan keduanya: 2x = 10, maka x = 5 dan y = 2."),
      soal("2 buku dan 1 pensil Rp 11.000. 1 buku dan 1 pensil Rp 7.000. Harga 1 buku …", ["Rp 3.000", "Rp 3.500", "Rp 4.000", "Rp 5.000"], 2, "Kurangkan: selisihnya tepat 1 buku, yaitu Rp 4.000."),
      soal("Metode yang menghilangkan salah satu variabel disebut …", ["Grafik", "Eliminasi", "Faktorisasi", "Pemangkatan"], 1, "Eliminasi berarti menghilangkan."),
      soal("Jika y = 2x dan x + y = 9, nilai x adalah …", ["2", "4", "6", "3"], 3, "Substitusi y: x + 2x = 9, maka 3x = 9 dan x = 3."),
      soal("Titik mana yang memenuhi x + 2y = 8?", ["(3, 2)", "(2, 3)", "(4, 1)", "(1, 4)"], 1, "2 + 2 × 3 = 8."),
    ] },
    8: { title: "Kuis latihan campuran", pass: 75, published: false, sample: false, questions: [
      soal("Titik potong garis y = 3x + 6 dengan sumbu y adalah …", ["(0, 6)", "(6, 0)", "(0, 3)", "(3, 6)"], 0, "Isi x = 0, maka y = 6."),
      soal("Bentuk sederhana dari 3(x + 2) adalah …", ["3x + 2", "x + 6", "3x + 6", "3x + 5"], 2, "Kalikan 3 ke setiap suku di dalam kurung."),
    ] },
  },
};
const FREE_QUESTIONS = 3, MIN_Q = 5, MAX_Q = 10;

// Keadaan siswa untuk tiap skenario di index.html.
const SCENES = {
  berjalan: { done: [1, 2, 3, 4, 5, 6], attempts: { 1: [100], 3: [60, 80], 5: [40] }, issued: null },
  hampir: { done: [1, 2, 3, 4, 5, 6, 7, 8], attempts: { 1: [100], 3: [60, 80], 5: [40, 80] }, issued: null },
  selesai: { done: [1, 2, 3, 4, 5, 6, 7, 8], attempts: { 1: [100], 3: [60, 80], 5: [40, 80], 7: [100] }, issued: "26 Desember 2026" },
};

const KEY = "prototipe-belajaryuk";
const params = new URLSearchParams(location.search);
const clone = (x) => JSON.parse(JSON.stringify(x));
let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch { S = null; }
S ??= { ...clone(SCENES.berjalan), quizzes: clone(DATA.quizzes) };
if (SCENES[params.get("skenario")]) S = { ...clone(SCENES[params.get("skenario")]), quizzes: clone(DATA.quizzes) };
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* prototipe tetap jalan tanpa penyimpanan */ } }
save();

const best = (n) => Math.max(-1, ...(S.attempts[n] ?? []));
const passed = (n) => best(n) >= S.quizzes[n].pass;
const liveQuizzes = () => Object.keys(S.quizzes).map(Number).filter((n) => S.quizzes[n].published);
function requirements() {
  const lessons = DATA.lessons.map((_, i) => i + 1).filter((n) => !S.done.includes(n));
  const quizzes = liveQuizzes().filter((n) => !passed(n));
  return { lessons, quizzes, met: !lessons.length && !quizzes.length };
}
/** Terbitkan sertifikat bila semua syarat terpenuhi. Benar hanya saat baru terbit. */
function issue() {
  if (S.issued || !requirements().met) return false;
  S.issued = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  save();
  return true;
}
