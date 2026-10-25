import { render, screen, fireEvent } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./hooks/useAuth', () => ({ useAuth: vi.fn() }));
vi.mock('./hooks/useArenas', () => ({ useArenas: () => ({ arenas: [{ id: 'a1', title: '기초 덧셈 아레나', desc: '설명', subject: '수학', locked: false, classroomId: 'A1B2C3' }], loading: false }) }));
vi.mock('./hooks/useProfile', () => ({ useProfile: vi.fn() }));
vi.mock('./pages/BattleShell', () => ({ default: () => <div>복원된 대결방</div> }));
vi.mock('firebase/functions', () => ({
  getFunctions: () => ({}),
  connectFunctionsEmulator: vi.fn(),
  httpsCallable: (_functions: unknown, name: string) => vi.fn().mockResolvedValue({ data: name === 'getArenaReadiness' ? { questionCount: 10, ready: true } : {} }),
}));
vi.mock('./hooks/useClassroom', async () => {
  const { useState } = await import('react');
  return {
  useClassroom: () => {
    const [classroomId, setClassroomId] = useState<string | null>(null);
    return {
    classroomId,
    join: vi.fn().mockImplementation(async () => { setClassroomId('A1B2C3'); return { ok: true }; }),
    create: vi.fn().mockResolvedValue('NEWC1'),
    select: setClassroomId,
    renameClassroom: vi.fn(),
    error: null,
    };
  },
  useTeacherClassrooms: () => ({ classrooms: [], loading: false }),
  useClassroomDoc: () => ({ name: '4학년 3반', inviteCode: 'NEWC1' }),
  normalizeClassroomName: (s: string) => s.trim().replace(/\s+/g, ' '),
  };
});

import App from './App';
import { useAuth } from './hooks/useAuth';
import { useProfile } from './hooks/useProfile';

beforeEach(() => {
  window.sessionStorage.clear();
  vi.mocked(useAuth).mockReturnValue({
    user: null,
    loading: false,
    signInWithGoogle: vi.fn(),
    signOut: vi.fn(),
    remember: null,
    applyRemember: vi.fn(),
  } as never);
  vi.mocked(useProfile).mockReturnValue({
    profile: { nickname: '일호', xp: 0, level: 1, streak: 0, winCount: 0, correctRate: 0 },
  } as never);
});

describe('App', () => {
  it('shows login first', () => {
    render(<App />);
    expect(screen.getByText('선생님 문제로 친구와 1:1 퀴즈 대결!')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Google 계정으로 시작하기' })).toBeTruthy();
  });

  it('moves to role select after login tap', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Google 계정으로 시작하기' }));
    expect(await screen.findByText('반가워요! 누구신가요?')).toBeTruthy();
  });

  it('shows login when signed out', () => {
    render(<App />);
    expect(screen.getByText('선생님 문제로 친구와 1:1 퀴즈 대결!')).toBeTruthy();
  });

  it('keeps the landing page visible when a remembered user opens the app', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: 'remembered-user', displayName: '기억된 사용자', email: null, photoURL: null },
      loading: false,
      signInWithGoogle: vi.fn(),
      signOut: vi.fn(),
      remember: true,
      applyRemember: vi.fn(),
    } as never);

    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: /우리 반 문제로/ })).toBeTruthy();
    expect(screen.queryByText('반가워요! 누구신가요?')).toBeNull();
  });

  it('continues with a remembered account when the start action is clicked', async () => {
    const signInWithGoogle = vi.fn();
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: 'remembered-user', displayName: '기억된 사용자', email: null, photoURL: null },
      loading: false,
      signInWithGoogle,
      signOut: vi.fn(),
      remember: true,
      applyRemember: vi.fn(),
    } as never);

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Google 계정으로 시작하기' }));

    expect(await screen.findByText('반가워요! 누구신가요?')).toBeTruthy();
    expect(signInWithGoogle).not.toHaveBeenCalled();
  });

  it('restores an active battle for a remembered student', async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: 'remembered-user', displayName: '기억된 사용자', email: null, photoURL: null },
      loading: false,
      signInWithGoogle: vi.fn(),
      signOut: vi.fn(),
      remember: true,
      applyRemember: vi.fn(),
    } as never);
    vi.mocked(useProfile).mockReturnValue({
      profile: { nickname: '일호', role: 'student', classroomId: 'A1B2C3' },
    } as never);
    window.sessionStorage.setItem('quiz-arena-active-battle', JSON.stringify({
      uid: 'remembered-user',
      arenaId: 'a1',
      classroomId: 'A1B2C3',
      me: { uid: 'remembered-user', nickname: '일호', avatar: 'frog' },
      reporterNickname: '일호',
      myWins: 2,
      myStreak: 1,
      roomId: 'room1',
    }));

    render(<App />);

    expect(await screen.findByText('복원된 대결방')).toBeTruthy();
  });

  it('creates a classroom as teacher instead of asking for a code', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Google 계정으로 시작하기' }));
    await screen.findByText('반가워요! 누구신가요?');
    fireEvent.click(screen.getByRole('button', { name: '선생님으로 시작' }));
    expect(screen.getByLabelText('학급 이름')).toBeTruthy();
    expect(screen.queryByLabelText('초대 코드')).toBeNull();
    fireEvent.change(screen.getByLabelText('학급 이름'), { target: { value: '4학년 3반' } });
    fireEvent.click(screen.getByRole('button', { name: '학급 만들기' }));
    expect(await screen.findByText('선생님 워크스페이스')).toBeTruthy();
  });

  it('enters student home after join as student', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Google 계정으로 시작하기' }));
    await screen.findByText('반가워요! 누구신가요?');
    fireEvent.click(screen.getByRole('button', { name: '학생으로 시작' }));
    fireEvent.change(screen.getByLabelText('초대 코드'), { target: { value: 'A1B2C3' } });
    fireEvent.click(screen.getByRole('button', { name: '학급 들어가기' }));
    expect(await screen.findByRole('button', { name: '친구와 대결하기' })).toBeTruthy();
  });
});
