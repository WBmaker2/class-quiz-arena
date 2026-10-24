import type { ReactNode } from 'react';

const INK = '#26211a';
const PAPER = '#fffdf6';
const BLUE = '#7fb3e8';
const YELLOW = '#ffd94d';
const PINK = '#f5a8c0';
const GREEN = '#8fd694';
const ORANGE = '#f5a96b';

export type FeatureArtName = 'prep' | 'battle' | 'curriculum' | 'analytics' | 'rewards' | 'care';

function Frame({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" stroke={INK} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

export default function FeatureArt({ name }: { name: FeatureArtName }) {
  if (name === 'prep') {
    return (
      <Frame>
        <rect x="9" y="9" width="32" height="42" rx="4" fill={PAPER} />
        <line x1="16" y1="19" x2="34" y2="19" />
        <line x1="16" y1="27" x2="34" y2="27" />
        <line x1="16" y1="35" x2="27" y2="35" />
        <rect x="25" y="23" width="30" height="32" rx="4" fill={BLUE} />
        <path d="m40 33 3.2 6.2 6.8 1-4.9 4.7 1.2 6.7-6.3-3.2-6.3 3.2 1.2-6.7-4.9-4.7 6.8-1Z" fill={YELLOW} />
      </Frame>
    );
  }

  if (name === 'battle') {
    return (
      <Frame>
        <circle cx="15" cy="34" r="8" fill={PINK} />
        <circle cx="49" cy="34" r="8" fill={GREEN} />
        <path d="M33 12 26 31h6l-2 17 11-23h-7l5-13Z" fill={YELLOW} />
        <path d="M9 49c2-5 5-7 9-7m28 7c2-5 5-7 9-7" />
      </Frame>
    );
  }

  if (name === 'curriculum') {
    return (
      <Frame>
        <path d="M8 16h19c2.8 0 5 2.2 5 5v31c0-2.8-2.2-5-5-5H8Z" fill={PAPER} />
        <path d="M56 16H37c-2.8 0-5 2.2-5 5v31c0-2.8 2.2-5 5-5h19Z" fill={BLUE} />
        <path d="m34 31-3 3-3-3" />
        <circle cx="47" cy="44" r="10" fill={YELLOW} />
        <path d="m42 44 3.5 3.5L52 41" />
      </Frame>
    );
  }

  if (name === 'analytics') {
    return (
      <Frame>
        <rect x="8" y="10" width="48" height="44" rx="5" fill={PAPER} />
        <line x1="15" y1="18" x2="34" y2="18" />
        <rect x="15" y="37" width="8" height="10" rx="2" fill={PINK} />
        <rect x="28" y="31" width="8" height="16" rx="2" fill={YELLOW} />
        <rect x="41" y="24" width="8" height="23" rx="2" fill={GREEN} />
      </Frame>
    );
  }

  if (name === 'rewards') {
    return (
      <Frame>
        <path d="m31 8 6.7 13.6 15 2.2-10.9 10.6 2.6 15-13.4-7.1-13.4 7.1 2.6-15L9.3 23.8l15-2.2Z" fill={YELLOW} />
        <rect x="37" y="35" width="20" height="18" rx="4" fill={ORANGE} />
        <path d="M43 41h8m-8 5h8" />
      </Frame>
    );
  }

  return (
    <Frame>
      <rect x="8" y="9" width="27" height="44" rx="5" fill={GREEN} />
      <rect x="13" y="15" width="17" height="17" rx="2" fill={PAPER} strokeWidth="2" />
      <path d="M16 19h3v3h-3zm7 0h3v3h-3zm-7 7h3v3h-3zm7 7h3v3h-3z" fill={INK} stroke="none" />
      <path d="M43 25h6l7-5v20l-7-5h-6Z" fill={BLUE} />
      <path d="M46 38c2 3 5 4 8 3" />
      <path d="M40 47c2.5-2 5.5-2 8 0" />
    </Frame>
  );
}
