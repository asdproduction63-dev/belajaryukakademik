import type { Course } from "./types";

const day = 24 * 60 * 60 * 1000;
const base = Date.UTC(2026, 10, 1);

export const MOCK_COURSES: Course[] = [
  {
    id: "c-001",
    title: "Matematika Kelas 6: Siap Ujian Sekolah",
    slug: "matematika-kelas-6-siap-ujian-sekolah",
    level: "SD",
    subject: "Matematika",
    description:
      "Latihan terarah untuk pecahan, bangun ruang, dan soal cerita, lengkap dengan pembahasan langkah demi langkah.",
    syllabus:
      "Pecahan dan desimal; Skala dan perbandingan; Bangun ruang; Statistika sederhana; Simulasi ujian",
    price: 99000,
    thumbnailUrl: null,
    isPublished: true,
    createdAt: base + 20 * day,
    lessonCount: 12,
  },
  {
    id: "c-002",
    title: "IPA Kelas 5: Tubuh Manusia dan Lingkungan",
    slug: "ipa-kelas-5-tubuh-manusia-dan-lingkungan",
    level: "SD",
    subject: "IPA",
    description:
      "Mengenal organ tubuh, rantai makanan, dan siklus air lewat penjelasan visual dan percobaan sederhana di rumah.",
    syllabus:
      "Organ pernapasan; Organ pencernaan; Rantai makanan; Siklus air; Kalor dan perpindahannya",
    price: 79000,
    thumbnailUrl: null,
    isPublished: true,
    createdAt: base + 18 * day,
    lessonCount: 10,
  },
  {
    id: "c-003",
    title: "Bahasa Indonesia Kelas 4: Membaca dan Menulis",
    slug: "bahasa-indonesia-kelas-4-membaca-dan-menulis",
    level: "SD",
    subject: "Bahasa Indonesia",
    description:
      "Melatih pemahaman bacaan, menemukan ide pokok, dan menulis karangan pendek yang runtut.",
    syllabus:
      "Ide pokok paragraf; Kosakata baku; Puisi anak; Menulis karangan; Membaca nyaring",
    price: 69000,
    thumbnailUrl: null,
    isPublished: true,
    createdAt: base + 9 * day,
    lessonCount: 8,
  },
  {
    id: "c-004",
    title: "Matematika SMP Kelas 8: Aljabar dan Persamaan Garis",
    slug: "matematika-smp-kelas-8-aljabar-dan-persamaan-garis",
    level: "SMP",
    subject: "Matematika",
    description:
      "Kuasai bentuk aljabar, fungsi, dan persamaan garis lurus dengan latihan bertingkat dari dasar hingga soal HOTS.",
    syllabus:
      "Bentuk aljabar; Relasi dan fungsi; Gradien; Persamaan garis lurus; Sistem persamaan linear dua variabel",
    price: 149000,
    thumbnailUrl: null,
    isPublished: true,
    createdAt: base + 22 * day,
    lessonCount: 14,
  },
  {
    id: "c-005",
    title: "IPA SMP Kelas 9: Listrik dan Magnet",
    slug: "ipa-smp-kelas-9-listrik-dan-magnet",
    level: "SMP",
    subject: "IPA",
    description:
      "Memahami listrik statis, rangkaian listrik, dan kemagnetan lewat animasi dan contoh di kehidupan sehari-hari.",
    syllabus:
      "Listrik statis; Hukum Ohm; Rangkaian seri dan paralel; Energi listrik; Kemagnetan dan induksi",
    price: 129000,
    thumbnailUrl: null,
    isPublished: true,
    createdAt: base + 15 * day,
    lessonCount: 12,
  },
  {
    id: "c-006",
    title: "Bahasa Inggris SMP: Grammar untuk Percakapan",
    slug: "bahasa-inggris-smp-grammar-untuk-percakapan",
    level: "SMP",
    subject: "Bahasa Inggris",
    description:
      "Tenses, kalimat tanya, dan ungkapan sehari-hari yang langsung dipakai dalam percakapan dan teks pendek.",
    syllabus:
      "Simple present dan past; Present continuous; Question words; Descriptive text; Short functional text",
    price: 119000,
    thumbnailUrl: null,
    isPublished: true,
    createdAt: base + 6 * day,
    lessonCount: 10,
  },
  {
    id: "c-007",
    title: "Fisika SMA Kelas 10: Gerak dan Hukum Newton",
    slug: "fisika-sma-kelas-10-gerak-dan-hukum-newton",
    level: "SMA",
    subject: "Fisika",
    description:
      "Konsep kinematika dan dinamika dijelaskan dari intuisi, lalu diterapkan ke soal ujian dan seleksi masuk PTN.",
    syllabus:
      "Besaran dan vektor; Gerak lurus; Gerak parabola; Hukum Newton; Gaya gesek",
    price: 199000,
    thumbnailUrl: null,
    isPublished: true,
    createdAt: base + 24 * day,
    lessonCount: 16,
  },
  {
    id: "c-008",
    title: "Kimia SMA Kelas 11: Stoikiometri dan Larutan",
    slug: "kimia-sma-kelas-11-stoikiometri-dan-larutan",
    level: "SMA",
    subject: "Kimia",
    description:
      "Hitungan mol, konsentrasi, dan pH larutan dengan cara cepat yang tetap mudah dipahami.",
    syllabus:
      "Konsep mol; Persamaan reaksi; Konsentrasi larutan; Asam dan basa; Larutan penyangga",
    price: 189000,
    thumbnailUrl: null,
    isPublished: true,
    createdAt: base + 12 * day,
    lessonCount: 14,
  },
  {
    id: "c-009",
    title: "Biologi SMA Kelas 12: Genetika dan Evolusi",
    slug: "biologi-sma-kelas-12-genetika-dan-evolusi",
    level: "SMA",
    subject: "Biologi",
    description:
      "Dari DNA hingga hukum Mendel dan teori evolusi, disertai latihan soal persilangan yang sering keluar di ujian.",
    syllabus:
      "Materi genetik; Sintesis protein; Hukum Mendel; Pola hereditas; Teori evolusi",
    price: 179000,
    thumbnailUrl: null,
    isPublished: true,
    createdAt: base + 3 * day,
    lessonCount: 12,
  },
  {
    id: "c-010",
    title: "Matematika SMA: Persiapan UTBK (draf)",
    slug: "matematika-sma-persiapan-utbk",
    level: "SMA",
    subject: "Matematika",
    description:
      "Kelas yang masih disiapkan admin dan belum tampil di katalog.",
    syllabus: "Penalaran matematika; Penalaran kuantitatif",
    price: 249000,
    thumbnailUrl: null,
    isPublished: false,
    createdAt: base + 26 * day,
    lessonCount: 0,
  },
];
