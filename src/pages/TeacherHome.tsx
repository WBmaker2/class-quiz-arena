import { useState } from 'react';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import InviteQR from '../components/InviteQR';
import { avgCorrectVsWrong, hardProblems, problemStats, weakStandards, type RoundRecord } from '../lib/analytics';
import { GRADES, coverageOf, findStandard, getStandards, subjectsOfGrade } from '../data/curriculum2022';
import { containsBanned } from '../lib/nickname';
import Toggle from '../components/Toggle';
import Modal from '../components/Modal';
import UpdateLog from '../components/UpdateLog';
import TeacherClassroom from './TeacherClassroom';
import TeacherNav, { type TeacherTab } from './TeacherNav';
import AccountChip from '../components/AccountChip';
import ArenaCard from '../components/ArenaCard';
import CoverageChart from '../components/CoverageChart';
import StudentReportView from '../components/StudentReport';
import { generateStudentReports } from '../lib/reportGenerator';
import type { CardStyle } from '../lib/arena';
import { gradeLabel } from '../lib/arena';
import type { NameReport } from '../hooks/useReports';
import type { RosterStudent } from '../lib/roster';

export interface LiveRoom {
  id: string;
  arenaTitle: string;
  players: string[];
}

export interface ArenaRow {
  id: string;
  title: string;
  desc?: string;
  subject?: string;
  grade?: number;
  gradeBand?: string;
  locked: boolean;
  /** true면 학생에게 상대 공개. 없으면 비공개로 간주. */
  showPlayers?: boolean;
  /** true면 대결 화면 읽어주기 버튼. 없으면 off. */
  ttsEnabled?: boolean;
  standards?: string[];
  cardTheme?: { bg: string; emoji: string };
  cardStyle?: CardStyle;
  illustId?: string;
}

export interface BankArena {
  id: string;
  title: string;
  subject: string;
  grade?: number;
  gradeBand?: string;
  cardTheme?: { bg: string; emoji: string };
  cardStyle?: CardStyle;
  illustId?: string;
}

