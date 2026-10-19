import type { StudentReport } from '../lib/reportGenerator';

/** 학생 한 명의 학습 리포트 카드. */
export default function StudentReportView({ report }: { report: StudentReport }) {
  return (
    <div className="rounded-xl bg-white/70 p-3" role="group" aria-label={`${report.studentName} 학습 리포트`}>
      <p className="font-bold">{report.studentName}</p>
      {report.totalAnswers === 0 ? (
        <p className="text-sm">아직 답한 문제가 없어요</p>
      ) : (
        <>
          <p className="text-sm">
            정답 {report.correctAnswers}/{report.totalAnswers} · 정답률 {Math.round(report.accuracy * 100)}% · 참여 {report.roundsPlayed}라운드
          </p>
          {report.weakStandards.length > 0 && (
            <p className="text-sm mt-1">
              약점: {report.weakStandards.map((standard) => `${standard.code} (${Math.round(standard.rate * 100)}%)`).join(', ')}
            </p>
          )}
          {report.strengths.length > 0 && (
            <p className="text-sm">
              강점: {report.strengths.map((standard) => standard.code).join(', ')}
            </p>
          )}
        </>
      )}
    </div>
  );
}
