import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { LEVELS } from "@/lib/courses/types";

/** Course catalog. Prices are whole Rupiah; ids are UUIDs. */
export const courses = pgTable(
  "courses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    level: text("level", { enum: LEVELS }).notNull(),
    subject: text("subject").notNull(),
    description: text("description").notNull().default(""),
    syllabus: text("syllabus").notNull().default(""),
    price: integer("price").notNull(),
    thumbnailUrl: text("thumbnail_url"),
    isPublished: boolean("is_published").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    /** Last edit from the admin panel (info, price, lessons, or visibility). */
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("courses_catalog_idx").on(
      table.isPublished,
      table.level,
      table.subject,
    ),
    check("courses_level_check", sql`${table.level} in ('SD', 'SMP', 'SMA')`),
    check("courses_price_check", sql`${table.price} >= 0`),
  ],
);

export type CourseRow = typeof courses.$inferSelect;
export type NewCourseRow = typeof courses.$inferInsert;

/** Meetings inside a course, ordered by order_index (1-based, unique per course). */
export const lessons = pgTable(
  "lessons",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    orderIndex: integer("order_index").notNull(),
    videoUrl: text("video_url"),
    content: text("content"),
    isPreview: boolean("is_preview").notNull().default(false),
    /** Zoom or Google Meet link, or LIVE_ROOM (lib/meetings.ts) for our own room; owners only, never in public queries. */
    meetingUrl: text("meeting_url"),
    /** When the live session starts; video_url then holds its recording. */
    startsAt: timestamp("starts_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("lessons_course_order_unique").on(
      table.courseId,
      table.orderIndex,
    ),
    check("lessons_order_check", sql`${table.orderIndex} >= 1`),
  ],
);

export const coursesRelations = relations(courses, ({ many }) => ({
  lessons: many(lessons),
  orders: many(orders),
  enrollments: many(enrollments),
}));

export const lessonsRelations = relations(lessons, ({ one, many }) => ({
  course: one(courses, {
    fields: [lessons.courseId],
    references: [courses.id],
  }),
  progress: many(lessonProgress),
}));

export type LessonRow = typeof lessons.$inferSelect;
export type NewLessonRow = typeof lessons.$inferInsert;

/*
 * Accounts and sign-in, in the shape Better Auth expects (its user, session,
 * account and verification models, named in the plural like the PRD).
 * Ids are Better Auth's own random strings. The password hash lives in
 * accounts.password (provider "credential"), never in users.
 */

export const USER_ROLES = ["student", "guru", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    /** Stored lowercased; unique across accounts. */
    email: text("email").notNull().unique(),
    emailVerified: boolean("email_verified").notNull().default(false),
    image: text("image"),
    /** Set by an admin or a script, never from the sign-up form. */
    role: text("role", { enum: USER_ROLES }).notNull().default("student"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    check("users_role_check", sql`${table.role} in ('student', 'guru', 'admin')`),
  ],
);

/** A signed-in browser. The cookie carries the token; expired rows are ignored. */
export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    token: text("token").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("sessions_user_idx").on(table.userId)],
);

/** How a user signs in: email and password ("credential"), or a later provider. */
export const accounts = pgTable(
  "accounts",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", {
      withTimezone: true,
    }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", {
      withTimezone: true,
    }),
    scope: text("scope"),
    /** Password hash for the credential provider. */
    password: text("password"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("accounts_user_idx").on(table.userId),
    uniqueIndex("accounts_provider_account_unique").on(
      table.providerId,
      table.accountId,
    ),
  ],
);

/** One-time values such as email verification and password reset tokens. */
export const verifications = pgTable(
  "verifications",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("verifications_identifier_idx").on(table.identifier)],
);

export type UserRow = typeof users.$inferSelect;
export type NewUserRow = typeof users.$inferInsert;
export type SessionRow = typeof sessions.$inferSelect;

export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  accounts: many(accounts),
  orders: many(orders),
  enrollments: many(enrollments),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, { fields: [accounts.userId], references: [users.id] }),
}));

