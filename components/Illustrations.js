/**
 * Bespoke pastel-purple / navy / soft-gradient SVG illustrations matching BrightPath's approved style.
 * Zero external image requests — renders instantaneously at crisp Retina resolution.
 */

export function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 420 260"
      className="hero-svg"
      role="img"
      aria-label="BrightPath School students learning happily in front of school campus"
    >
      <defs>
        <linearGradient id="schoolRoof" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7c5cff" />
          <stop offset="100%" stopColor="#a78bfa" />
        </linearGradient>
        <linearGradient id="heroCardGlow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#f3f0ff" stopOpacity="0.98" />
        </linearGradient>
      </defs>

      {/* Soft decorative clouds & floating sparkles */}
      <circle cx="62" cy="52" r="22" fill="#ffffff" opacity="0.45" />
      <circle cx="356" cy="48" r="26" fill="#ffffff" opacity="0.45" />
      <path d="M55 110l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#fbbf24" />
      <path d="M362 115l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#7c5cff" opacity="0.85" />
      <circle cx="94" cy="42" r="5" fill="#ec4899" opacity="0.7" />
      <circle cx="322" cy="40" r="5" fill="#22c55e" opacity="0.75" />

      {/* Center School Building */}
      <g transform="translate(132, 34)">
        <rect x="18" y="54" width="120" height="92" rx="14" fill="url(#heroCardGlow)" stroke="#ddd6fe" strokeWidth="2" />
        <polygon points="78,18 6,62 150,62" fill="url(#schoolRoof)" />
        <rect x="66" y="4" width="24" height="20" rx="5" fill="#1e1b4b" />
        <circle cx="78" cy="39" r="11" fill="#ffffff" stroke="#7c5cff" strokeWidth="2.5" />
        <path d="M78 33v6l4 2" stroke="#1e1b4b" strokeWidth="2" strokeLinecap="round" fill="none" />
        {/* Door & Windows */}
        <rect x="65" y="102" width="26" height="44" rx="13" fill="#7c5cff" />
        <rect x="28" y="76" width="24" height="22" rx="6" fill="#dbeafe" stroke="#93c5fd" strokeWidth="1.5" />
        <rect x="104" y="76" width="24" height="22" rx="6" fill="#fce7f3" stroke="#f9a8d4" strokeWidth="1.5" />
        <rect x="28" y="108" width="24" height="20" rx="6" fill="#ede9fe" />
        <rect x="104" y="108" width="24" height="20" rx="6" fill="#dcfce7" />
      </g>

      {/* Left Student Character (Primary boy with backpack & book) */}
      <g transform="translate(46, 118)">
        <ellipse cx="42" cy="116" rx="34" ry="8" fill="#7c5cff" opacity="0.16" />
        <rect x="18" y="56" width="48" height="52" rx="18" fill="#7c5cff" />
        <rect x="27" y="64" width="30" height="26" rx="8" fill="#ede9fe" />
        <circle cx="42" cy="34" r="24" fill="#fbd3b6" />
        <path d="M18 32c2-16 14-24 24-24 14 0 24 8 24 24-6-6-16-8-24-8s-18 2-24 8z" fill="#1e1b4b" />
        <circle cx="34" cy="36" r="2.6" fill="#1e1b4b" />
        <circle cx="50" cy="36" r="2.6" fill="#1e1b4b" />
        <path d="M36 45q6 5 12 0" stroke="#9a3412" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        {/* Open book */}
        <rect x="54" y="62" width="24" height="18" rx="4" fill="#ffffff" stroke="#7c5cff" strokeWidth="2" />
        <path d="M66 64v14" stroke="#a78bfa" strokeWidth="1.5" />
      </g>

      {/* Right Student Character (Girl with tablet/graduation vibe) */}
      <g transform="translate(290, 116)">
        <ellipse cx="42" cy="118" rx="34" ry="8" fill="#7c5cff" opacity="0.16" />
        <rect x="18" y="56" width="48" height="54" rx="18" fill="#ec4899" />
        <path d="M16 56c4-22 12-40 26-40s22 18 26 40z" fill="#ffffff" opacity="0.22" />
        <circle cx="42" cy="34" r="24" fill="#fbd3b6" />
        <path d="M16 36c0-18 12-28 26-28s26 10 26 28c-5-8-14-12-26-12s-21 4-26 12z" fill="#312e81" />
        <circle cx="34" cy="36" r="2.6" fill="#1e1b4b" />
        <circle cx="50" cy="36" r="2.6" fill="#1e1b4b" />
        <path d="M36 45q6 5 12 0" stroke="#9a3412" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        {/* Trophy star */}
        <circle cx="14" cy="68" r="12" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
        <path d="M14 61l2 4.5 5 .7-3.6 3.5.9 5-4.3-2.3-4.3 2.3.9-5-3.6-3.5 5-.7z" fill="#f59e0b" />
      </g>
    </svg>
  );
}

