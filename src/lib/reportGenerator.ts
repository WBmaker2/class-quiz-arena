import type { RoundRecord } from './analytics';

export interface StudentStandardStat {
  code: string;
  asked: number;
  correct: number;
  rate: number;
}

export interface StudentReport {
  studentId: string;
  studentName: string;
  totalAnswers: number;
  correctAnswers: number;
  /** 0~1 */
  accuracy: number;
  weakStandards: StudentStandardStat[];
  strengths: StudentStandardStat[];
  roundsPlayed: number;
}

export interface StudentLike {
  uid: string;
  nickname: string;
}

/**
 * 라운드 기록에서 학생 한 명의 학습 리포트를 만든다.
 * 답을 제출하지 않은 라운드는 분모에서 제외한다.
 */
export function generateStudentReport(studentId: string, studentName: string, rounds: RoundRecord[]): StudentReport {
  let totalAnswers = 0;
  let correctAnswers = 0;
  let roundsPlayed = 0;
  const standards = new Map<string, { asked: number; correct: number }>();

  for (const round of rounds) {
    const myAnswers = round.answers.filter((answer) => answer.uid === studentId);
    if (myAnswers.length === 0) continue;
    roundsPlayed += 1;
    totalAnswers += myAnswers.length;
    const correct = myAnswers.filter((answer) => answer.correct).length;
    correctAnswers += correct;

    if (round.standardCode) {
      const current = standards.get(round.standardCode) ?? { asked: 0, correct: 0 };
      current.asked += myAnswers.length;
      current.correct += correct;
      standards.set(round.standardCode, current);
    }
  }

  const standardStats: StudentStandardStat[] = [...standards.entries()].map(([code, value]) => ({
    code,
    asked: value.asked,
    correct: value.correct,
    rate: value.asked === 0 ? 0 : value.correct / value.asked,
  }));

  const weakStandards = [...standardStats]
    .sort((a, b) => a.rate - b.rate || b.asked - a.asked)
    .slice(0, 3);
  const strengths = [...standardStats]
    .filter((stat) => stat.rate >= 0.8)
    .sort((a, b) => b.rate - a.rate || b.asked - a.asked)
    .slice(0, 3);

  return {
    studentId,
    studentName,
    totalAnswers,
    correctAnswers,
    accuracy: totalAnswers === 0 ? 0 : correctAnswers / totalAnswers,
    weakStandards,
    strengths,
    roundsPlayed,
  };
}

export function generateStudentReports(students: StudentLike[], rounds: RoundRecord[]): StudentReport[] {
  return students.map((student) => generateStudentReport(student.uid, student.nickname, rounds));
}

export interface ExamProblemLike {
  id: string;
  text: string;
}

/** 문제 은행에서 평가 문항을 중복 없이 고른다. 앞에서부터 고정 순서로 뽑는다. */
export function pickExamProblems<T extends ExamProblemLike>(problems: T[], count: number): T[] {
  if (count <= 0) return [];
  const seen = new Set<string>();
  const picked: T[] = [];
  for (const problem of problems) {
    if (seen.has(problem.id)) continue;
    seen.add(problem.id);
    picked.push(problem);
    if (picked.length >= count) break;
  }
  return picked;
}
