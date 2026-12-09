/**
 * The other BelajarYuk!! programs promoted on /program-lain. Values in square
 * brackets are placeholders only the owner can fill (address, schedule, fee,
 * contact, sign-up link): the page highlights them, shows a "draf" notice, and
 * keeps the sign-up button off until the link is real. Edit here, nowhere else.
 */
export type ProgramMode = {
  /** Where it happens: an address for offline, the app for online. */
  place: string;
  schedule: string;
};

export type OtherProgram = {
  id: string;
  name: string;
  /** One sentence: who it is for and what they get. */
  summary: string;
  /** What is learned, in the order a student meets it. */
  learn: string[];
  offline: ProgramMode;
  online: ProgramMode;
  fee: string;
  /** https:// form or page where people sign up. */
  signupUrl: string;
  /** WhatsApp number in international form without "+", e.g. 6281234567890. */
  whatsapp: string;
};

export const OTHER_PROGRAMS: OtherProgram[] = [
  {
    id: "agama",
    name: "BelajarYuk!! Agama",
    summary:
      "Kelas agama untuk anak dan remaja, belajar bersama pengajar secara langsung, di tempat atau dari rumah.",
    learn: ["[MATERI 1, misalnya akidah]", "[MATERI 2, misalnya fikih ibadah]", "[MATERI 3, misalnya akhlak]"],
    offline: { place: "[ALAMAT TEMPAT BELAJAR]", schedule: "[HARI DAN JAM KELAS OFFLINE]" },
    online: { place: "[APLIKASI, misalnya Zoom atau Google Meet]", schedule: "[HARI DAN JAM KELAS ONLINE]" },
    fee: "[BIAYA PER BULAN]",
    signupUrl: "[LINK PENDAFTARAN]",
    whatsapp: "[NOMOR WHATSAPP]",
  },
  {
    id: "tahsin-tahfidz",
    name: "BelajarYuk!! Tahsin & Tahfidz",
    summary:
      "Memperbaiki bacaan Al-Qur'an (tahsin) lalu menghafalnya (tahfidz), dibimbing dan disimak langsung oleh pengajar.",
    learn: [
      "Tahsin: makhraj huruf dan sifatnya, hukum tajwid, dibaca dan dikoreksi satu per satu",
      "Tahfidz: setoran hafalan baru kepada pengajar",
      "Murajaah: mengulang hafalan lama supaya tetap kuat",
    ],
    offline: { place: "[ALAMAT TEMPAT BELAJAR]", schedule: "[HARI DAN JAM KELAS OFFLINE]" },
    online: { place: "[APLIKASI, misalnya Zoom atau Google Meet]", schedule: "[HARI DAN JAM KELAS ONLINE]" },
    fee: "[BIAYA PER BULAN]",
    signupUrl: "[LINK PENDAFTARAN]",
    whatsapp: "[NOMOR WHATSAPP]",
  },
];

export function isFilled(value: string): boolean {
  return !(value.includes("[") && value.includes("]"));
}

/** A sign-up link that may be shown: filled in and https. */
export function usableSignupUrl(value: string): string | null {
  return isFilled(value) && /^https:\/\/\S+$/.test(value) ? value : null;
}

/** wa.me link once the number is real (digits only, 10 to 15 of them). */
export function whatsappUrl(value: string, programName: string): string | null {
  if (!/^\d{10,15}$/.test(value)) return null;
  const text = encodeURIComponent(`Halo, saya mau tanya tentang ${programName}.`);
  return `https://wa.me/${value}?text=${text}`;
}

/** True while anything on the page is still a placeholder. */
export const PROGRAMS_ARE_DRAFT = OTHER_PROGRAMS.some((program) =>
  [
    ...program.learn,
    program.offline.place,
    program.offline.schedule,
    program.online.place,
    program.online.schedule,
    program.fee,
    program.signupUrl,
    program.whatsapp,
  ].some((value) => !isFilled(value)),
);
