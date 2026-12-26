import type { PublicQuiz, QuizAnswers, QuizResult } from "./types";

/** A question with its key, server side only. */
export type KeyedQuestion = {
  id: string;
  prompt: string;
  explanation: string | null;
  options: { id: string; label: string; text: string; isCorrect: boolean }[];
};

export type KeyedQuiz = {
  id: string;
  title: string;
  passScore: number;
  questions: KeyedQuestion[];
};

/** Strips the key and the explanations, field by field, for the browser. */
export function toPublicQuiz(quiz: KeyedQuiz): PublicQuiz {
  return {
    id: quiz.id,
    title: quiz.title,
    passScore: quiz.passScore,
    questions: quiz.questions.map((question) => ({
      id: question.id,
      prompt: question.prompt,
      options: question.options.map(({ id, label, text }) => ({ id, label, text })),
    })),
  };
}

/**
 * Score 0 to 100. Null when the answers do not fit the quiz as it is now, one
 * option for every question: the admin changed it while the page was open.
 */
export function gradeQuiz(quiz: KeyedQuiz, answers: QuizAnswers): QuizResult | null {
  const total = quiz.questions.length;
  if (total === 0 || Object.keys(answers).length !== total) return null;
  const review: QuizResult["review"] = [];
  let correctCount = 0;
  for (const question of quiz.questions) {
    const chosen = question.options.find((option) => option.id === answers[question.id]);
    const correct = question.options.find((option) => option.isCorrect);
    if (!chosen || !correct) return null;
    if (chosen.id === correct.id) correctCount += 1;
    review.push({
      questionId: question.id,
      chosenOptionId: chosen.id,
      correctOptionId: correct.id,
      explanation: question.explanation,
    });
  }
  const score = Math.round((correctCount / total) * 100);
  return { score, passed: score >= quiz.passScore, passScore: quiz.passScore, correctCount, totalCount: total, review };
}