/* Purchases. */

export const ORDER_STATUSES = ["pending", "paid", "expired", "failed"] as const;
export type OrderStatusValue = (typeof ORDER_STATUSES)[number];

export const PAYMENT_GROUPS = ["qris", "va", "card"] as const;

/**
 * One purchase attempt of one course. Amounts are snapshots taken at checkout,
 * so later price or fee changes never alter what the buyer was shown.
 * A retry after expiry is a new order.
 */
export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "restrict" }),
    /** Course price at checkout. */
    amount: integer("amount").notNull(),
    /** Payment method fee, paid by the buyer. */
    fee: integer("fee").notNull().default(0),
    /** amount + fee: what the provider is asked to collect. */
    total: integer("total").notNull(),
    status: text("status", { enum: ORDER_STATUSES })
      .notNull()
      .default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    /** Same deadline as the provider's payment window. */
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    paidAt: timestamp("paid_at", { withTimezone: true }),
  },
  (table) => [
    index("orders_user_created_idx").on(table.userId, table.createdAt),
    index("orders_user_course_idx").on(table.userId, table.courseId),
    index("orders_status_created_idx").on(table.status, table.createdAt),
    // Admin transactions list, every status, newest first.
    index("orders_created_idx").on(table.createdAt),
    check(
      "orders_status_check",
      sql`${table.status} in ('pending', 'paid', 'expired', 'failed')`,
    ),
    check(
      "orders_amount_check",
      sql`${table.amount} >= 0 and ${table.fee} >= 0 and ${table.total} = ${table.amount} + ${table.fee}`,
    ),
    check(
      "orders_paid_at_check",
      sql`(${table.status} = 'paid') = (${table.paidAt} is not null)`,
    ),
  ],
);

export type OrderRow = typeof orders.$inferSelect;
export type NewOrderRow = typeof orders.$inferInsert;

/**
 * A transaction at the payment provider for an order. provider_ref is the
 * provider's own id, used to match incoming webhooks.
 */
export const payments = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    provider: text("provider").notNull(),
    providerRef: text("provider_ref"),
    /** Method family: qris, va or card. */
    method: text("method", { enum: PAYMENT_GROUPS }).notNull(),
    /** Exact channel chosen at checkout, e.g. va_bca (see PAYMENT_METHODS). */
    channel: text("channel").notNull(),
    amount: integer("amount").notNull(),
    status: text("status", { enum: ORDER_STATUSES })
      .notNull()
      .default("pending"),
    /** JSON of PaymentInstructions: QR string, VA number or card redirect. */
    instructions: jsonb("instructions"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    paidAt: timestamp("paid_at", { withTimezone: true }),
  },
  (table) => [
    index("payments_order_idx").on(table.orderId),
    uniqueIndex("payments_provider_ref_unique").on(
      table.provider,
      table.providerRef,
    ),
    check(
      "payments_status_check",
      sql`${table.status} in ('pending', 'paid', 'expired', 'failed')`,
    ),
    check(
      "payments_method_check",
      sql`${table.method} in ('qris', 'va', 'card')`,
    ),
    check("payments_amount_check", sql`${table.amount} >= 0`),
  ],
);

export type PaymentRow = typeof payments.$inferSelect;
export type NewPaymentRow = typeof payments.$inferInsert;

/**
 * Access to a course. One per user and course, so a duplicate webhook or a
 * second purchase never opens the course twice. order_id is null for access
 * granted by an admin.
 */
export const enrollments = pgTable(
  "enrollments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "restrict" }),
    orderId: uuid("order_id").references(() => orders.id, {
      onDelete: "set null",
    }),
    enrolledAt: timestamp("enrolled_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("enrollments_user_course_unique").on(
      table.userId,
      table.courseId,
    ),
    uniqueIndex("enrollments_order_unique").on(table.orderId),
  ],
);

export type EnrollmentRow = typeof enrollments.$inferSelect;
export type NewEnrollmentRow = typeof enrollments.$inferInsert;

