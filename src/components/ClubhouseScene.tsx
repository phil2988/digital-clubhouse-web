import type { Ref } from 'react'
import { PIN, TEE } from './course'

const PINT = 'M-27 -112 H27 L20 0 H-20 Z'

/** A glass of beer. It stands on the point x, y. */
export function Pint({ x, y, scale = 1, dark = false }: { x: number; y: number; scale?: number; dark?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="8" cy="1" rx="30" ry="5" fill="#000" opacity="0.25" />
      <path d={PINT} fill={dark ? '#5a2a12' : '#e8a52c'} />
      <path d="M8 -112 H27 L20 0 H6 Z" fill={dark ? '#3a1808' : '#c67f16'} opacity="0.6" />
      <path d="M-28 -106 Q-31 -122 -17 -122 Q-8 -132 3 -124 Q16 -131 21 -121 Q31 -119 28 -104 L27 -92 Q18 -86 9 -92 Q-3 -84 -13 -92 Q-21 -88 -27 -93 Z" fill="#fff6e0" />
      <path d="M-19 -84 L-15 -10" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.45" />
      <path d="M-20 -5 H20" stroke="#fff" strokeWidth="5" opacity="0.35" />
    </g>
  )
}

const CRISPS = [
  [-42, -50, -20], [-18, -60, 15], [10, -64, -12], [36, -54, 24], [-30, -68, 30], [0, -78, -25], [24, -72, 10], [-8, -52, 5], [48, -46, -8],
]

/** A bowl of crisps. It stands on the point x, y. */
export function SnackBowl({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="8" cy="1" rx="50" ry="6" fill="#000" opacity="0.25" />
      {CRISPS.map(([cx, cy, turn], i) => (
        <g key={i} transform={`translate(${cx} ${cy}) rotate(${turn})`}>
          <ellipse rx="19" ry="12" fill={i % 2 ? '#f2c04e' : '#e3a534'} />
          <path d="M-11 -2 Q0 6 11 -2" fill="none" stroke="#b97a1d" strokeWidth="2.5" />
        </g>
      ))}
      <path d="M-68 -44 H68 Q62 0 28 0 H-28 Q-62 0 -68 -44 Z" fill="#a83a2a" />
      <path d="M20 -44 H68 Q62 0 28 0 H6 Q22 -16 20 -44 Z" fill="#7f2519" />
      <path d="M-68 -44 H68" stroke="#d9604c" strokeWidth="5" strokeLinecap="round" />
    </g>
  )
}

function BeerTaps({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="10" cy="1" rx="62" ry="6" fill="#000" opacity="0.25" />
      <path d="M-14 0 V-62 H14 V0 Z" fill="#c99a45" />
      <path d="M4 0 V-62 H14 V0 Z" fill="#94692a" />
      <rect x="-24" y="-8" width="48" height="8" rx="3" fill="#dcb364" />
      <rect x="-74" y="-82" width="148" height="24" rx="12" fill="#d8ac58" />
      <rect x="-74" y="-70" width="148" height="12" rx="6" fill="#a97c34" />
      {[-48, 0, 48].map((tap) => (
        <g key={tap} transform={`translate(${tap} 0)`}>
          <path d="M-5 -60 H5 V-42 L2 -34 H-2 L-5 -42 Z" fill="#e9cd90" />
          <path d="M-5 -82 L-8 -116 H8 L5 -82 Z" fill="#23160f" />
          <circle cy="-124" r="13" fill="#fbfaf5" />
          <path d="M4 -136 A13 13 0 0 1 -6 -112 A15 15 0 0 0 4 -136 Z" fill="#cfd2c8" />
        </g>
      ))}
    </g>
  )
}

function Tree({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-4 0 V-40 H4 V0 Z" fill="#4b3322" />
      <path d="M0 -118 Q34 -112 32 -82 Q48 -58 26 -40 Q0 -26 -26 -40 Q-48 -58 -32 -82 Q-34 -112 0 -118 Z" fill="#2f6b45" />
      <path d="M0 -118 Q34 -112 32 -82 Q48 -58 26 -40 Q12 -32 0 -32 Q22 -70 0 -118 Z" fill="#1f5134" />
    </g>
  )
}

function Lamp({ x, length }: { x: number; length: number }) {
  return (
    <g transform={`translate(${x} ${length})`}>
      <path d="M-40 34 L-95 520 H95 L40 34 Z" fill="url(#lamplight)" />
      <path d={`M0 ${-length - 200} V0`} stroke="#120d0a" strokeWidth="4" />
      <path d="M-44 36 Q-42 -4 0 -6 Q42 -4 44 36 Z" fill="#c99a45" />
      <path d="M8 -6 Q42 -4 44 36 H20 Q24 6 8 -6 Z" fill="#8f6628" />
      <ellipse cy="36" rx="44" ry="7" fill="#fff0c2" />
    </g>
  )
}

interface Props {
  ballRef: Ref<SVGGElement>
  /** Text on the simulator screen. */
  readout: string
}

