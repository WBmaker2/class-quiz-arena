interface CoverageChartProps {
  grade: number;
  subject: string;
  total: number;
  covered: number;
}

/** 교육과정 성취기준 출제 커버리지를 막대로 보여준다. */
export default function CoverageChart({ grade, subject, total, covered }: CoverageChartProps) {
  const percent = total === 0 ? 0 : Math.round((covered / total) * 100);

  return (
    <div className="mt-3">
      <p className="font-bold">{grade}학년 {subject} 교육과정 달성도</p>
      {total === 0 ? (
        <p className="text-sm">이 학년·과목에는 등록된 기준이 없어요</p>
      ) : (
        <>
          <div
            className="w-full rounded-full h-4 mt-2"
            style={{ background: '#E8ECF3' }}
            role="progressbar"
            aria-label={`${grade}학년 ${subject} 성취기준 출제율`}
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-4 rounded-full transition-all"
              style={{ width: `${percent}%`, background: percent >= 80 ? '#2F7D4F' : percent >= 40 ? '#C99700' : '#B23A2E' }}
            />
          </div>
          <p className="text-sm mt-1">
            {total}개 중 {covered}개 출제
          </p>
          <p className="text-sm">출제율 {percent}%</p>
        </>
      )}
    </div>
  );
}
