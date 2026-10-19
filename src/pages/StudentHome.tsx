import { useState } from 'react';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import AccountChip from '../components/AccountChip';
import PrimaryButton from '../components/PrimaryButton';
import Avatar, { type Animal } from '../components/Avatar';
import ArenaCard from '../components/ArenaCard';
import AchievementBadge from '../components/AchievementBadge';
import { ACHIEVEMENTS, isAchievementEarned, statsFromProfile } from '../lib/achievements';
import { loadDailyProgress, missionViews } from '../lib/dailyMissions';
import type { Arena } from '../lib/arena';
import { gradeLabel } from '../lib/arena';
import { validateNickname } from '../lib/nickname';
import {
  AVATAR_GOODS,
  TITLE_GOODS,
  canAfford,
  ownsAvatar,
  ownsTitle,
} from '../data/shop';

export interface Leader {
  uid?: string;
  nickname: string;
  xp: number;
  avatar?: string;
  level?: number;
  winCount?: number;
  correctRate?: number;
  answerCount?: number;
  title?: string;
  isMe?: boolean;
}

export interface ProfileView {
  nickname: string;
  xp: number;
  stars?: number;
  level: number;
  streak: number;
  winCount: number;
  correctRate?: number;
  answerCount?: number;
  avatar?: string;
  title?: string;
  unlockedAvatars?: string[];
  unlockedTitles?: string[];
}

const ANIMALS = ['cat', 'dog', 'tiger', 'frog', 'unicorn', 'dragon', 'turtle', 'rabbit', 'chick', 'panda', 'hamster', 'fox', 'penguin', 'owl', 'dino'] as const;

function toAnimal(value: string | undefined): Animal {
  return (ANIMALS as readonly string[]).includes(value ?? '') ? (value as Animal) : 'frog';
}

/** 순위뱃지 자체 색 (원본과 겹치지 않는 밝은 교실 색). */
function rankBadgeStyle(rank: number): { background: string; color: string } {
  if (rank === 1) return { background: '#FFB800', color: '#4A2F00' };
  if (rank === 2) return { background: '#9DB4D8', color: '#1E2A44' };
  if (rank === 3) return { background: '#D89A6A', color: '#4A2410' };
  return { background: '#E8ECF3', color: '#33415C' };
}

