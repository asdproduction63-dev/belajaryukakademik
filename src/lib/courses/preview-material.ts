/**
 * Sample text for the free-preview lessons, keyed by `<course slug>#<order>`.
 * Visitors judge a course by these, so each one teaches something real:
 * a short explanation, a worked example, and one question to try.
 * Plain text; blank lines separate paragraphs (the lesson page keeps line breaks).
 */
export const PREVIEW_MATERIAL: Record<string, string> = {
  "bahasa-indonesia-kelas-4-membaca-dan-menulis#1": `Ide pokok adalah gagasan utama yang dibahas dalam satu paragraf. Biasanya ide pokok ada di kalimat utama, yaitu kalimat pertama atau kalimat terakhir paragraf. Kalimat lainnya disebut kalimat penjelas karena menerangkan ide pokok.

Contoh:
"Kucing adalah hewan peliharaan yang banyak disukai. Bulunya lembut dan enak dielus. Kucing juga mudah dirawat dan tidak berisik."
Kalimat pertama berisi gagasan yang dijelaskan oleh kalimat-kalimat sesudahnya, jadi ide pokoknya: kucing banyak disukai sebagai hewan peliharaan.

Cara mencari ide pokok:
1. Baca paragraf sampai selesai.
2. Tanyakan: paragraf ini paling banyak membicarakan apa?
3. Cari kalimat yang dijelaskan oleh kalimat lain.

Coba sendiri:
"Setiap pagi Rina menyiram tanaman. Ia juga memberi pupuk seminggu sekali. Rina sangat rajin merawat kebunnya."
Di mana letak kalimat utamanya, di awal atau di akhir paragraf?`,

  "bahasa-inggris-smp-grammar-untuk-percakapan#1": `Simple present dipakai untuk kebiasaan dan fakta. Rumusnya: subjek + kata kerja bentuk pertama. Untuk subjek he, she, dan it, kata kerja mendapat akhiran -s atau -es.

Contoh:
- I walk to school every day.
- She watches cartoons on Sunday.
- Water boils at 100 degrees Celsius.

Kalimat negatif memakai do not (don't) atau does not (doesn't), lalu kata kerja kembali ke bentuk dasar:
- He doesn't like spicy food. (bukan "doesn't likes")

Kalimat tanya dimulai dengan Do atau Does:
- Do you play football?
- Does your brother cook?

Coba sendiri:
Lengkapi kalimat ini dengan bentuk yang benar dari "go": "My father ___ to the office by bus."`,

  "biologi-sma-kelas-12-genetika-dan-evolusi#1": `Materi genetik adalah bahan yang membawa informasi sifat makhluk hidup dan diwariskan ke keturunannya. Pada sel eukariotik, materi genetik berada di dalam inti sel dalam bentuk kromosom.

Hierarkinya dari yang terbesar:
kromosom → DNA → gen → nukleotida.

Kromosom tersusun atas DNA yang melilit protein histon. Gen adalah segmen DNA yang mengode satu sifat atau satu jenis protein. DNA sendiri merupakan polimer nukleotida.

Setiap nukleotida terdiri dari tiga bagian:
1. Gula deoksiribosa
2. Gugus fosfat
3. Basa nitrogen: adenin (A), timin (T), guanin (G), atau sitosin (C)

Contoh:
Manusia memiliki 46 kromosom di setiap sel tubuh, yaitu 23 pasang. Sel kelamin (sperma dan ovum) hanya memiliki 23 kromosom.

Coba sendiri:
Mengapa sel kelamin hanya membawa separuh jumlah kromosom sel tubuh?`,

  "biologi-sma-kelas-12-genetika-dan-evolusi#2": `DNA berbentuk rantai ganda yang berpilin (double helix), dijelaskan oleh Watson dan Crick pada 1953. Dua rantainya dihubungkan oleh pasangan basa yang selalu tetap:

- Adenin berpasangan dengan timin (A–T), dengan 2 ikatan hidrogen.
- Guanin berpasangan dengan sitosin (G–C), dengan 3 ikatan hidrogen.

Aturan ini membuat satu rantai bisa ditebak dari rantai pasangannya.

Contoh:
Rantai 1: A T G C C A
Rantai 2: T A C G G T

Perbedaan DNA dan RNA:
- Gula: DNA memakai deoksiribosa, RNA memakai ribosa.
- Basa: DNA memiliki timin, RNA memiliki urasil sebagai gantinya.
- Rantai: DNA ganda, RNA umumnya tunggal.

Coba sendiri:
Jika satu rantai DNA berurutan G G A T C T, tuliskan urutan rantai pasangannya.`,

  "fisika-sma-kelas-10-gerak-dan-hukum-newton#1": `Besaran adalah sesuatu yang dapat diukur dan dinyatakan dengan angka serta satuan. Besaran pokok adalah besaran yang satuannya ditetapkan lebih dulu. Dalam Sistem Internasional (SI) ada tujuh besaran pokok:

1. Panjang — meter (m)
2. Massa — kilogram (kg)
3. Waktu — sekon (s)
4. Kuat arus listrik — ampere (A)
5. Suhu — kelvin (K)
6. Jumlah zat — mol (mol)
7. Intensitas cahaya — kandela (cd)

Besaran turunan disusun dari besaran pokok.

Contoh:
Kecepatan = jarak : waktu, jadi satuannya m/s.
Luas = panjang × lebar, jadi satuannya m².

Coba sendiri:
Massa jenis adalah massa dibagi volume. Apa satuan SI untuk massa jenis?`,

  "fisika-sma-kelas-10-gerak-dan-hukum-newton#2": `Besaran skalar hanya memiliki nilai, misalnya massa, waktu, dan jarak. Besaran vektor memiliki nilai dan arah, misalnya perpindahan, kecepatan, dan gaya.

Dua vektor yang tegak lurus dijumlahkan dengan teorema Pythagoras:
R = √(A² + B²)

Contoh:
Seorang anak berjalan 3 m ke timur, lalu 4 m ke utara.
Jarak yang ditempuh = 3 + 4 = 7 m (skalar).
Perpindahannya = √(3² + 4²) = √25 = 5 m ke arah timur laut (vektor).

Jadi jarak dan perpindahan bisa berbeda: jarak menghitung seluruh lintasan, perpindahan hanya melihat posisi awal dan akhir.

Coba sendiri:
Sebuah mobil bergerak 6 km ke barat, lalu 8 km ke selatan. Berapa besar perpindahannya?`,

  "ipa-kelas-5-tubuh-manusia-dan-lingkungan#1": `Kita bernapas untuk mengambil oksigen dari udara dan membuang karbon dioksida. Udara masuk melewati beberapa organ pernapasan secara berurutan:

1. Hidung — menyaring debu dengan rambut halus dan menghangatkan udara.
2. Tenggorokan (trakea) — saluran udara menuju paru-paru.
3. Bronkus — cabang tenggorokan ke paru-paru kanan dan kiri.
4. Bronkiolus — cabang bronkus yang lebih kecil.
5. Alveolus — gelembung kecil di paru-paru, tempat oksigen masuk ke darah.

Contoh:
Saat menarik napas, otot diafragma turun sehingga rongga dada membesar dan udara masuk. Saat membuang napas, diafragma naik dan udara keluar.

Coba sendiri:
Mengapa bernapas lewat hidung lebih baik daripada lewat mulut?`,

  "ipa-smp-kelas-9-listrik-dan-magnet#1": `Listrik statis adalah muatan listrik yang diam pada suatu benda. Benda bisa bermuatan karena elektronnya berpindah saat digosok dengan benda lain.

- Benda yang kehilangan elektron menjadi bermuatan positif.
- Benda yang menerima elektron menjadi bermuatan negatif.

Contoh:
Kaca yang digosok dengan kain sutra menjadi bermuatan positif, karena elektron kaca pindah ke sutra.
Penggaris plastik yang digosok dengan rambut kering menjadi bermuatan negatif, lalu bisa menarik potongan kertas kecil.

Sifat muatan listrik:
- Muatan sejenis tolak-menolak.
- Muatan tidak sejenis tarik-menarik.

Coba sendiri:
Dua balon digosok pada rambut yang sama lalu didekatkan. Apakah keduanya tarik-menarik atau tolak-menolak? Jelaskan.`,

  "ipa-smp-kelas-9-listrik-dan-magnet#2": `Besar gaya tarik atau tolak antara dua muatan dihitung dengan hukum Coulomb:

F = k × q₁ × q₂ / r²

F = gaya Coulomb (newton)
k = 9 × 10⁹ N·m²/C²
q₁, q₂ = besar muatan (coulomb)
r = jarak antarmuatan (meter)

Gaya makin besar jika muatannya besar, dan makin kecil jika jaraknya jauh.

Contoh:
Dua muatan masing-masing 1 × 10⁻⁶ C berjarak 0,1 m.
F = 9 × 10⁹ × (1 × 10⁻⁶) × (1 × 10⁻⁶) / (0,1)²
F = 9 × 10⁻³ / 10⁻² = 0,9 N

Jika jaraknya dijadikan dua kali lipat, gayanya menjadi seperempat semula, karena jarak dikuadratkan.

Coba sendiri:
Jika jarak dua muatan dijadikan setengahnya, berapa kali gaya semula?`,

  "kimia-sma-kelas-11-stoikiometri-dan-larutan#1": `Mol adalah satuan jumlah zat. Satu mol berisi 6,02 × 10²³ partikel, angka yang disebut bilangan Avogadro (L).

Hubungan penting:
- Jumlah partikel = mol × L
- Massa (gram) = mol × Mr (atau Ar untuk unsur)

Mr adalah massa molekul relatif, yaitu jumlah Ar semua atom dalam satu molekul.

Contoh:
Berapa mol yang ada dalam 36 gram air (H₂O)? (Ar H = 1, O = 16)
Mr H₂O = 2 × 1 + 16 = 18
mol = 36 / 18 = 2 mol
Jumlah molekulnya = 2 × 6,02 × 10²³ = 1,204 × 10²⁴ molekul.

Coba sendiri:
Hitung mol dalam 44 gram CO₂. (Ar C = 12, O = 16)`,

  "kimia-sma-kelas-11-stoikiometri-dan-larutan#2": `Untuk gas, mol juga bisa dihubungkan dengan volume. Pada keadaan standar (STP: 0 °C dan 1 atm), satu mol gas apa pun bervolume 22,4 liter.

Volume gas (STP) = mol × 22,4 L

Contoh:
Berapa volume 8 gram gas oksigen (O₂) pada STP? (Ar O = 16)
Mr O₂ = 32
mol = 8 / 32 = 0,25 mol
Volume = 0,25 × 22,4 = 5,6 liter

Peta konversi yang sering dipakai:
massa ⇄ mol ⇄ jumlah partikel
                ⇅
        volume gas (STP)
Hampir semua soal stoikiometri dimulai dengan mengubah data ke mol.

Coba sendiri:
Berapa gram gas NH₃ yang volumenya 11,2 liter pada STP? (Ar N = 14, H = 1)`,

  "matematika-kelas-6-siap-ujian-sekolah#1": `Pecahan menunjukkan bagian dari keseluruhan. Pada pecahan 3/4, angka 3 disebut pembilang dan 4 disebut penyebut.

Mengubah pecahan ke desimal: bagi pembilang dengan penyebut.
3/4 = 3 : 4 = 0,75

Bisa juga dengan mengubah penyebut menjadi 10, 100, atau 1000:
3/4 = 75/100 = 0,75

Contoh:
2/5 = 4/10 = 0,4
1/8 = 125/1000 = 0,125

Mengubah desimal ke pecahan: tulis sebagai per 10, per 100, dan seterusnya, lalu sederhanakan.
0,6 = 6/10 = 3/5

Coba sendiri:
Ubah 7/20 menjadi bilangan desimal.`,

  "matematika-kelas-6-siap-ujian-sekolah#2": `Menjumlahkan atau mengurangkan pecahan berpenyebut berbeda: samakan penyebutnya dulu memakai KPK.

Contoh:
1/3 + 1/4
KPK dari 3 dan 4 adalah 12.
1/3 = 4/12 dan 1/4 = 3/12
Jadi 1/3 + 1/4 = 4/12 + 3/12 = 7/12

Mengalikan pecahan: kalikan pembilang dengan pembilang, penyebut dengan penyebut.
2/3 × 3/5 = 6/15 = 2/5

Membagi pecahan: balik pecahan pembagi, lalu kalikan.
3/4 : 1/2 = 3/4 × 2/1 = 6/4 = 1 1/2

Coba sendiri:
Ibu memiliki 3/4 kg gula dan memakai 1/3 kg untuk membuat kue. Berapa kg gula yang tersisa?`,

  "matematika-smp-kelas-8-aljabar-dan-persamaan-garis#1": `Bentuk aljabar memakai huruf (variabel) untuk mewakili bilangan yang belum diketahui. Pada bentuk 3x + 5:
- x adalah variabel
- 3 adalah koefisien x
- 5 adalah konstanta
- 3x dan 5 masing-masing disebut suku

Suku sejenis adalah suku dengan variabel dan pangkat yang sama, misalnya 2x dan 7x. Hanya suku sejenis yang bisa dijumlahkan atau dikurangkan.

Contoh:
Sederhanakan 4x + 3y − x + 2y.
Kelompokkan suku sejenis: (4x − x) + (3y + 2y)
Hasilnya: 3x + 5y

Coba sendiri:
Sederhanakan 5a − 2b + 3a + 6b − 4.`,

  "matematika-smp-kelas-8-aljabar-dan-persamaan-garis#2": `Perkalian bentuk aljabar memakai sifat distributif: kalikan bilangan di luar kurung dengan setiap suku di dalamnya.

a(b + c) = ab + ac

Contoh 1:
3(2x − 5) = 6x − 15

Untuk dua suku dikali dua suku, kalikan setiap suku kiri dengan setiap suku kanan:
(x + 2)(x + 3) = x² + 3x + 2x + 6 = x² + 5x + 6

Contoh 2:
(x − 4)(x + 1) = x² + x − 4x − 4 = x² − 3x − 4

Perhatikan tanda: negatif dikali positif menghasilkan negatif.

Coba sendiri:
Jabarkan (2x + 1)(x − 3).`,
};
