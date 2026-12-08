import focusDark from '../../assets/illustrations/focus_dark.png'
import focusLight from '../../assets/illustrations/focus_light.png'
import shortBreakDark from '../../assets/illustrations/short_break_dark.png'
import shortBreakLight from '../../assets/illustrations/short_break_light.png'
import { useResolvedTheme } from '../ui/theme'
import type { Phase } from './engine'

/** Ilustrasi per fase (komponen "Ilustrasi Fase", area 160×128). */
export function PhaseIllustration({ phase, className }: { phase: Phase; className?: string }) {
  const dark = useResolvedTheme() === 'dark'

  if (phase === 'longBreak') return <LongBreakArt className={className} />

  const isFocus = phase === 'focus'
  const src = isFocus ? (dark ? focusDark : focusLight) : dark ? shortBreakDark : shortBreakLight

  return (
    <div className={`flex h-32 w-40 items-center justify-center ${className ?? ''}`}>
      <img
        src={src}
        alt=""
        decoding="async"
        width={isFocus ? 120 : 160}
        height={isFocus ? 128 : 80}
        className={isFocus ? 'h-32 w-[120px] object-contain' : 'h-20 w-40 object-contain'}
      />
    </div>
  )
}

/** Istirahat panjang: buku tertutup dan cangkir hangat (vektor dari desain). */
function LongBreakArt({ className }: { className?: string }) {
  const stroke = 'var(--color-primary)'
  const fill = 'var(--color-surface)'
  return (
    <svg
      className={className}
      width="160"
      height="128"
      viewBox="0 0 160 128"
      fill="none"
      aria-hidden="true"
    >
      {/* Garis meja */}
      <path d="M20.75 96.75H140.75" stroke="var(--color-hairline)" strokeWidth="1.5" strokeLinecap="round" />
      {/* Buku tertutup */}
      <g transform="translate(28 72)">
        <path d="M0 10L42 0L58 12L16 24L0 10Z" fill={fill} />
        <path
          d="M0 10L0 18L16 24M58 12L58 18L16 24M0 10L42 0L58 12L16 24L0 10Z"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </g>
      {/* Gagang cangkir */}
      <path d="M123 65.75C132 65.75 132 82.75 121 82.75" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
      {/* Cangkir */}
      <path
        d="M96 58L124 58L120 92C120 95 115 96 110 96C105 96 100 95 100 92L96 58Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Uap */}
      <path
        d="M103.9 50C99.9 42 107.9 36 103.9 28M113.9 48C109.9 40 117.9 34 113.9 26"
        stroke="var(--color-secondary)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}