export function SectionIllustration({ section = 'primary' }) {
  if (section === 'primary') {
    return (
      <svg viewBox="0 0 120 72" width="110" height="66" aria-hidden="true">
        <rect x="8" y="14" width="42" height="46" rx="14" fill="#ffffff" stroke="#fbcfe8" strokeWidth="2" />
        <circle cx="29" cy="32" r="11" fill="#fbd3b6" />
        <path d="M18 31c1-8 6-12 11-12s10 4 11 12c-3-3-7-4-11-4s-8 1-11 4z" fill="#1e1b4b" />
        <circle cx="25" cy="33" r="1.5" fill="#1e1b4b" />
        <circle cx="33" cy="33" r="1.5" fill="#1e1b4b" />
        <path d="M25 38q4 3 8 0" stroke="#9a3412" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        <circle cx="74" cy="28" r="16" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
        <path d="M74 18l3 6.2 6.8 1-4.9 4.8 1.2 6.8-6.1-3.2-6.1 3.2 1.2-6.8-4.9-4.8 6.8-1z" fill="#f59e0b" />
        <rect x="64" y="48" width="44" height="14" rx="7" fill="#7c5cff" />
        <path d="M72 55h28" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (section === 'middle') {
    return (
      <svg viewBox="0 0 120 72" width="110" height="66" aria-hidden="true">
        <rect x="10" y="14" width="56" height="40" rx="10" fill="#ffffff" stroke="#c7d2fe" strokeWidth="2" />
        <rect x="18" y="22" width="40" height="24" rx="4" fill="#ede9fe" />
        <path d="M26 36l6-6 5 4 9-8" stroke="#7c5cff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <rect x="4" y="54" width="68" height="6" rx="3" fill="#312e81" />
        <circle cx="92" cy="36" r="18" fill="#dbeafe" stroke="#60a5fa" strokeWidth="2" />
        <path d="M76 36h32M92 18a14 14 0 0 1 0 36 14 14 0 0 1 0-36z" stroke="#3b82f6" strokeWidth="1.8" fill="none" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 72" width="110" height="66" aria-hidden="true">
      <path d="M58 14 14 32l44 18 44-18-44-18Z" fill="#7c5cff" />
      <path d="M32 39v14c0 5 11.6 9 26 9s26-4 26-9V39" fill="#1e1b4b" />
      <circle cx="102" cy="48" r="4" fill="#f59e0b" />
      <path d="M102 32v14" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="74" y="10" width="38" height="22" rx="8" fill="#ffffff" stroke="#bbf7d0" strokeWidth="2" />
      <path d="M82 24l5-6 6 4 10-8" stroke="#16a34a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

export function SubjectArtwork({ slug = 'mathematics', size = 28 }) {
  const iconMap = {
    mathematics: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" strokeWidth="1.8" />
        <path d="M7 8h4M9 6v4M14 9h3M7 16l4-4M11 16l-4-4M14 15h3M14 17h3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </>
    ),
    science: (
      <>
        <path d="M9 3h6M10 3v5l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M7 14h10" stroke="currentColor" strokeWidth="1.6" />
      </>
    ),
    english: (
      <>
        <path d="M2 5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v15a1 1 0 0 0-1-1H4a2 2 0 0 1-2-2V5Z" stroke="currentColor" strokeWidth="1.8" />
        <path d="M22 5a2 2 0 0 0-2-2h-6a2 2 0 0 0-2 2v15a1 1 0 0 1 1-1h7a2 2 0 0 0 2-2V5Z" stroke="currentColor" strokeWidth="1.8" />
      </>
    ),
    urdu: (
      <>
        <path d="M12 19l7-7 3 3-7 7-4 1 1-4z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="10.5" cy="10.5" r="1.5" fill="currentColor" />
      </>
    ),
    computer: (
      <>
        <rect x="3" y="4" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="1.8" />
        <path d="M8 20h8M12 16v4M8 9l2 2-2 2M13 13h3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
    'social-studies': (
      <>
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
        <path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z" stroke="currentColor" strokeWidth="1.8" />
      </>
    ),
    islamiyat: (
      <>
        <path d="M12 3a7 7 0 0 0 7 7 6 6 0 1 1-7-7Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M18 4v4M16 6h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </>
    ),
    'general-knowledge': (
      <>
        <path d="M9 18h6M10 21h4M15 14c1-.9 2-2.2 2-4a5 5 0 1 0-10 0c0 1.8 1 3.1 2 4l.5 2h5l.5-2Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
    physics: (
      <>
        <circle cx="12" cy="12" r="2" fill="currentColor" />
        <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(35 12 12)" stroke="currentColor" strokeWidth="1.6" />
        <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-35 12 12)" stroke="currentColor" strokeWidth="1.6" />
      </>
    ),
    chemistry: (
      <>
        <path d="M9 3h6M10 3v6l-5 8a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-8V3" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="10" cy="15" r="1.2" fill="currentColor" />
        <circle cx="14" cy="16" r="1.2" fill="currentColor" />
      </>
    ),
  };

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {iconMap[slug] || iconMap.mathematics}
    </svg>
  );
}

export function BadgeIllustration({ earned = true }) {
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="28" r="20" fill={earned ? '#fef3c7' : '#f3f0ff'} stroke={earned ? '#f59e0b' : '#c4b5fd'} strokeWidth="2.5" />
      <path d="M22 44l-4 14 14-6 14 6-4-14" fill={earned ? '#7c5cff' : '#ddd6fe'} />
      <path
        d="M32 16l3.4 6.9 7.6 1.1-5.5 5.4 1.3 7.6L32 33.4 25.2 37l1.3-7.6L21 24l7.6-1.1z"
        fill={earned ? '#f59e0b' : '#a78bfa'}
        opacity={earned ? 1 : 0.55}
      />
    </svg>
  );
}

export function EmptyIllustration() {
  return (
    <svg width="96" height="84" viewBox="0 0 96 84" aria-hidden="true">
      <rect x="14" y="14" width="68" height="52" rx="16" fill="#f3f0ff" stroke="#ddd6fe" strokeWidth="2" />
      <circle cx="44" cy="38" r="12" fill="#ffffff" stroke="#7c5cff" strokeWidth="2.5" />
      <path d="M53 47l10 10" stroke="#7c5cff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="72" cy="22" r="4" fill="#a78bfa" />
    </svg>
  );
}

/* ---------------------------------------------------------------------------
 * Homepage hero scene — school campus with two BrightPath students.
 * Wide 16:9 vector scene matching the approved pastel-purple key art.
 * ------------------------------------------------------------------------- */
export function HeroScene() {
  return (
    <svg
      viewBox="0 64 640 336"
      className="hero-scene-svg"
      preserveAspectRatio="xMidYMax meet"
      role="img"
      aria-label="Two BrightPath School students smiling in front of the school campus"
    >
      <defs>
        <linearGradient id="hsSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ece7ff" />
          <stop offset="100%" stopColor="#faf8ff" />
        </linearGradient>
        <linearGradient id="hsWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fdf3e4" />
          <stop offset="100%" stopColor="#f6e3c9" />
        </linearGradient>
        <linearGradient id="hsRoof" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8b6bd8" />
          <stop offset="100%" stopColor="#6d4fc4" />
        </linearGradient>
        <linearGradient id="hsShirt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#eef1fb" />
        </linearGradient>
        <clipPath id="hsClip">
          <rect x="0" y="64" width="640" height="336" rx="28" />
        </clipPath>
      </defs>

      <g clipPath="url(#hsClip)">
        <rect width="640" height="400" fill="url(#hsSky)" />

        {/* soft clouds */}
        <g fill="#ffffff" opacity="0.75">
          <ellipse cx="110" cy="62" rx="52" ry="24" />
          <ellipse cx="150" cy="58" rx="36" ry="20" />
          <ellipse cx="520" cy="48" rx="58" ry="24" />
          <ellipse cx="470" cy="54" rx="34" ry="18" />
        </g>

        {/* distant campus silhouette */}
        <g opacity="0.5">
          <rect x="40" y="150" width="90" height="120" rx="8" fill="#d9cffb" />
          <rect x="520" y="160" width="90" height="110" rx="8" fill="#d9cffb" />
        </g>

        {/* main school building */}
        <g transform="translate(176, 96)">
          <rect x="0" y="52" width="288" height="176" rx="10" fill="url(#hsWall)" stroke="#e6cfae" strokeWidth="2" />
          <polygon points="144,8 -8,58 296,58" fill="url(#hsRoof)" />
          <rect x="126" y="-14" width="36" height="26" rx="6" fill="#4c3a9e" />
          <rect x="140" y="-34" width="4" height="22" fill="#4c3a9e" />
          <path d="M144 -34h26l-8 8 8 8h-26z" fill="#f05a7e" />
          <circle cx="144" cy="36" r="15" fill="#fffdf8" stroke="#5b43b0" strokeWidth="3" />
          <path d="M144 28v9l6 4" stroke="#312e81" strokeWidth="2.6" strokeLinecap="round" fill="none" />

          {/* window rows */}
          {[0, 1].map((row) =>
            [0, 1, 2, 3, 4, 5].map((col) => {
              const skip = row === 1 && (col === 2 || col === 3);
              if (skip) return null;
              return (
                <rect
                  key={`${row}-${col}`}
                  x={22 + col * 42}
                  y={78 + row * 58}
                  width="30"
                  height="38"
                  rx="7"
                  fill="#dbeafe"
                  stroke="#b9d3f7"
                  strokeWidth="2"
                />
              );
            })
          )}
          {/* main doorway */}
          <path d="M110 228v-52a34 34 0 0 1 68 0v52z" fill="#5b43b0" />
          <path d="M144 176v52" stroke="#8b6bd8" strokeWidth="3" />
          <rect x="96" y="226" width="96" height="8" rx="4" fill="#e6cfae" />
        </g>

        {/* ground */}
        <path d="M0 300h640v100H0z" fill="#eef6e9" />
        <path d="M0 300c120-22 220 14 330 0s190-26 310-4v104H0z" fill="#e2f0da" />

        {/* trees */}
        {[60, 120, 540, 598].map((x, i) => (
          <g key={x} transform={`translate(${x}, ${268 - (i % 2) * 14})`}>
            <rect x="-5" y="26" width="10" height="34" rx="5" fill="#a9825c" />
            <circle cx="0" cy="12" r="28" fill="#79c47f" />
            <circle cx="-16" cy="24" r="19" fill="#8fd291" />
            <circle cx="16" cy="24" r="19" fill="#68b872" />
          </g>
        ))}

        {/* --- Student: boy (left) --- */}
        <g transform="translate(228, 142)">
          <ellipse cx="54" cy="256" rx="62" ry="12" fill="#5b43b0" opacity="0.12" />
          {/* backpack */}
          <rect x="-4" y="92" width="40" height="86" rx="18" fill="#3c53c7" />
          {/* body */}
          <path d="M14 96h80a26 26 0 0 1 26 26v116H-12V122A26 26 0 0 1 14 96z" fill="url(#hsShirt)" />
          <path d="M54 96l-16 10 16 22 16-22z" fill="#eaeefb" />
          {/* tie */}
          <path d="M54 106l-9 8 9 46 9-46z" fill="#2f44b0" />
          {/* collar */}
          <path d="M38 94l16 14 16-14-6-6H44z" fill="#ffffff" />
          {/* trousers */}
          <path d="M-12 238h132v34a10 10 0 0 1-10 10H-2a10 10 0 0 1-10-10z" fill="#2f3a86" />
          {/* arm holding books */}
          <path d="M112 128c16 16 18 42 10 58l-26-10c6-14 6-30-2-40z" fill="url(#hsShirt)" />
          <circle cx="100" cy="190" r="15" fill="#f2c39b" />
          {/* books */}
          <g transform="translate(78, 150) rotate(-8)">
            <rect x="0" y="0" width="64" height="18" rx="4" fill="#3b82f6" />
            <rect x="2" y="18" width="64" height="18" rx="4" fill="#f5b942" />
            <rect x="0" y="36" width="64" height="18" rx="4" fill="#ef6c8e" />
            <path d="M8 6h48M10 24h48M8 42h48" stroke="#ffffff" strokeWidth="2" opacity="0.6" strokeLinecap="round" />
          </g>
          {/* thumbs-up arm */}
          <path d="M-4 128c-16 14-20 40-12 56l26-10c-6-14-6-30 2-40z" fill="url(#hsShirt)" />
          <g transform="translate(-14, 168)">
            <circle cx="12" cy="16" r="16" fill="#f2c39b" />
            <rect x="6" y="-4" width="11" height="20" rx="5.5" fill="#f2c39b" />
          </g>
          {/* head */}
          <circle cx="54" cy="52" r="42" fill="#f6cfa8" />
          <path d="M14 48c0-30 18-44 40-44s40 14 40 44c-6-16-20-22-40-22s-34 6-40 22z" fill="#3b2a1d" />
          <path d="M20 40c6-22 22-32 34-32 16 0 30 10 34 30-8-16-22-20-34-20-10 0-26 6-34 22z" fill="#4a3526" />
          <ellipse cx="38" cy="54" rx="7.5" ry="8.5" fill="#ffffff" />
          <ellipse cx="70" cy="54" rx="7.5" ry="8.5" fill="#ffffff" />
          <circle cx="39" cy="55" r="4.6" fill="#2b2016" />
          <circle cx="71" cy="55" r="4.6" fill="#2b2016" />
          <circle cx="40.6" cy="53" r="1.6" fill="#ffffff" />
          <circle cx="72.6" cy="53" r="1.6" fill="#ffffff" />
          <path d="M28 40q10-7 20-2M62 38q10-5 20 2" stroke="#3b2a1d" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M40 74q14 13 28 0" stroke="#a1432f" strokeWidth="4" strokeLinecap="round" fill="none" />
          <ellipse cx="22" cy="64" rx="7" ry="5" fill="#f3a08f" opacity="0.55" />
          <ellipse cx="86" cy="64" rx="7" ry="5" fill="#f3a08f" opacity="0.55" />
        </g>

        {/* --- Student: girl (right) --- */}
        <g transform="translate(372, 150)">
          <ellipse cx="54" cy="248" rx="62" ry="12" fill="#5b43b0" opacity="0.12" />
          {/* hair back */}
          <path d="M4 44c0-34 22-52 50-52s50 18 50 52v96c0 16-12 22-24 18-6-28-10-52-26-52s-20 24-26 52c-12 4-24-2-24-18z" fill="#5b3a26" />
          {/* backpack */}
          <rect x="74" y="92" width="38" height="82" rx="18" fill="#7c5cff" />
          {/* body */}
          <path d="M14 96h80a26 26 0 0 1 26 26v112H-12V122A26 26 0 0 1 14 96z" fill="url(#hsShirt)" />
          <path d="M38 94l16 14 16-14-6-6H44z" fill="#ffffff" />
          <path d="M54 108l-8 7 8 20 8-20z" fill="#7c5cff" />
          {/* pinafore */}
          <path d="M-12 198h132v40a10 10 0 0 1-10 10H-2a10 10 0 0 1-10-10z" fill="#5b43b0" />
          {/* arm + books */}
          <path d="M-4 128c-16 16-18 42-10 58l26-10c-6-14-6-30 2-40z" fill="url(#hsShirt)" />
          <circle cx="8" cy="188" r="15" fill="#f6cfa8" />
          <g transform="translate(-16, 150) rotate(7)">
            <rect x="0" y="0" width="62" height="18" rx="4" fill="#a78bfa" />
            <rect x="0" y="18" width="62" height="18" rx="4" fill="#7c5cff" />
            <path d="M8 6h46M8 24h46" stroke="#ffffff" strokeWidth="2" opacity="0.6" strokeLinecap="round" />
          </g>
          <path d="M112 128c16 14 20 40 12 56l-26-10c6-14 6-30-2-40z" fill="url(#hsShirt)" />
          <circle cx="104" cy="186" r="15" fill="#f6cfa8" />
          {/* head */}
          <circle cx="54" cy="52" r="42" fill="#f8d3ad" />
          <path d="M10 46c0-28 20-42 44-42s44 14 44 42c-8-18-24-24-44-24s-36 6-44 24z" fill="#5b3a26" />
          <path d="M12 30h84" stroke="#3c56d6" strokeWidth="8" strokeLinecap="round" fill="none" />
          <ellipse cx="38" cy="54" rx="7.5" ry="8.5" fill="#ffffff" />
          <ellipse cx="70" cy="54" rx="7.5" ry="8.5" fill="#ffffff" />
          <circle cx="39" cy="55" r="4.6" fill="#3a2a1c" />
          <circle cx="71" cy="55" r="4.6" fill="#3a2a1c" />
          <circle cx="40.6" cy="53" r="1.6" fill="#ffffff" />
          <circle cx="72.6" cy="53" r="1.6" fill="#ffffff" />
          <path d="M28 40q10-7 20-2M62 38q10-5 20 2" stroke="#4a2f1e" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M40 74q14 13 28 0" stroke="#a1432f" strokeWidth="4" strokeLinecap="round" fill="none" />
          <ellipse cx="22" cy="64" rx="7" ry="5" fill="#f3a08f" opacity="0.55" />
          <ellipse cx="86" cy="64" rx="7" ry="5" fill="#f3a08f" opacity="0.55" />
        </g>

        {/* floating sparkles */}
        <g>
          <path d="M520 118l5 11 11 5-11 5-5 11-5-11-11-5 11-5z" fill="#fbbf24" />
          <path d="M136 112l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#fbbf24" />
          <path d="M576 196l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#7c5cff" />
        </g>
      </g>
    </svg>
  );
}

/* Small per-section character used on the academic programme cards. */
export function ProgramKid({ section = 'primary' }) {
  if (section === 'primary') {
    return (
      <svg viewBox="0 0 150 140" className="program-kid" aria-hidden="true">
        <ellipse cx="78" cy="128" rx="54" ry="9" fill="#d98b6a" opacity="0.18" />
        <g transform="translate(34, 28)">
          <path d="M14 56h50a18 18 0 0 1 18 18v38H-4V74a18 18 0 0 1 18-18z" fill="#ffffff" />
          <path d="M-4 104h86v16a8 8 0 0 1-8 8H4a8 8 0 0 1-8-8z" fill="#3c53c7" />
          <path d="M39 56l-6 6 6 28 6-28z" fill="#3c53c7" />
          <circle cx="39" cy="28" r="27" fill="#f6cfa8" />
          <path d="M13 24c0-18 12-27 26-27s26 9 26 27c-5-10-14-14-26-14s-21 4-26 14z" fill="#3b2a1d" />
          <circle cx="29" cy="30" r="3.4" fill="#2b2016" />
          <circle cx="49" cy="30" r="3.4" fill="#2b2016" />
          <path d="M31 41q8 7 16 0" stroke="#a1432f" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <ellipse cx="18" cy="36" rx="5" ry="3.5" fill="#f3a08f" opacity="0.6" />
          <ellipse cx="60" cy="36" rx="5" ry="3.5" fill="#f3a08f" opacity="0.6" />
        </g>
        {/* open storybook */}
        <g transform="translate(26, 86)">
          <path d="M0 6c16-8 30-8 48 0v30c-18-7-32-7-48 0z" fill="#ffffff" stroke="#c9b6f5" strokeWidth="2.5" />
          <path d="M48 6c16-8 30-8 48 0v30c-18-7-32-7-48 0z" fill="#f4efff" stroke="#c9b6f5" strokeWidth="2.5" />
          <path d="M48 6v30" stroke="#a78bfa" strokeWidth="2.5" />
        </g>
        {/* stacked blocks */}
        <g transform="translate(108, 84)">
          <rect x="0" y="22" width="30" height="24" rx="6" fill="#f5b942" />
          <rect x="4" y="-2" width="24" height="22" rx="6" fill="#ef6c8e" />
          <text x="15" y="39" textAnchor="middle" fontSize="13" fontWeight="700" fill="#ffffff">A</text>
          <text x="16" y="14" textAnchor="middle" fontSize="12" fontWeight="700" fill="#ffffff">B</text>
        </g>
      </svg>
    );
  }
  if (section === 'middle') {
    return (
      <svg viewBox="0 0 150 140" className="program-kid" aria-hidden="true">
        <ellipse cx="74" cy="128" rx="54" ry="9" fill="#5b43b0" opacity="0.12" />
        <g transform="translate(32, 22)">
          <path d="M4 36c0-24 15-36 35-36s35 12 35 36v60c0 10-8 14-16 11-4-18-7-34-19-34s-15 16-19 34c-8 3-16-1-16-11z" fill="#5b3a26" />
          <path d="M14 60h50a18 18 0 0 1 18 18v40H-4V78a18 18 0 0 1 18-18z" fill="#ffffff" />
          <path d="M-4 104h86v18a8 8 0 0 1-8 8H4a8 8 0 0 1-8-8z" fill="#5b43b0" />
          <path d="M39 60l-5 5 5 18 5-18z" fill="#7c5cff" />
          <circle cx="39" cy="30" r="27" fill="#f8d3ad" />
          <path d="M11 26c0-18 13-27 28-27s28 9 28 27c-6-11-16-15-28-15s-22 4-28 15z" fill="#5b3a26" />
          <path d="M12 18h54" stroke="#3c56d6" strokeWidth="6" strokeLinecap="round" fill="none" />
          <circle cx="29" cy="32" r="3.4" fill="#3a2a1c" />
          <circle cx="49" cy="32" r="3.4" fill="#3a2a1c" />
          <path d="M31 43q8 7 16 0" stroke="#a1432f" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <ellipse cx="18" cy="38" rx="5" ry="3.5" fill="#f3a08f" opacity="0.6" />
          <ellipse cx="60" cy="38" rx="5" ry="3.5" fill="#f3a08f" opacity="0.6" />
        </g>
        <g transform="translate(16, 92)">
          <path d="M0 8c18-9 34-9 52 0v28c-18-8-34-8-52 0z" fill="#ffffff" stroke="#9fc0f5" strokeWidth="2.5" />
          <path d="M26 10v26" stroke="#60a5fa" strokeWidth="2.5" />
          <path d="M8 18h14M8 25h14M32 18h14M32 25h14" stroke="#c7ddfb" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        <g transform="translate(112, 26)" opacity="0.9">
          <circle cx="16" cy="16" r="5" fill="#7c5cff" />
          <ellipse cx="16" cy="16" rx="16" ry="6.5" stroke="#7c5cff" strokeWidth="2" fill="none" />
          <ellipse cx="16" cy="16" rx="16" ry="6.5" stroke="#7c5cff" strokeWidth="2" fill="none" transform="rotate(60 16 16)" />
          <ellipse cx="16" cy="16" rx="16" ry="6.5" stroke="#7c5cff" strokeWidth="2" fill="none" transform="rotate(120 16 16)" />
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 150 140" className="program-kid" aria-hidden="true">
      <ellipse cx="74" cy="128" rx="54" ry="9" fill="#312e81" opacity="0.12" />
      <g transform="translate(32, 24)">
        <path d="M14 58h50a18 18 0 0 1 18 18v42H-4V76a18 18 0 0 1 18-18z" fill="#ffffff" />
        <path d="M-4 104h86v18a8 8 0 0 1-8 8H4a8 8 0 0 1-8-8z" fill="#2f3a86" />
        <path d="M39 58l-6 6 6 26 6-26z" fill="#2f44b0" />
        <circle cx="39" cy="28" r="27" fill="#f2c39b" />
        <path d="M13 24c0-18 12-27 26-27s26 9 26 27c-5-10-14-14-26-14s-21 4-26 14z" fill="#2b2016" />
        <circle cx="29" cy="30" r="3.4" fill="#2b2016" />
        <circle cx="49" cy="30" r="3.4" fill="#2b2016" />
        <path d="M31 41q8 7 16 0" stroke="#a1432f" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      </g>
      {/* laptop */}
      <g transform="translate(22, 92)">
        <rect x="8" y="0" width="58" height="36" rx="5" fill="#eef1fb" stroke="#b9c2e8" strokeWidth="2.5" />
        <rect x="14" y="6" width="46" height="24" rx="3" fill="#5b43b0" />
        <path d="M0 38h82l-6 8H6z" fill="#cfd6ef" />
      </g>
      {/* graduation cap */}
      <g transform="translate(96, 12)">
        <path d="M26 4 2 14l24 10 24-10z" fill="#312e81" />
        <path d="M12 20v10c0 4 6 7 14 7s14-3 14-7V20" fill="#4338ca" />
        <path d="M50 14v14" stroke="#312e81" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="50" cy="30" r="3.5" fill="#fbbf24" />
      </g>
    </svg>
  );
}

/* Campus photo-style card used in the "Legacy of Excellence" row. */
export function CampusScene() {
  return (
    <svg viewBox="0 0 420 240" preserveAspectRatio="xMidYMid slice" className="campus-scene" role="img" aria-label="BrightPath School campus building">
      <defs>
        <linearGradient id="csSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#bfe3fb" />
          <stop offset="100%" stopColor="#e8f6fe" />
        </linearGradient>
        <linearGradient id="csWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fdf3e4" />
          <stop offset="100%" stopColor="#f3dfc3" />
        </linearGradient>
        <clipPath id="csClip"><rect width="420" height="240" rx="18" /></clipPath>
      </defs>
      <g clipPath="url(#csClip)">
        <rect width="420" height="240" fill="url(#csSky)" />
        <g fill="#ffffff" opacity="0.8">
          <ellipse cx="78" cy="40" rx="38" ry="16" />
          <ellipse cx="330" cy="34" rx="44" ry="17" />
        </g>
        <rect x="56" y="74" width="308" height="122" rx="8" fill="url(#csWall)" stroke="#e0c9a6" strokeWidth="2" />
        <rect x="44" y="64" width="332" height="16" rx="6" fill="#8b6bd8" />
        <rect x="196" y="30" width="6" height="34" fill="#8b6bd8" />
        <path d="M202 30h26l-8 8 8 8h-26z" fill="#f05a7e" />
        {[0, 1].map((r) =>
          [0, 1, 2, 3, 4, 5, 6].map((c) => (
            <rect key={`${r}-${c}`} x={72 + c * 42} y={92 + r * 48} width="28" height="32" rx="5" fill="#cfe6fb" stroke="#a9cdf0" strokeWidth="1.6" />
          ))
        )}
        <path d="M186 196v-36a24 24 0 0 1 48 0v36z" fill="#5b43b0" />
        <path d="M0 196h420v44H0z" fill="#86c98c" />
        <path d="M0 196c120-14 200 10 420-2v46H0z" fill="#6fbd78" />
        <rect x="178" y="196" width="64" height="44" fill="#d9cdb6" />
        {[26, 392].map((x, i) => (
          <g key={x} transform={`translate(${x}, ${160 + i * 4})`}>
            <rect x="-5" y="22" width="10" height="30" rx="5" fill="#8a6a46" />
            <circle cx="0" cy="8" r="24" fill="#5aa862" />
            <circle cx="-13" cy="20" r="16" fill="#6fbd78" />
            <circle cx="13" cy="20" r="16" fill="#4f9c58" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/* Rounded avatar portraits for the parent testimonials. When a name is
   supplied we render an elegant monogram instead, so the portrait always
   matches the person quoted (the demo photos are all the same family). */
export function ParentAvatar({ variant = 0, name = '' }) {
  const initials = name
    ? name
        .replace(/^(mr|mrs|ms|dr|prof)\.?\s+/i, '')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0])
        .join('')
        .toUpperCase()
    : '';

  if (initials) {
    return (
      <span
        className={`parent-avatar parent-avatar-initials tone-${variant % 3}`}
        aria-hidden="true"
      >
        {initials}
      </span>
    );
  }

  return <img src={`/images/parent-${variant % 3}.jpg`} alt="" className="parent-avatar" width="60" height="60" loading="lazy" />;
}
