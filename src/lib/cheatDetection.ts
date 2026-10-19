export type SuspiciousKind = 'impossible_speed' | 'perfect_accuracy' | 'unusual_pattern';

export interface SuspiciousActivity {
  type: SuspiciousKind;
  details: string;
}

export interface AnswerPattern {
  /** 각 문제에 답한 시간(ms) */
  answerTimesMs: number[];
  correctCount: number;
  totalCount: number;
}

/**
 * 응답 패턴에서 봇/치트 의심 신호를 찾는다.
 * 오탐을 줄이기 위해 아주 명백한 경우만 잡는다.
 */
export function detectSuspiciousActivity(pattern: AnswerPattern): SuspiciousActivity | null {
  const { answerTimesMs, correctCount, totalCount } = pattern;

  if (answerTimesMs.length >= 5 && answerTimesMs.every((time) => time >= 0 && time < 300)) {
    return {
      type: 'impossible_speed',
      details: `${answerTimesMs.length}문제를 모두 0.3초 안에 답했어요.`,
    };
  }

  if (totalCount >= 10 && correctCount === totalCount) {
    return {
      type: 'perfect_accuracy',
      details: `${totalCount}문제를 모두 맞혔어요.`,
    };
  }

  if (answerTimesMs.length >= 5) {
    const identical = answerTimesMs.every((time) => time === answerTimesMs[0]);
    if (identical) {
      return {
        type: 'unusual_pattern',
        details: '모든 문제를 같은 시간 간격으로 답했어요.',
      };
    }
  }

  return null;
}
