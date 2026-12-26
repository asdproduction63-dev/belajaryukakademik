export const OPTION_LABELS = ["A", "B", "C", "D"] as const;

/** PRD: a published quiz has 5 to 10 multiple-choice questions. */
export const MIN_QUESTIONS = 5;
export const MAX_QUESTIONS = 10;

/** The free sample shows only this many questions, so it stays a taste of the course. */
export const SAMPLE_QUESTIONS = 3;

/** A quiz as the browser gets it before answering: never says which option is right. */
export type PublicQuiz = {
  id: string;
  title: string;
  passScore: number;
  questions: {
    id: string;
    prompt: string;
    options: { id: string; label: string; text: string }[];
  }[];
};

/** Chosen option id per question id. */
export type QuizAnswers = Record<string, string>;

/** The graded attempt; the key and explanations arrive only here. */
export type QuizResult = {
  score: number;
  passed: boolean;
  passScore: number;
  correctCount: number;
  totalCount: number;
  review: {
    questionId: string;
    chosenOptionId: string;
    correctOptionId: string;
    explanation: string | null;
  }[];
};

/** One published quiz of an owned course with how this student did on it. */
export type QuizSummary = {
  lessonId: string;
  orderIndex: number;
  title: string;
  passScore: number;
  questionCount: number;
  attemptCount: number;
  /** Null before the first attempt. */
  bestScore: number | null;
  /** Passing once is enough, whatever later attempts score. */
  passed: boolean;
};

export type QuizAttempt = {
  attemptNumber: number;
  score: number;
  passed: boolean;
};

/** The certificate of one enrollment, or what is still missing for it. */
export type CertificateStatus = {
  code: string | null;
  issuedAt: number | null;
  quizCount: number;
  passedQuizCount: number;
};
