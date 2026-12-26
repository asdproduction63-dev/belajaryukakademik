export const routes = {
  catalog: "/",
  course: (slug: string) => `/kelas/${slug}`,
  preview: (slug: string) => `/kelas/${slug}/pratinjau`,
  previewLesson: (slug: string, order: number) =>
    `/kelas/${slug}/pratinjau/${order}`,
  checkout: (slug: string) => `/checkout/${slug}`,
  checkoutPayment: (slug: string) => `/checkout/${slug}/bayar`,
  payment: (orderId: string) => `/pembayaran/${orderId}`,
  paymentStatus: (orderId: string) => `/pembayaran/${orderId}/status`,
  /** Pay again for an expired or failed order: same course, method can change. */
  paymentRetry: (orderId: string) => `/pembayaran/${orderId}/ulang`,
  myCourses: "/kelas-saya",
  /** "Kelas Saya" right after paying: the new course is shown first. */
  myCoursesAfterPurchase: (slug: string) => `/kelas-saya?baru=${slug}`,
  /** Classroom of an owned course (lessons, progress). */
  learn: (slug: string) => `/belajar/${slug}`,
  /** One lesson inside the classroom, by its order in the course. */
  learnLesson: (slug: string, order: number) => `/belajar/${slug}/${order}`,
  /** The live room of a lesson (video call inside the site). */
  liveRoom: (slug: string, order: number) => `/belajar/${slug}/${order}/live`,
  /** The quiz of a lesson, for owners of the course. */
  learnQuiz: (slug: string, order: number) => `/belajar/${slug}/${order}/kuis`,
  /** A certificate by its random code; anyone with the link may open it. */
  certificate: (code: string) => `/sertifikat/${code}`,
  /** Account: profile, and below it the purchase history. */
  account: "/akun",
  accountHistory: "/akun/riwayat",
  /** Teacher panel: the live sessions a teacher runs, and their password. */
  teacherPanel: "/guru",
  /** Admin panel: overview, courses and lessons, accounts, transactions. */
  admin: "/admin",
  adminCourses: "/admin/kelas",
  adminCourseNew: "/admin/kelas/baru",
  adminCourseEdit: (id: string) => `/admin/kelas/${id}/ubah`,
  adminCourseLessons: (id: string) => `/admin/kelas/${id}/materi`,
  adminLessonQuiz: (courseId: string, lessonId: string) =>
    `/admin/kelas/${courseId}/materi/${lessonId}/kuis`,
  adminUsers: "/admin/pengguna",
  adminUserNew: "/admin/pengguna/baru",
  adminTeachers: "/admin/pengajar",
  adminTeacherNew: "/admin/pengajar/baru",
  adminTeacherEdit: (id: string) => `/admin/pengajar/${id}/ubah`,
  adminTransactions: "/admin/transaksi",
  adminTransaction: (orderId: string) => `/admin/transaksi/${orderId}`,
  adminSignIn: "/admin/masuk",
  adminSignInThen: (path: string) =>
    `/admin/masuk?redirect=${encodeURIComponent(path)}`,
  /** Public profiles of the teachers. */
  teachers: "/pengajar",
  /** Promotion of the other BelajarYuk!! programs (agama, tahsin & tahfidz). */
  otherPrograms: "/program-lain",
  /** The free courses and free previews on the home page. */
  freeSection: "/#gratis",
  /** The deck of courses on the home page. */
  catalogSection: "/#katalog",
  /** Legal pages, linked from the footer, sign-up and payment. */
  terms: "/syarat-ketentuan",
  privacy: "/kebijakan-privasi",
  signIn: "/masuk",
  signUp: "/daftar",
  /** Auth pages that return the user to `path` afterwards (PRD user flow step 4). */
  signInThen: (path: string) => `/masuk?redirect=${encodeURIComponent(path)}`,
  signUpThen: (path: string) => `/daftar?redirect=${encodeURIComponent(path)}`,
} as const;