/**
 * A lesson the student marked as done. Hangs off the enrollment, so progress
 * exists only with access and goes with it. One row per enrollment and lesson:
 * marking twice is a no-op, undoing deletes the row. That the lesson belongs
 * to the enrollment's course is checked where progress is written.
 */
export const lessonProgress = pgTable(
  "lesson_progress",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    enrollmentId: uuid("enrollment_id")
      .notNull()
      .references(() => enrollments.id, { onDelete: "cascade" }),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    completedAt: timestamp("completed_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("lesson_progress_enrollment_lesson_unique").on(
      table.enrollmentId,
      table.lessonId,
    ),
    // Deleting a lesson cascades here; without this it scans the table.
    index("lesson_progress_lesson_idx").on(table.lessonId),
  ],
);

export type LessonProgressRow = typeof lessonProgress.$inferSelect;
export type NewLessonProgressRow = typeof lessonProgress.$inferInsert;

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, { fields: [orders.userId], references: [users.id] }),
  course: one(courses, {
    fields: [orders.courseId],
    references: [courses.id],
  }),
  payments: many(payments),
  enrollment: one(enrollments),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  order: one(orders, {
    fields: [payments.orderId],
    references: [orders.id],
  }),
}));

export const enrollmentsRelations = relations(enrollments, ({ one, many }) => ({
  user: one(users, { fields: [enrollments.userId], references: [users.id] }),
  course: one(courses, {
    fields: [enrollments.courseId],
    references: [courses.id],
  }),
  order: one(orders, {
    fields: [enrollments.orderId],
    references: [orders.id],
  }),
  progress: many(lessonProgress),
}));

export const lessonProgressRelations = relations(lessonProgress, ({ one }) => ({
  enrollment: one(enrollments, {
    fields: [lessonProgress.enrollmentId],
    references: [enrollments.id],
  }),
  lesson: one(lessons, {
    fields: [lessonProgress.lessonId],
    references: [lessons.id],
  }),
}));

/**
 * Teachers shown on the public "Pengajar" page, managed in the admin panel.
 * Not linked to accounts: a profile is what visitors read, not a login (who may
 * teach a course is course_teachers).
 * Subjects and levels hold values of SUBJECTS and LEVELS.
 */
export const teachers = pgTable(
  "teachers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    /** One line under the name, e.g. "Guru Matematika SMP". */
    headline: text("headline").notNull(),
    subjects: text("subjects").array().notNull().default(sql`'{}'::text[]`),
    levels: text("levels").array().notNull().default(sql`'{}'::text[]`),
    bio: text("bio").notNull().default(""),
    /** Schooling or certificates, as the teacher wants it written. */
    education: text("education"),
    photoUrl: text("photo_url"),
    /** Smaller first on the page; ties keep the oldest first. */
    sortOrder: integer("sort_order").notNull().default(0),
    isPublished: boolean("is_published").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("teachers_public_idx").on(table.isPublished, table.sortOrder)],
);

/**
 * Accounts that teach a course: they run its live sessions and nothing else.
 * Given per course by an admin, so a teacher never sees transactions or other
 * people's courses.
 */
export const courseTeachers = pgTable(
  "course_teachers",
  {
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.courseId, table.userId] }),
    index("course_teachers_user_idx").on(table.userId),
  ],
);

/**
 * What a teacher decided about people in a live room. participant_id is the
 * short id from lib/live/identity.ts, or "*" for everyone (mute all). Rows
 * older than the current session are ignored, so a new schedule starts clean.
 */
export const liveControls = pgTable(
  "live_controls",
  {
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    participantId: text("participant_id").notNull(),
    /** Display name at that moment, for the list of removed people. */
    name: text("name").notNull().default(""),
    mutedAt: timestamp("muted_at", { withTimezone: true }),
    removedAt: timestamp("removed_at", { withTimezone: true }),
  },
  (table) => [primaryKey({ columns: [table.lessonId, table.participantId] })],
);