export default function StudentHome({
  arenas,
  leaders,
  profile,
  myUid,
  myRank,
  onEnter,
  onSignOut,
  onBuyAvatar,
  onEquipAvatar,
  onBuyTitle,
  onEquipTitle,
  onRename,
  accountName,
  accountEmail,
  photoURL,
  arenaError,
  onRetryArenas,
  shopError,
  onRetryQuestionCount,
  profileError,
  onRetryProfile,
}: {
  arenas: Array<Arena & { arenaReady?: boolean }>;
  leaders: Leader[];
  profile: ProfileView;
  myUid?: string | null;
  myRank?: number | null;
  onEnter: (arenaId: string) => void;
  onSignOut: () => void;
  onBuyAvatar?: (id: string, price: number) => void;
  onEquipAvatar?: (id: string) => void;
  onBuyTitle?: (id: string, price: number) => void;
  onEquipTitle?: (id: string) => void;
  onRename?: (name: string) => void;
  accountName?: string;
  accountEmail?: string | null;
  photoURL?: string | null;
  arenaError?: string | null;
  onRetryArenas?: () => void;
  shopError?: string | null;
  onRetryQuestionCount?: (arenaId: string) => void;
  profileError?: string | null;
  onRetryProfile?: () => void;
}) {
  const [tab, setTab] = useState<'browse' | 'leaderboard' | 'record' | 'shop' | 'achievements'>('browse');
  const [newName, setNewName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [confirmingLogout, setConfirmingLogout] = useState(false);

  const stats = statsFromProfile(profile);
  const missions = missionViews(loadDailyProgress());

  const saveName = () => {
    const err = validateNickname(newName);
    if (err) {
      setNameError(err);
      return;
    }
    setNameError(null);
    onRename?.(newName.trim());
    setNewName('');
  };

  return (
    <div className="min-h-screen px-6 py-10">
      <div className="w-full max-w-2xl mx-auto">
        {accountName && (
          <div className="flex items-center justify-end gap-2 mb-3">
            <AccountChip name={accountName} email={accountEmail} photoURL={photoURL} />
          </div>
        )}
        <nav aria-label="학생 메뉴" className="flex flex-wrap gap-2 mb-4">
          <button type="button" onClick={() => setTab('browse')} aria-current={tab === 'browse' ? 'page' : undefined} className={tab === 'browse' ? 'tab-active' : undefined}>
            둘러보기
          </button>
          <button type="button" onClick={() => setTab('leaderboard')} aria-current={tab === 'leaderboard' ? 'page' : undefined} className={tab === 'leaderboard' ? 'tab-active' : undefined}>
            순위표
          </button>
          <button type="button" onClick={() => setTab('record')} aria-current={tab === 'record' ? 'page' : undefined} className={tab === 'record' ? 'tab-active' : undefined}>
            내 기록
          </button>
          <button type="button" onClick={() => setTab('shop')} aria-current={tab === 'shop' ? 'page' : undefined} className={tab === 'shop' ? 'tab-active' : undefined}>
            상점
          </button>
          <button type="button" onClick={() => setTab('achievements')} aria-current={tab === 'achievements' ? 'page' : undefined} className={tab === 'achievements' ? 'tab-active' : undefined}>
            업적
          </button>
          <button type="button" onClick={() => setConfirmingLogout(true)}>
            로그아웃
          </button>
        </nav>
        {profileError && <div role="alert" className="card-ink p-4 mb-4"><p>{profileError}</p><button type="button" className="btn-primary mt-2" onClick={onRetryProfile}>기록 다시 불러오기</button></div>}
        {tab === 'browse' && (
          <>
            <p className="font-display text-2xl mb-3">오늘 도전할 아레나는?</p>
            {arenas.length === 0 ? (
              <Card>
                {arenaError ? <div role="alert"><p>{arenaError}</p><button type="button" className="btn-primary mt-3" onClick={onRetryArenas}>다시 불러오기</button></div> : <EmptyState title="아직 참여 중인 아레나가 없어요" />}
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {arenas.map((a) => {
                  const canPlay = a.arenaReady ?? (a.questionCount ?? 0) >= 10;
                  return <ArenaCard
                  key={a.id}
                  bg={a.cardTheme?.bg}
                  emoji={a.cardTheme?.emoji}
                  illustId={a.illustId}
                  useIllust={(a.cardStyle ?? 'color') === 'illust'}
                  badges={
                    <>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-white/70">{a.subject}</span>
                      {(a.grade != null || a.gradeBand) && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-white/70">{gradeLabel(a)}</span>
                      )}
                    </>
                  }
                  title={a.title}
                  body={
                    <>
                      {a.topic && <p className="text-sm">{a.topic}</p>}
                      {a.desc && <p className="text-sm opacity-70">{a.desc}</p>}
                      <p className="text-sm mt-1">
                        {a.questionCount == null ? '문제 수 확인 중' : a.questionCount < 0 ? '문제 수를 확인하지 못했어요' : `${Math.min(10, a.questionCount)}문제 대결 · 전체 ${a.questionCount}문제`}
                      </p>
                      <p className="text-xs mt-1">
                        <span className="px-2 py-0.5 rounded-full bg-white/70">
                          {a.questionCount == null ? '준비 상태 확인 중' : a.questionCount < 0 ? '연결을 확인해주세요' : canPlay ? '친구와 대결할 수 있어요' : '선생님이 문제를 준비하고 있어요'}
                        </span>
                      </p>
                    </>
                  }
                  footer={a.questionCount === -1 ? <button type="button" onClick={() => onRetryQuestionCount?.(a.id)}>다시 확인하기</button> : <PrimaryButton pulse disabled={!canPlay} onClick={() => onEnter(a.id)}>
                    {canPlay ? '친구와 대결하기' : '문제 준비 중'}
                  </PrimaryButton>}
                  />;
                })}
              </div>
            )}
          </>
        )}
        {tab === 'leaderboard' && (
          <Card>
            <p className="font-bold mb-2">우리 반 대결왕 Top 20</p>
            {myRank != null && <p className="text-sm mb-2">내 순위 {myRank}위</p>}
            {leaders.length === 0 ? (
              <EmptyState title="첫 대결에서 승리하면 이 자리에 올라요!" />
            ) : (
              leaders.map((l, i) => {
                const rank = i + 1;
                const highlighted = l.isMe === true || (myUid != null && l.uid != null && l.uid === myUid);
                const badge = rankBadgeStyle(rank);
                return (
                  <div
                    key={l.uid ?? l.nickname}
                    className="flex items-center gap-2 mb-2 px-2 py-1 rounded-lg"
                    style={
                      highlighted
                        ? { background: '#FFF3C4', border: '2px solid #FFB800' }
                        : { background: '#F6F8FC' }
                    }
                  >
                    <span
                      className="text-xs font-bold px-2 py-0.5 rounded-full"
                      style={{ background: badge.background, color: badge.color }}
                    >
                      {rank}위
                    </span>
                    <Avatar animal={toAnimal(l.avatar)} size={36} />
                    <div className="flex-1">
                      <p className="font-bold">
                        {l.nickname}
                        {l.title ? <span className="ml-1 text-xs">· {l.title}</span> : null}
                        {highlighted && <span className="ml-1 text-xs">나</span>}
                      </p>
                      <p className="text-xs">
                        Lv{l.level ?? 1} · {l.winCount ?? 0}승 · 정답률 {l.answerCount === 0 || l.answerCount == null ? '기록 없음' : `${l.correctRate ?? 0}%`} ·{' '}
                        <span className="tnum">{l.xp} XP</span>
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </Card>
        )}
        {tab === 'record' && (
          <Card>
            <div className="flex items-center gap-2 mb-2">
              <Avatar animal={toAnimal(profile.avatar)} size={48} />
              <div>
                <p className="text-lg font-bold">
                  {profile.nickname}
                  {profile.title ? <span className="ml-1 text-sm">· {profile.title}</span> : null}
                </p>
                <p className="text-2xl font-extrabold">Lv.{profile.level}</p>
              </div>
            </div>
            <p>총 XP</p>
            <p>
              {profile.xp} XP · {profile.streak}연승 · 정답률 {profile.answerCount == null || profile.answerCount === 0 ? '기록 없음' : `${profile.correctRate ?? 0}%`}
            </p>
            <p>내 별</p>
            <p>{profile.stars ?? 0} 별</p>
            <div className="mt-3">
              <label htmlFor="nickname-input">내 이름 바꾸기</label>
              <input
                id="nickname-input"
                value={newName}
                maxLength={8}
                placeholder={profile.nickname}
                onChange={(e) => setNewName(e.target.value)}
              />
              {nameError && <p role="alert">{nameError}</p>}
              <button type="button" onClick={saveName}>
                이름 저장
              </button>
            </div>
          </Card>
        )}
        {tab === 'shop' && (
          <Card>
            {shopError && <p role="alert" className="mb-3">{shopError}</p>}
            <p className="font-bold mb-2">아바타 상점</p>
            <p className="text-sm mb-2">내 별 {profile.stars ?? 0}</p>
            {AVATAR_GOODS.map((g) => {
              const owned = ownsAvatar(profile.unlockedAvatars, g.id);
              const equipped = toAnimal(profile.avatar) === g.id;
              return (
                <div key={g.id} className="flex items-center gap-2 mb-2">
                  <Avatar animal={g.id} size={40} />
                  <p className="flex-1 font-bold">{g.name}</p>
                  {equipped ? (
                    <p className="text-sm">사용 중</p>
                  ) : owned ? (
                    <button type="button" onClick={() => onEquipAvatar?.(g.id)}>
                      사용하기
                    </button>
                  ) : canAfford(profile.stars ?? 0, g.price) ? (
                    <button type="button" onClick={() => onBuyAvatar?.(g.id, g.price)}>
                      {g.price}별에 사기
                    </button>
                  ) : (
                    <p className="text-sm">{g.price}별 필요</p>
                  )}
                </div>
              );
            })}
            <p className="font-bold mt-4 mb-2">칭호 상점</p>
            {TITLE_GOODS.map((g) => {
              const owned = ownsTitle(profile.unlockedTitles, g.id);
              const equipped = (profile.title ?? '새싹') === g.label;
              return (
                <div key={g.id} className="flex items-center gap-2 mb-2">
                  <p className="flex-1 font-bold">{g.label}</p>
                  {equipped ? (
                    <p className="text-sm">사용 중</p>
                  ) : owned ? (
                    <button type="button" onClick={() => onEquipTitle?.(g.id)}>
                      사용하기
                    </button>
                  ) : canAfford(profile.stars ?? 0, g.price) ? (
                    <button type="button" onClick={() => onBuyTitle?.(g.id, g.price)}>
                      {g.price}별에 사기
                    </button>
                  ) : (
                    <p className="text-sm">{g.price}별 필요</p>
                  )}
                </div>
              );
            })}
          </Card>
        )}
        {tab === 'achievements' && (
          <>
            <Card>
              <p className="font-bold mb-2">오늘의 미션</p>
              <p className="text-sm mb-3">대결을 마치면 오늘 기록이 쌓여요.</p>
              {missions.map((mission) => (
                <div key={mission.id} className="mb-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-sm">{mission.title}</p>
                    <p className="text-xs">{mission.done ? '완료!' : `${mission.current}/${mission.target}`}</p>
                  </div>
                  <p className="text-xs">{mission.description}</p>
                  <div
                    className="w-full rounded-full h-2 mt-1"
                    style={{ background: '#E8ECF3' }}
                    role="progressbar"
                    aria-label={mission.title}
                    aria-valuenow={Math.min(mission.current, mission.target)}
                    aria-valuemin={0}
                    aria-valuemax={mission.target}
                  >
                    <div
                      className="h-2 rounded-full"
                      style={{
                        width: `${Math.min(100, Math.round((mission.current / mission.target) * 100))}%`,
                        background: mission.done ? '#2F7D4F' : '#2545a0',
                      }}
                    />
                  </div>
                </div>
              ))}
            </Card>
            <Card>
              <p className="font-bold mb-2">업적</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {ACHIEVEMENTS.map((achievement) => (
                  <AchievementBadge
                    key={achievement.id}
                    achievement={achievement}
                    unlocked={isAchievementEarned(achievement, stats)}
                  />
                ))}
              </div>
            </Card>
          </>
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
