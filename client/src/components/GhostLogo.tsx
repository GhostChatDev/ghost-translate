export function GhostLogo({ small = false }: { small?: boolean }) {
  return (
    <svg
      className={small ? 'ghost-logo ghost-logo--small' : 'ghost-logo'}
      viewBox="0 0 100 112"
      role="img"
      aria-label="Ghost Translate"
    >
      <defs>
        <linearGradient id={small ? 'ghost-fill-small' : 'ghost-fill'} x1="18" y1="12" x2="85" y2="100" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ecfffa" />
          <stop offset=".5" stopColor="#78f5df" />
          <stop offset="1" stopColor="#20bfae" />
        </linearGradient>
        <linearGradient id={small ? 'ghost-halo-small' : 'ghost-halo'} x1="16" y1="15" x2="88" y2="96" gradientUnits="userSpaceOnUse">
          <stop stopColor="#d5fff5" />
          <stop offset="1" stopColor="#26d9c2" />
        </linearGradient>
      </defs>
      <path d="M50 4C24 4 7 24 7 50v45c0 5 6 7 9 3l8-10 9 13c3 4 7 4 10 0l8-12 9 12c3 4 7 4 10 0l9-13 8 10c3 4 9 2 9-3V50C93 24 76 4 50 4Z" fill="none" stroke={`url(#${small ? 'ghost-halo-small' : 'ghost-halo'})`} strokeWidth="2" opacity=".55" />
      <path d="M50 12C29 12 15 28 15 50v37l11-13 11 16c4 6 9 6 13 0l11-16 11 13V50c0-22-14-38-35-38Z" fill={`url(#${small ? 'ghost-fill-small' : 'ghost-fill'})`} />
      <path d="M28 39c4-10 12-16 23-17" fill="none" stroke="white" strokeWidth="5" strokeLinecap="round" opacity=".75" />
      <ellipse cx="37" cy="51" rx="5" ry="8" fill="#173e38" />
      <ellipse cx="64" cy="51" rx="5" ry="8" fill="#173e38" />
      <path d="M43 68c4 3 10 3 14 0" fill="none" stroke="#173e38" strokeWidth="3" strokeLinecap="round" />
      <path d="M77 75c8-8 12-18 12-29" fill="none" stroke="#65ebd4" strokeWidth="2" strokeLinecap="round" opacity=".7" />
    </svg>
  );
}