/**
 * Wrong passwords since the last successful sign-in. At the limit locked_at is
 * set, and only an admin reset (lib/auth/set-password.ts) removes the row.
 */
export const loginLocks = pgTable("login_locks", {
  userId: text("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  attempts: integer("attempts").notNull(),
  lockedAt: timestamp("locked_at", { withTimezone: true }),
});

export type TeacherRow = typeof teachers.$inferSelect;
export type NewTeacherRow = typeof teachers.$inferInsert;

/** The quiz of one lesson. Students see it only while it is published. */
export const quizzes = pgTable(
  "quizzes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    passScore: integer("pass_score").notNull(),
    isPublished: boolean("is_published").notNull().default(false),
    /** Shown on the public course page; one per course, kept so where quizzes are saved. */
    isFreeSample: boolean("is_free_sample").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("quizzes_lesson_unique").on(table.lessonId),
    check("quizzes_pass_score_check", sql`${table.passScore} between 0 and 100`),
  ],
);

export const quizQuestions = pgTable(
  "quiz_questions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    quizId: uuid("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    prompt: text("prompt").notNull(),
    explanation: text("explanation"),
    orderIndex: integer("order_index").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("quiz_questions_quiz_idx").on(table.quizId, table.orderIndex)],
);

/** is_correct is the answer key: never send it to a browser before an attempt is stored. */
export const quizOptions = pgTable(
  "quiz_options",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    questionId: uuid("question_id")
      .notNull()
      .references(() => quizQuestions.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    text: text("text").notNull(),
    isCorrect: boolean("is_correct").notNull().default(false),
    orderIndex: integer("order_index").notNull(),
  },
  (table) => [
    uniqueIndex("quiz_options_question_label_unique").on(table.questionId, table.label),
    uniqueIndex("quiz_options_one_correct_unique")
      .on(table.questionId)
      .where(sql`${table.isCorrect}`),
  ],
);

/**
 * One graded submission. A classroom attempt has an enrollment; an attempt at
 * the free sample has none, and belongs to a user or to a visitor's guest token.
 */
export const quizAttempts = pgTable(
  "quiz_attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    quizId: uuid("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    enrollmentId: uuid("enrollment_id").references(() => enrollments.id, { onDelete: "cascade" }),
    userId: text("user_id").references(() => users.id, { onDelete: "cascade" }),
    guestToken: text("guest_token"),
    /** Chosen option id per question id. */
    answers: jsonb("answers").$type<Record<string, string>>().notNull(),
    score: integer("score").notNull(),
    passed: boolean("passed").notNull(),
    attemptNumber: integer("attempt_number").notNull(),
    submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("quiz_attempts_enrollment_number_unique").on(
      table.enrollmentId,
      table.quizId,
      table.attemptNumber,
    ),
    index("quiz_attempts_quiz_guest_idx").on(table.quizId, table.guestToken),
    index("quiz_attempts_user_idx").on(table.userId),
    check("quiz_attempts_score_check", sql`${table.score} between 0 and 100`),
    check(
      "quiz_attempts_owner_check",
      sql`${table.userId} is not null or (${table.guestToken} is not null and ${table.enrollmentId} is null)`,
    ),
  ],
);

/**
 * Issued once per enrollment and never withdrawn. Name and course title are
 * copies from that moment, so a later rename does not change a certificate.
 */
export const certificates = pgTable(
  "certificates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    enrollmentId: uuid("enrollment_id")
      .notNull()
      .references(() => enrollments.id, { onDelete: "restrict" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "restrict" }),
    /** Random and unguessable: the link is the only key to the page. */
    certificateCode: text("certificate_code").notNull(),
    recipientName: text("recipient_name").notNull(),
    courseTitle: text("course_title").notNull(),
    issuedAt: timestamp("issued_at", { withTimezone: true }).notNull(),
  },
  (table) => [
    uniqueIndex("certificates_enrollment_unique").on(table.enrollmentId),
    uniqueIndex("certificates_code_unique").on(table.certificateCode),
  ],
);