export default function TeacherHome({
  live,
  abandoned,
  finished,
  arenas,
  bank,
  classroomCode,
  students,
  onDeleteStudent,
  onExportCsv,
  rounds,
  onForceClose,
  onEditArena,
  onDeleteArena,
  onToggleLock,
  onToggleShowPlayers,
  onToggleTts,
  onCopyArena,
  onSeedDefaults,
  onNewArena,
  onSignOut,
  classroomName,
  onRenameClassroom,
  onRenameClassroomById,
  onDeleteClassroom,
  onSelectClassroom,
  classrooms,
  currentClassroomId,
  onNewClassroom,
  reports,
  onResolveReport,
  showAdmin,
  teachers,
  onAddTeacher,
  onRemoveTeacher,
  accountName,
  accountEmail,
  photoURL,
  roomsError = false,
  onRetryRooms,
  analysisError = false,
  onRetryAnalysis,
}: {
  live: LiveRoom[];
  abandoned: LiveRoom[];
  finished: LiveRoom[];
  arenas: ArenaRow[];
  bank?: BankArena[];
  classroomCode: string;
  students: RosterStudent[];
  onDeleteStudent: (uid: string) => void;
  onExportCsv: () => void;
  rounds: RoundRecord[];
  onForceClose: (id: string) => void;
  onEditArena: (id: string) => void;
  onDeleteArena: (id: string) => void;
  onToggleLock: (id: string, locked: boolean) => void;
  onToggleShowPlayers: (id: string, showPlayers: boolean) => void;
  onToggleTts: (id: string, ttsEnabled: boolean) => void;
  onCopyArena?: (id: string) => void;
  onSeedDefaults?: () => void;
  onNewArena: () => void;
  onSignOut: () => void;
  classroomName?: string;
  onRenameClassroom?: (name: string) => Promise<string | null>;
  onRenameClassroomById?: (id: string, name: string) => Promise<string | null>;
  onDeleteClassroom?: (id: string) => Promise<string | null>;
  onSelectClassroom?: (id: string) => void;
  classrooms?: { id: string; name: string; inviteCode: string }[];
  currentClassroomId?: string | null;
  onNewClassroom?: () => void;
  reports?: NameReport[];
  onResolveReport?: (id: string) => void;
  showAdmin?: boolean;
  teachers?: string[];
  onAddTeacher?: (email: string) => void;
  onRemoveTeacher?: (email: string) => void;
  accountName?: string;
  accountEmail?: string | null;
  photoURL?: string | null;
  roomsError?: boolean;
  onRetryRooms?: () => void;
  analysisError?: boolean;
  onRetryAnalysis?: () => void;
}) {
  const [tab, setTab] = useState<TeacherTab>('live');
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [teacherEmail, setTeacherEmail] = useState('');
  const [coverageGrade, setCoverageGrade] = useState(3);
  const [coverageSubject, setCoverageSubject] = useState('수학');
  const coverageSubjects = subjectsOfGrade(coverageGrade);
  const effectiveCoverageSubject = coverageSubjects.includes(coverageSubject) ? coverageSubject : (coverageSubjects[0] ?? '국어');
  const [confirmingLogout, setConfirmingLogout] = useState(false);
  const [showUpdates, setShowUpdates] = useState(false);


  const stats = problemStats(rounds);
  const hard = hardProblems(stats, 3);
  const avg = avgCorrectVsWrong(rounds);
  const weak = weakStandards(rounds, 3);
  const coverageStandards = getStandards(coverageGrade, effectiveCoverageSubject);
  const coverage = coverageOf(coverageStandards, arenas);
  const coveredCount = coverage.filter((c) => c.covered).length;

  return (
    <div className="min-h-screen px-6 py-10">
      <div className="w-full max-w-2xl mx-auto">
        <div className="flex items-center justify-between gap-2 mb-3">
          <p className="font-bold mb-0 text-xl">선생님 워크스페이스</p>
          <div className="flex items-center gap-2">
            {accountName && <AccountChip name={accountName} email={accountEmail} photoURL={photoURL} />}
            <button type="button" onClick={() => setShowUpdates(true)}>
              업데이트 내역
            </button>
            <button
              type="button"
              onClick={() => window.open(`${window.location.origin}${window.location.pathname}?preview=${classroomCode}`, '_blank')}
            >
              학생 화면 미리보기
            </button>
          </div>
        </div>
        <TeacherNav tab={tab} showAdmin={showAdmin} onChange={setTab} onLogout={() => setConfirmingLogout(true)} />
        {tab === 'live' && (
          <Card>
            <p className="font-bold mb-2">진행 중인 대결</p>
            {roomsError && (
              <div role="alert" className="mb-3">
                <p>대결 기록을 불러오지 못했어요. 연결을 확인해 주세요.</p>
                <button type="button" onClick={onRetryRooms}>다시 불러오기</button>
              </div>
            )}
            {live.length === 0 ? (
              roomsError ? null : <EmptyState title="지금은 진행 중인 대결이 없어요" />
            ) : (
              live.map((r) => (
                <div key={r.id}>
                  <p>
                    {r.arenaTitle} — {r.players.join(' vs ')}
                  </p>
                  {confirmId === r.id ? (
                    <div>
                      <p>이 대결을 강제 종료할까요?</p>
                      <button type="button" onClick={() => { onForceClose(r.id); setConfirmId(null); }}>
                        끝내기
                      </button>
                    </div>
                  ) : (
                    <button type="button" onClick={() => setConfirmId(r.id)}>
                      강제 종료
                    </button>
                  )}
                </div>
              ))
            )}
            <p className="font-bold mt-4">방치된 대결</p>
            {abandoned.length === 0 ? (roomsError ? null : <p>방치된 대결이 없어요</p>) : abandoned.map((r) => <p key={r.id}>{r.arenaTitle}</p>)}
            <p className="font-bold mt-4">최근 종료된 대결</p>
            {finished.length === 0 ? (roomsError ? null : <p>종료된 대결이 아직 없어요</p>) : finished.map((r) => <p key={r.id}>{r.arenaTitle}</p>)}
          </Card>
        )}
        {tab === 'arenas' && (
          <>
            <Card>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn-pulse" onClick={onNewArena}>
                  새 아레나 만들기
                </button>
                {arenas.length === 0 && (
                  <button type="button" onClick={() => onSeedDefaults?.()}>
                    기본 아레나 6개 가져오기
                  </button>
                )}
              </div>
              {arenas.length === 0 && <p className="mt-2">아직 만든 아레나가 없어요</p>}
            </Card>
              <div className="teacher-card-grid grid grid-cols-2 gap-3 mt-3">
              {arenas.map((a) => (
              <ArenaCard
                key={a.id}
                bg={a.cardTheme?.bg}
                emoji={a.cardTheme?.emoji}
                illustId={a.illustId}
                useIllust={(a.cardStyle ?? 'color') === 'illust'}
                badges={
                  <>
                    {a.subject && <span className="text-xs px-2 py-0.5 rounded-full bg-white/70">{a.subject}</span>}
                    {(a.grade != null || a.gradeBand) && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-white/70">{gradeLabel(a)}</span>
                    )}
                    <span className="text-xs px-2 py-0.5 rounded-full bg-white/70">
                      {a.locked ? '비공개' : '공개 중'}
                    </span>
                  </>
                }
                title={a.title}
                body={
                  <>
                    {a.desc && <p className="text-sm opacity-70">{a.desc}</p>}
                    {(a.standards ?? []).length > 0 && (
                      <p className="text-xs mt-1">성취기준 {(a.standards ?? []).length}개</p>
                    )}
                  </>
                }
                footer={
                  <>
                    <div className="flex items-center gap-2 mt-1">
                      <Toggle small checked={a.locked} onChange={(next) => onToggleLock(a.id, next)} label="잠금" />
                      <Toggle
                        small
                        checked={a.showPlayers ?? false}
                        onChange={(next) => onToggleShowPlayers(a.id, next)}
                        label="대전 상대 공개"
                      />
                      <Toggle
                        small
                        checked={a.ttsEnabled ?? false}
                        onChange={(next) => onToggleTts(a.id, next)}
                        label="읽어주기"
                      />
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <button type="button" onClick={() => onEditArena(a.id)}>
                        아레나 수정
                      </button>
                      <button type="button" onClick={() => onDeleteArena(a.id)}>
                        아레나 삭제
                      </button>
                    </div>
                  </>
                }
              />
            ))}
            </div>
            <p className="font-display text-xl mt-5 mb-2">다른 반 공개 아레나 가져오기</p>
            {(bank ?? []).length === 0 ? (
              <p>가져올 수 있는 아레나가 없어요</p>
            ) : (
              <div className="teacher-card-grid grid grid-cols-2 gap-3">
                {(bank ?? []).map((b) => (
                <ArenaCard
                  key={b.id}
                  bg={b.cardTheme?.bg}
                  emoji={b.cardTheme?.emoji}
                  illustId={b.illustId}
                  useIllust={(b.cardStyle ?? 'color') === 'illust'}
                  badges={
                    <>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-white/70">{b.subject}</span>
                      {(b.grade != null || b.gradeBand) && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-white/70">{gradeLabel(b)}</span>
                      )}
                    </>
                  }
                  title={b.title}
                  footer={
                    <button type="button" onClick={() => onCopyArena?.(b.id)}>
                      가져오기
                    </button>
                  }
                />
                ))}
              </div>
            )}
          </>
        )}
        {tab === 'students' && (
          <Card>
            <p className="font-bold mb-2">학생 일괄 관리</p>
            <InviteQR code={classroomCode} />
            <p>학급 초대 QR — 탭해서 확대</p>
            <p>초대 코드: {classroomCode}</p>
            {students.length === 0 ? (
              <EmptyState title="아직 등록된 학생이 없어요" />
            ) : (
              students.map((s) => (
                <div key={s.uid}>
                  <p>
                    {s.nickname}
                    {containsBanned(s.nickname) && <span className="ml-1 text-xs">⚠ 이름 확인 필요</span>}
                  </p>
                  <button type="button" onClick={() => onDeleteStudent(s.uid)}>
                    학생 삭제
                  </button>
                </div>
              ))
            )}
            <button type="button" onClick={onExportCsv}>
              명단 내려받기
            </button>
          </Card>
        )}
        {tab === 'analysis' && (
          <>
            <Card>
              {analysisError ? (
                <div role="alert">
                  <p>분석 기록을 불러오지 못했어요. 연결을 확인해 주세요.</p>
                  <button type="button" onClick={onRetryAnalysis}>다시 불러오기</button>
                </div>
              ) : rounds.length === 0 ? (
                <EmptyState title="아직 분석할 기록이 없어요" />
              ) : (
                <div>
                  <p>어려운 문제 {hard.length}개</p>
                  {hard.length === 0 && <p>아직 답을 제출한 문제가 없어요. 기록 없음은 0%와 달라요.</p>}
                  {hard.map((h, index) => (
                    <p key={`${h.problemId}-${h.problemTitle}-${index}`}>
                      {h.problemTitle} — 정답 {h.correct}/{h.asked}명 ({Math.round(h.correctPercent ?? 0)}%)
                    </p>
                  ))}
                  <p>
                    맞힌 문제 평균 {avg.avgCorrect} vs 틀린 문제 평균 {avg.avgWrong}
                  </p>
                  <p className="font-bold mt-4">우리 반이 어려워해요 Top 3 (최근 30일)</p>
                  {weak.length === 0 ? (
                    <p>성취기준별 기록이 아직 없어요</p>
                  ) : (
                    weak.map((w) => (
                      <p key={w.code}>
                      {w.code} {findStandard(w.code)?.summary ?? ''} — 정답률{' '}
                      {Math.round(w.rate * 100)}% ({w.correct}/{w.asked}명)
                      </p>
                    ))
                  )}
                </div>
              )}
            </Card>
            <Card>
              <p className="font-bold mb-2">교육과정 커버리지 지도</p>
              <label htmlFor="coverage-grade">학년</label>
              <select
                id="coverage-grade"
                value={coverageGrade}
                onChange={(e) => setCoverageGrade(Number(e.target.value))}
              >
                {GRADES.map((g) => (
                  <option key={g} value={g}>
                    {g}학년
                  </option>
                ))}
              </select>
              <label htmlFor="coverage-subject">과목</label>
              <select id="coverage-subject" value={effectiveCoverageSubject} onChange={(e) => setCoverageSubject(e.target.value)}>
                {coverageSubjects.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <CoverageChart
                grade={coverageGrade}
                subject={effectiveCoverageSubject}
                total={coverageStandards.length}
                covered={coveredCount}
              />
              {coverage.map((c) => (
                <p key={c.code} style={{ background: c.covered ? '#DFF5DF' : '#F0F0F0' }}>
                  {c.code} {c.summary} — {c.covered ? '출제됨' : '안 됨'}
                </p>
              ))}
            </Card>
            <Card>
              <p className="font-bold mb-2">학생별 학습 리포트</p>
              {students.length === 0 ? (
                <EmptyState title="아직 등록된 학생이 없어요" />
              ) : (
                <div className="space-y-2">
                  {generateStudentReports(
                    students.map((student) => ({ uid: student.uid, nickname: student.nickname })),
                    rounds,
                  ).map((report) => (
                    <StudentReportView key={report.studentId} report={report} />
                  ))}
                </div>
              )}
            </Card>
          </>
        )}
        {tab === 'reports' && (
          <Card>
            <p className="font-bold mb-2">이름 신고 목록</p>
            {(reports ?? []).length === 0 ? (
              <EmptyState title="접수된 신고가 없어요" />
            ) : (
              (reports ?? []).map((r) => (
                <div key={r.id}>
                  <p>
                    {r.reportedNickname} (신고: {r.reporterNickname}) —{' '}
                    {r.status === 'open' ? '확인 중' : '처리됨'}
                  </p>
                  {r.status === 'open' && (
                    <button type="button" onClick={() => onResolveReport?.(r.id)}>
                      처리완료
                    </button>
                  )}
                </div>
              ))
            )}
          </Card>
        )}
        {tab === 'classroom' && <TeacherClassroom classroomCode={classroomCode} classroomName={classroomName} onRenameClassroom={onRenameClassroom} onRenameClassroomById={onRenameClassroomById} onDeleteClassroom={onDeleteClassroom} onSelectClassroom={onSelectClassroom} classrooms={classrooms} currentClassroomId={currentClassroomId} onNewClassroom={onNewClassroom} />}
        {tab === 'admin' && showAdmin && (
          <Card>
            <p className="font-bold mb-2">선생님 관리</p>
            <p>등록된 선생님 계정만 학급을 만들 수 있어요</p>
            {(teachers ?? []).map((email) => (
              <div key={email}>
                <p>{email}</p>
                <button type="button" onClick={() => onRemoveTeacher?.(email)}>
                  삭제
                </button>
              </div>
            ))}
            <label htmlFor="teacher-email">선생님 이메일</label>
            <input
              id="teacher-email"
              value={teacherEmail}
              onChange={(e) => setTeacherEmail(e.target.value)}
              placeholder="예: teacher@school.kr"
            />
            <button
              type="button"
              onClick={() => {
                onAddTeacher?.(teacherEmail);
                setTeacherEmail('');
              }}
            >
              추가
            </button>
          </Card>
        )}
        {showUpdates && (
          <Modal title="업데이트 내역" onClose={() => setShowUpdates(false)}>
            <p className="font-bold mb-3 text-lg">업데이트 내역</p>
            <UpdateLog />
          </Modal>
        )}
        {confirmingLogout && (
          <Modal title="로그아웃 확인" onClose={() => setConfirmingLogout(false)}>
            <p className="font-bold mb-3">정말 로그아웃 하시겠습니까?</p>
            <div className="flex gap-2">
              <button type="button" className="btn-primary flex-1" onClick={onSignOut}>
                확인
              </button>
              <button type="button" className="flex-1" onClick={() => setConfirmingLogout(false)}>
                취소
              </button>
            </div>
          </Modal>
        )}
      </div>
    </div>
  );
}
