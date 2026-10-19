import { describe, expect, it } from 'vitest';
import { generateStudentReport, generateStudentReports, pickExamProblems } from './reportGenerator';
import type { RoundRecord } from './analytics';

const rounds: RoundRecord[] = [
  {
    roomId: 'r1',
    arenaId: 'a1',
    problemId: 'p1',
    problemTitle: '덧셈',
    problemIndex: 0,
    standardCode: '2수01-01',
    answers: [
      { uid: 's1', correct: true },
      { uid: 's2', correct: false },
    ],
  },
  {
    roomId: 'r2',
    arenaId: 'a1',
    problemId: 'p2',
    problemTitle: '뺄셈',
    problemIndex: 1,
    standardCode: '2수01-01',
    answers: [
      { uid: 's1', correct: true },
      { uid: 's2', correct: true },
    ],
  },
  {
    roomId: 'r3',
    arenaId: 'a1',
    problemId: 'p3',
    problemTitle: '분수',
    problemIndex: 2,
    standardCode: '2수01-02',
    answers: [{ uid: 's1', correct: false }],
  },
];

describe('generateStudentReport', () => {
  it('computes accuracy and rounds', () => {
    const report = generateStudentReport('s1', '일호', rounds);
    expect(report.totalAnswers).toBe(3);
    expect(report.correctAnswers).toBe(2);
    expect(report.accuracy).toBeCloseTo(2 / 3, 5);
    expect(report.roundsPlayed).toBe(3);
  });

  it('lists weakest standards first', () => {
    const report = generateStudentReport('s1', '일호', rounds);
    expect(report.weakStandards[0].code).toBe('2수01-02');
    expect(report.weakStandards[0].rate).toBe(0);
  });

  it('returns empty report for a student with no answers', () => {
    const report = generateStudentReport('ghost', '유령', rounds);
    expect(report.totalAnswers).toBe(0);
    expect(report.accuracy).toBe(0);
    expect(report.weakStandards).toHaveLength(0);
  });

  it('generates reports for each student', () => {
    const reports = generateStudentReports(
      [
        { uid: 's1', nickname: '일호' },
        { uid: 's2', nickname: '이호' },
      ],
      rounds,
    );
    expect(reports.map((report) => report.studentName)).toEqual(['일호', '이호']);
    expect(reports[1].accuracy).toBeCloseTo(0.5, 5);
  });
});

describe('pickExamProblems', () => {
  it('returns unique problems up to the requested count', () => {
    const picked = pickExamProblems(
      [
        { id: 'p1', text: '하나' },
        { id: 'p1', text: '중복' },
        { id: 'p2', text: '둘' },
        { id: 'p3', text: '셋' },
      ],
      2,
    );
    expect(picked.map((problem) => problem.id)).toEqual(['p1', 'p2']);
  });

  it('returns empty for zero or negative count', () => {
    expect(pickExamProblems([{ id: 'p1', text: '하나' }], 0)).toEqual([]);
  });
});
