export default function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect x="1.5" y="1.5" width="61" height="61" rx="15" fill="#2545a0" stroke="#26211a" strokeWidth="3" />
      <path
        d="M36 6 17 36h12l-2 22 19-31H34l2-21Z"
        fill="#ffd94d"
        stroke="#26211a"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}
