import type { Metadata } from "next";
import Link from "next/link";

import { ContactEmail, Fact, LegalDocument } from "@/components/legal/legal-document";
import { LEGAL } from "@/lib/legal";
import { PAYMENT_WINDOW_MINUTES } from "@/lib/payments/types";
import { PAID_CHECKOUT_OPEN } from "@/lib/payments/availability";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description:
    "Aturan memakai BelajarYuk!! Akademik: akun, harga dan pembayaran, akses kelas, pengembalian dana, dan penggunaan materi.",
};

const link = "font-semibold text-primary underline underline-offset-4";

/**
 * Terms of use. Every rule here mirrors how the app actually behaves (payment
 * windows, automatic unlocking, fees shown before paying); the refund window
 * is the owner's choice from src/lib/legal.ts.
 */
export default function TermsPage() {
  const sections = [
    {
      id: "layanan",
      heading: "Tentang layanan",
      body: (
        <>
          <p>
            BelajarYuk!! Akademik adalah layanan kelas online untuk siswa SD,
            SMP, dan SMA yang dikelola oleh <Fact value={LEGAL.operator} />,
            berkedudukan di <Fact value={LEGAL.city} />. Setiap kelas berisi
            sejumlah pertemuan live lewat Ruang BelajarYuk di situs ini, Zoom,
            atau Google Meet sesuai jadwal,
            beserta rekaman dan/atau materi teksnya.
          </p>
          <p>
            Dengan membuat akun atau membeli kelas, kamu menyetujui syarat ini
            dan <Link href={routes.privacy} className={link}>Kebijakan Privasi</Link>.
            Siswa yang belum berusia 18 tahun sebaiknya mendaftar dan membeli
            bersama orang tua atau wali.
          </p>
        </>
      ),
    },
    {
      id: "akun",
      heading: "Akun",
      body: (
        <ul>
          <li>Daftar dengan nama, email yang aktif, dan kata sandi minimal 8 karakter.</li>
          <li>Satu akun untuk satu orang. Jaga kerahasiaan kata sandimu; aktivitas di akunmu dianggap dilakukan olehmu.</li>
          <li>Kelas yang dibeli tersimpan di akun yang dipakai saat membeli dan tidak dapat dipindahkan ke akun lain.</li>
          <li>Kami dapat menonaktifkan akun yang dipakai untuk membagikan materi secara tidak sah atau mengganggu layanan.</li>
        </ul>
      ),
    },
    {
      id: "harga",
      heading: "Harga dan pembayaran",
      body: (
        <>
          <ul>
            {!PAID_CHECKOUT_OPEN && (
              <li>
                Pembelian kelas berbayar belum dibuka. Ketentuan pembayaran di
                bawah berlaku setelah pembelian dibuka.
              </li>
            )}
            <li>Harga kelas tertera di halaman kelas dalam Rupiah dan dibayar sekali.</li>
            <li>Metode pembayaran tertentu dikenai biaya. Biaya itu dan total akhirnya ditampilkan sebelum kamu menekan tombol bayar.</li>
            <li>
              Pembayaran diproses oleh Midtrans melalui QRIS, virtual account
              bank, atau kartu kredit/debit. Data kartu dimasukkan dan diproses
              oleh penyedia pembayaran, tidak disimpan oleh kami.
            </li>
            <li>
              Batas waktu bayar: QRIS {PAYMENT_WINDOW_MINUTES.qris} menit, kartu{" "}
              {PAYMENT_WINDOW_MINUTES.card} menit, virtual account{" "}
              {PAYMENT_WINDOW_MINUTES.va / 60} jam. Pesanan yang lewat batas
              otomatis kedaluwarsa tanpa tagihan; kamu bisa memesan ulang dari
              riwayat transaksi.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "akses",
      heading: "Akses kelas",
      body: (
        <>
          <p>
            Begitu pembayaran dinyatakan berhasil oleh penyedia pembayaran, kelas
            terbuka otomatis di Kelas Saya, lengkap dengan jadwal dan tautan
            pertemuan live. Rekaman dan materi dapat kamu buka tanpa batas waktu
            selama layanan BelajarYuk!! Akademik beroperasi.
          </p>
          <p>
            Ruang live dan tautan pertemuan hanya untuk pemilik akun yang membeli
            kelas; jangan dibagikan. Jadwal dapat berubah, dan jadwal terbaru
            selalu tampil di Kelas Saya. Pertemuan yang terlewat dapat diikuti
            lewat rekamannya.
          </p>
          <p>
            Kami dapat memperbarui atau memperbaiki isi kelas. Jika sebuah kelas
            berhenti dijual, pembeli yang sudah membayar tetap dapat membukanya.
          </p>
        </>
      ),
    },
    {
      id: "refund",
      heading: "Pengembalian dana",
      body: (
        <>
          <p>Dana dikembalikan penuh jika:</p>
          <ul>
            <li>
              kamu memintanya paling lambat {LEGAL.refundDays} hari setelah
              pembayaran berhasil <strong>dan</strong> belum mengikuti sesi live
              maupun membuka rekaman berbayar di kelas itu (pertemuan pratinjau
              gratis tidak dihitung);
            </li>
            <li>kamu terbayar dua kali untuk kelas yang sama; atau</li>
            <li>kelas tidak dapat dibuka karena kesalahan di pihak kami dan tidak dapat kami perbaiki.</li>
          </ul>
          <p>
            Ajukan lewat email ke <ContactEmail /> dengan menyebut email akun dan
            nomor pesanan (ada di riwayat transaksi). Dana dikembalikan ke metode
            pembayaran asal atau rekening yang kamu tunjuk, dan akses ke kelas
            itu ditutup.
          </p>
        </>
      ),
    },
    {
      id: "materi",
      heading: "Penggunaan materi",
      body: (
        <ul>
          <li>Materi hanya untuk belajar pribadi pemilik akun.</li>
          <li>Dilarang merekam sesi live sendiri, mengunduh ulang rekaman, menjual, atau membagikan rekaman, materi, dan tautan meeting kepada orang lain tanpa izin tertulis dari kami.</li>
          <li>Hak cipta materi tetap milik kami atau pengajar yang membuatnya.</li>
        </ul>
      ),
    },
    {
      id: "batasan",
      heading: "Batasan tanggung jawab",
      body: (
        <p>
          Kami berusaha agar layanan selalu dapat diakses dan materinya akurat,
          tetapi tidak menjamin hasil belajar atau nilai tertentu. Gangguan dari
          jaringan internet, perangkat, atau penyedia pembayaran di luar kendali
          kami. Jika layanan terganggu lama karena kesalahan kami, hubungi kami
          untuk penyelesaian, termasuk pengembalian dana sesuai pasal 5.
        </p>
      ),
    },
    {
      id: "perubahan",
      heading: "Perubahan dan hukum yang berlaku",
      body: (
        <p>
          Syarat ini dapat kami ubah; tanggal berlakunya tertulis di bagian atas
          halaman, dan perubahan tidak berlaku surut untuk pembelian yang sudah
          terjadi. Syarat ini tunduk pada hukum Republik Indonesia. Sengketa
          diselesaikan secara musyawarah terlebih dahulu.
        </p>
      ),
    },
    {
      id: "kontak",
      heading: "Kontak",
      body: (
        <p>
          Pertanyaan, keluhan, dan permintaan pengembalian dana: <ContactEmail />.
        </p>
      ),
    },
  ];

  return (
    <LegalDocument
      current="terms"
      title="Syarat & Ketentuan"
      keyword="Ketentuan"
      intro={
        <p>
          Ringkasnya: harga tertulis di depan, biaya metode bayar ditunjukkan
          sebelum membayar, kelas terbuka otomatis setelah lunas, dan kamu bisa
          minta uang kembali dalam {LEGAL.refundDays} hari selama belum mengikuti
          sesi live atau membuka rekaman berbayar. Rinciannya di bawah.
        </p>
      }
      sections={sections}
    />
  );
}
