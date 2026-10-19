import { afterEach, describe, expect, it, vi } from 'vitest';
import { announceToScreenReader, getContrastRatio, meetsWcagAA, trapFocus } from './a11y';

afterEach(() => {
  document.body.innerHTML = '';
  vi.useRealTimers();
});

describe('getContrastRatio', () => {
  it('returns 21 for black on white', () => {
    expect(getContrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
  });

  it('returns 1 for identical colors', () => {
    expect(getContrastRatio('#123456', '#123456')).toBeCloseTo(1, 5);
  });

  it('primary on paper meets WCAG AA', () => {
    expect(meetsWcagAA('#2545a0', '#faf6ec')).toBe(true);
  });

  it('ink on paper meets WCAG AA', () => {
    expect(meetsWcagAA('#26211a', '#faf6ec')).toBe(true);
  });

  it('throws on invalid hex', () => {
    expect(() => getContrastRatio('nope', '#FFFFFF')).toThrow();
  });
});

describe('announceToScreenReader', () => {
  it('appends a live region and removes it after the timeout', () => {
    vi.useFakeTimers();
    announceToScreenReader('대결이 시작됐어요', 'assertive');
    const region = document.querySelector('[data-a11y-announce]');
    expect(region).toBeTruthy();
    expect(region?.getAttribute('aria-live')).toBe('assertive');
    expect(region?.textContent).toBe('대결이 시작됐어요');
    vi.advanceTimersByTime(1000);
    expect(document.querySelector('[data-a11y-announce]')).toBeNull();
  });
});

describe('trapFocus', () => {
  it('focuses the first focusable element and wraps Tab', () => {
    const container = document.createElement('div');
    const first = document.createElement('button');
    first.textContent = 'first';
    const last = document.createElement('button');
    last.textContent = 'last';
    container.append(first, last);
    document.body.appendChild(container);

    const release = trapFocus(container);
    expect(document.activeElement).toBe(first);

    last.focus();
    container.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(document.activeElement).toBe(first);

    release();
  });

  it('wraps backwards with Shift+Tab', () => {
    const container = document.createElement('div');
    const first = document.createElement('button');
    const last = document.createElement('button');
    container.append(first, last);
    document.body.appendChild(container);

    const release = trapFocus(container);
    first.focus();
    container.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }));
    expect(document.activeElement).toBe(last);
    release();
  });
});
