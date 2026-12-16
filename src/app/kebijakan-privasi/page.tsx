import type { Metadata } from "next";

import { ContactEmail, Fact, LegalDocument } from "@/components/legal/legal-document";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Data apa yang disimpan BelajarYuk!! Akademik, untuk apa, siapa yang ikut memprosesnya, dan cara meminta data diubah atau dihapus.",
};

/**
 * Privacy policy, written from what the app actually stores (users, sessions,
 * orders, payments, enrollments, lesson progress) and who processes it. No
 * analytics or ad trackers run on the site; keep this text in step if that changes.
 */
export default function PrivacyPage() {
  const sections = [
    {
      id: "pengelola",
      heading: "Siapa yang mengelola datamu",
      body: (
        <p>
          Data di BelajarYuk!! Akademik dikelola oleh <Fact value={LEGAL.operator} />,{" "}
          <Fact value={LEGAL.city} />. Untuk semua urusan data pribadi, hubungi{" "}
          <ContactEmail />.
        </p>
      ),
    },
    {
      id: "data",
      heading: "Data yang kami simpan",
      body: (
        <ul>
          <li><strong>Akun:</strong> nama, email, dan kata sandi. Kata sandi disimpan dalam bentuk terenkripsi (hash), sehingga kami tidak dapat melihatnya.</li>
          <li><strong>Sesi masuk:</strong> alamat IP dan jenis browser/perangkat saat kamu masuk, untuk menjaga keamanan akun.</li>
          <li><strong>Pembelian:</strong> kelas yang dipesan, harga, biaya, metode pembayaran yang dipilih, status, dan waktu pembayaran.</li>
          <li><strong>Belajar:</strong> kelas yang kamu miliki dan pertemuan yang sudah kamu selesaikan.</li>
          <li><strong>Rekaman sesi live:</strong> sesi dapat direkam agar bisa diputar ulang oleh pembeli kelas yang sama. Jika kamu menyalakan kamera, mikrofon, atau menulis di chat saat sesi, itu bisa ikut terekam. Matikan kamera dan mikrofon bila tidak ingin tampil di rekaman.</li>
        </ul>
      ),
    },
    {
      id: "tidak",
      heading: "Data yang tidak kami simpan",
      body: (
        <ul>
          <li>Nomor kartu, CVV, PIN, atau kata sandi m-banking. Semua itu dimasukkan langsung ke penyedia pembayaran.</li>
          <li>Data pelacakan untuk iklan. Situs ini tidak memakai alat analitik atau iklan pihak ketiga.</li>
        </ul>
      ),
    },
    {
      id: "tujuan",
      heading: "Untuk apa data dipakai",
      body: (
        <ul>
          <li>Membuat dan mengamankan akunmu.</li>
          <li>Memproses pembayaran dan membuka kelas yang sudah lunas.</li>
          <li>Menyimpan progres agar kamu bisa melanjutkan dari pertemuan terakhir.</li>
          <li>Menjawab pertanyaan, keluhan, dan permintaan pengembalian dana.</li>
          <li>Memenuhi kewajiban hukum, misalnya pencatatan transaksi.</li>
        </ul>
      ),
    },
    {
      id: "pihak",
      heading: "Pihak yang ikut memproses",
      body: (
        <>
          <p>Kami tidak menjual datamu. Data hanya dibagikan seperlunya kepada:</p>
          <ul>
            <li><strong>Midtrans</strong>, penyedia pembayaran: menerima nomor pesanan dan jumlah tagihan, serta data yang kamu masukkan sendiri di halaman pembayarannya (misalnya data kartu).</li>
            <li><strong>Agora</strong>, penyedia panggilan video untuk Ruang BelajarYuk di situs ini. Saat kamu masuk ruang, nama tampilan, alamat IP, serta suara dan video yang kamu nyalakan diteruskan lewat layanan itu ke peserta lain. Kamera dan mikrofon mati sampai kamu menyalakannya sendiri.</li>
            <li><strong>Zoom atau Google Meet</strong>, bila pertemuan live berlangsung di sana. Saat bergabung, nama, suara, dan video yang kamu tampilkan diproses oleh layanan itu sesuai kebijakan privasinya sendiri. Kami tidak mengirim data akunmu ke sana.</li>
            <li><strong>Penyedia hosting dan database</strong> tempat aplikasi dan data disimpan.</li>
            <li>Pihak berwenang, bila diwajibkan oleh hukum.</li>
          </ul>
        </>
      ),
    },
    {
      id: "cookie",
      heading: "Cookie",
      body: (
        <p>
          Kami hanya memakai cookie sesi agar kamu tetap masuk. Cookie ini
          berlaku paling lama 30 hari atau sampai kamu keluar. Tidak ada cookie
          iklan atau pelacak.
        </p>
      ),
    },
    {
      id: "simpan",
      heading: "Berapa lama data disimpan",
      body: (
        <p>
          Data akun, kelas, dan progres disimpan selama akunmu aktif. Catatan
          transaksi dapat tetap kami simpan setelah akun dihapus selama
          diwajibkan oleh peraturan pajak dan akuntansi, tanpa dipakai untuk
          keperluan lain.
        </p>
      ),
    },
    {
      id: "hak",
      heading: "Hakmu",
      body: (
        <>
          <p>
            Sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi, kamu
            berhak meminta salinan data, memperbaiki data yang salah, atau
            menghapus akun beserta datanya.
          </p>
          <p>
            Profil dan riwayat transaksimu bisa dilihat di halaman Akun. Untuk
            perubahan atau penghapusan, kirim email dari alamat yang terdaftar ke{" "}
            <ContactEmail />. Kami membalas lewat email setelah permintaan
            diproses. Setelah akun dihapus, kelas yang sudah dibeli tidak dapat
            dibuka lagi.
          </p>
          <p>
            Siswa di bawah 18 tahun sebaiknya memakai layanan ini dengan
            persetujuan orang tua atau wali, yang juga dapat mengajukan
            permintaan di atas.
          </p>
        </>
      ),
    },
    {
      id: "keamanan",
      heading: "Keamanan dan perubahan",
      body: (
        <p>
          Situs memakai koneksi terenkripsi (HTTPS) dan kata sandi tidak
          disimpan dalam bentuk asli. Jika terjadi kebocoran data yang menyangkut akunmu,
          kami memberitahumu lewat email. Kebijakan ini dapat diperbarui;
          tanggal berlakunya tertulis di bagian atas halaman.
        </p>
      ),
    },
  ];

  return (
    <LegalDocument
      current="privacy"
      title="Kebijakan Privasi"
      keyword="Privasi"
      intro={
        <p>
          Kami menyimpan data seperlunya untuk akun, pembayaran, dan progres
          belajarmu. Data kartu tidak pernah kami simpan, tidak ada pelacak
          iklan, dan kamu bisa meminta datamu dihapus kapan saja.
        </p>
      }
      sections={sections}
    />
  );
}
