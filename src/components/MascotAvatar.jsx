import React from 'react'

/** Otto — a wise owl who knows German bureaucracy inside out. Inline SVG so it
 *  scales crisply, needs no image assets, and works fully offline. */
export default function MascotAvatar({ size = 56, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label="Otto the owl"
    >
      {/* ear tufts */}
      <path d="M28 24 L33 8 L45 26 Z" fill="#6D4C41" />
      <path d="M72 24 L67 8 L55 26 Z" fill="#6D4C41" />

      {/* wings */}
      <ellipse cx="19" cy="58" rx="8" ry="17" fill="#6D4C41" />
      <ellipse cx="81" cy="58" rx="8" ry="17" fill="#6D4C41" />

      {/* body */}
      <ellipse cx="50" cy="56" rx="34" ry="37" fill="#8D6E63" />
      {/* belly */}
      <ellipse cx="50" cy="64" rx="23" ry="25" fill="#FBE9D0" />

      {/* eyes (white) */}
      <circle cx="38" cy="46" r="15" fill="#FFFFFF" />
      <circle cx="62" cy="46" r="15" fill="#FFFFFF" />
      {/* glasses */}
      <circle cx="38" cy="46" r="15" fill="none" stroke="#F2B705" strokeWidth="3" />
      <circle cx="62" cy="46" r="15" fill="none" stroke="#F2B705" strokeWidth="3" />
      <rect x="51" y="44" width="8" height="3" rx="1.5" fill="#F2B705" />
      {/* pupils */}
      <circle cx="41" cy="48" r="6" fill="#2A2A2A" />
      <circle cx="59" cy="48" r="6" fill="#2A2A2A" />
      <circle cx="43" cy="46" r="2" fill="#FFFFFF" />
      <circle cx="61" cy="46" r="2" fill="#FFFFFF" />

      {/* beak */}
      <path d="M50 53 L44 60 L56 60 Z" fill="#F59E0B" />

      {/* German-flag badge on belly */}
      <rect x="42" y="70" width="16" height="12" rx="2" fill="#000000" />
      <rect x="42" y="74" width="16" height="4" fill="#DD0000" />
      <rect x="42" y="78" width="16" height="4" fill="#FFCE00" />

      {/* feet */}
      <path d="M41 90 h7 M52 90 h7" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