/** The inside of the clubhouse: a golf simulator, seen from behind the bar. */
export function ClubhouseScene({ ballRef, readout }: Props) {
  return (
    <svg className="scene" viewBox="0 0 1440 640" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5fa6c4" />
          <stop offset="1" stopColor="#fbdcae" />
        </linearGradient>
        <linearGradient id="fairway" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8cb657" />
          <stop offset="1" stopColor="#4c8d45" />
        </linearGradient>
        <linearGradient id="lamplight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd98a" stopOpacity="0.32" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="bartop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b8743c" />
          <stop offset="1" stopColor="#8a4f26" />
        </linearGradient>
        <clipPath id="screen">
          <rect x="712" y="62" width="636" height="362" rx="4" />
        </clipPath>
      </defs>

      {/* Wall, wood panels and floor */}
      <rect y="-400" width="1440" height="860" fill="#12402a" />
      <rect y="330" width="1440" height="122" fill="#4a2c1b" />
      <rect y="322" width="1440" height="10" fill="#7a4a2a" />
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i}>
          <rect x={i * 124 + 12} y="348" width="100" height="84" fill="#3c2315" />
          <path d={`M${i * 124 + 12} 432 V348 H${i * 124 + 112}`} fill="none" stroke="#6a3f24" strokeWidth="3" />
        </g>
      ))}
      <rect y="450" width="1440" height="90" fill="#2b1a11" />
      <path d="M0 452 H1440" stroke="#1a0f09" strokeWidth="6" />

      {/* Simulator */}
      <path d="M690 40 H1370 V452 H690 Z" fill="#0d1210" />
      <path d="M690 40 H1370 L1348 62 H712 Z" fill="#29332e" />
      <g clipPath="url(#screen)">
        <rect x="700" y="60" width="660" height="190" fill="url(#sky)" />
        <circle cx="850" cy="196" r="30" fill="#fff3d0" />
        <path d="M700 214 H1360 V260 H700 Z" fill="#3f86a3" />
        <path d="M790 222 H910 M812 232 H888" stroke="#fbe3b8" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
        <path d="M960 226 Q1040 180 1130 200 Q1230 168 1360 190 V270 H960 Z" fill="#7da58a" />
        <path d="M700 252 Q840 226 980 238 Q1160 220 1360 236 V430 H700 Z" fill="url(#fairway)" />
        <path d="M940 430 Q960 372 1030 340 L1150 340 Q1190 380 1180 430 Z" fill="#a3c765" opacity="0.6" />
        <Tree x={748} y={300} scale={1.1} />
        <Tree x={812} y={272} scale={0.65} />
        <Tree x={1310} y={318} scale={1.35} />
        <Tree x={1242} y={268} scale={0.6} />
        <ellipse cx="1080" cy="340" rx="178" ry="40" fill="#b7d977" />
        <path d="M850 372 Q880 350 925 362 Q960 372 940 388 Q890 402 858 392 Z" fill="#f1dca6" />
        <path d="M850 372 Q880 350 925 362 Q880 364 858 392 Z" fill="#cfae6c" />
        <ellipse cx={PIN.x} cy={PIN.y} rx="8" ry="3" fill="#1d3a22" />
        <path d={`M${PIN.x} ${PIN.y} V214`} stroke="#fffdf4" strokeWidth="4" />
        <path d={`M${PIN.x + 2} 214 Q${PIN.x + 26} 206 ${PIN.x + 54} 224 Q${PIN.x + 28} 232 ${PIN.x + 2} 246 Z`} fill="#d23b2a" />
        <rect x="1130" y="78" width="202" height="76" rx="8" fill="#0d1f17" opacity="0.88" />
        <text x="1148" y="104" fill="#cfe3d4" fontSize="19">To the pin</text>
        <text x="1148" y="140" fill="#fff" fontSize="33" fontWeight="700">{readout}</text>
      </g>
      <path d="M826 454 H1224 L1300 540 H750 Z" fill="#3c8a4e" />
      <path d="M1130 454 H1224 L1300 540 H1180 Z" fill="#2c6d3c" />
      <path d="M1025 502 V492" stroke="#f4e3c0" strokeWidth="5" />

      <Lamp x={640} length={52} />

      {/* The ball goes in front of the screen, but behind the bar */}
      <g ref={ballRef} transform={`translate(${TEE.x} ${TEE.y})`}>
        <circle r="9" fill="#fff" />
        <path d="M3 -8.500 A9 9 0 0 1 -5 7.500 A11 11 0 0 0 3 -8.500 Z" fill="#c9cec6" />
      </g>

      {/* Bar */}
      <rect y="562" width="1440" height="78" fill="#4a2816" />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={i * 186 + 14} y="584" width="158" height="80" fill="#3a1e10" stroke="#6b3d22" strokeWidth="3" />
      ))}
      <rect y="528" width="1440" height="34" fill="url(#bartop)" />
      <path d="M0 529 H1440" stroke="#dca066" strokeWidth="3" />
      <path d="M0 565 H1440" stroke="#22120a" strokeWidth="6" />
      <BeerTaps x={560} y={546} />
      <Pint x={690} y={548} />
      <Pint x={1262} y={546} dark />
      <Pint x={1326} y={552} />
      <SnackBowl x={1150} y={552} scale={0.9} />
    </svg>
  )
}
