import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LandingPage from './LandingPage';

beforeEach(() => {
  localStorage.clear();
});

describe('LandingPage', () => {
  it('explains the product with one heading and a header login action', () => {
    const onStart = vi.fn();
    render(<LandingPage onStart={onStart} />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByText('선생님 문제로 친구와 1:1 퀴즈 대결!')).toBeTruthy();
    expect(screen.getByText('우리 반 문제로,')).toBeTruthy();
    expect(screen.getByText('공부가 게임이 된다')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '로그인' }));
    expect(onStart).toHaveBeenCalledOnce();
  });

  it('starts login from the hero and final calls to action', () => {
    const onStart = vi.fn();
    render(<LandingPage onStart={onStart} />);

    fireEvent.click(screen.getByRole('button', { name: 'Google 계정으로 시작하기' }));
    fireEvent.click(screen.getByRole('button', { name: '지금 시작하기' }));
    expect(onStart).toHaveBeenCalledTimes(2);
  });

  it('shows a translated login failure alert', () => {
    render(<LandingPage onStart={vi.fn()} error="popupBlocked" />);
    expect(screen.getByRole('alert').textContent).toContain('로그인 창이 차단됐어요');
    fireEvent.click(screen.getByRole('button', { name: '알림 닫기' }));
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('disables login calls while pending', () => {
    render(<LandingPage onStart={vi.fn()} pending />);
    const buttons = screen.getAllByRole('button', { name: '로그인 중...' });
    expect(buttons.length).toBeGreaterThanOrEqual(1);
    expect(buttons.every((button) => (button as HTMLButtonElement).disabled)).toBe(true);
  });

  it('switches between teacher and student steps', () => {
    render(<LandingPage onStart={vi.fn()} />);
    expect(screen.getByText('학급 만들기')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '학생' }));
    expect(screen.getByText('코드로 입장')).toBeTruthy();
    expect(screen.queryByText('학급 만들기')).toBeNull();
  });

  it('shows FAQ answers and switches language', () => {
    localStorage.setItem('quiz-arena-language', 'en');
    render(<LandingPage onStart={vi.fn()} />);

    expect(screen.getByText('Your questions,')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeTruthy();
    expect(screen.getByText('How do students start?')).toBeTruthy();
  });
});
