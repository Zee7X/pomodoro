import type { SVGProps } from 'react'

/** Ikon dari paket desain (design/assets/*.svg), diubah ke currentColor. */

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

function Svg({ size = 24, children, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  )
}

const line = {
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

export function LogoIcon({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="2" />
      <path
        d="M16 9v7l5 3"
        stroke="var(--color-focus)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export const SettingsIcon = (p: IconProps) => (
  <Svg {...p}>
    <path
      transform="translate(4.2 3)"
      d="M7.8 0L15.6 4.5L15.6 13.5L7.8 18L0 13.5L0 4.5L7.8 0ZM7.8 6C6.143 6 4.8 7.343 4.8 9C4.8 10.657 6.143 12 7.8 12C9.457 12 10.8 10.657 10.8 9C10.8 7.343 9.457 6 7.8 6Z"
      {...line}
    />
  </Svg>
)

export const StatsIcon = (p: IconProps) => (
  <Svg {...p}>
    <path transform="translate(4 6)" d="M0 13L16 13M3 10L3 5M8 10L8 0M13 10L13 3" {...line} strokeWidth={2} />
  </Svg>
)

export const ThemeIcon = (p: IconProps) => (
  <Svg {...p}>
    <path
      transform="translate(4 4)"
      d="M8 0C3.582 0 0 3.582 0 8C0 12.418 3.582 16 8 16C12.418 16 16 12.418 16 8C16 3.582 12.418 0 8 0ZM8 2L8 14C4.686 14 2 11.314 2 8C2 4.686 4.686 2 8 2Z"
      {...line}
    />
  </Svg>
)

export const MiniTimerIcon = (p: IconProps) => (
  <Svg {...p}>
    <path
      transform="translate(4 4)"
      d="M0 2C0 0.9 0.9 0 2 0L14 0C15.1 0 16 0.9 16 2L16 14C16 15.1 15.1 16 14 16L2 16C0.9 16 0 15.1 0 14L0 2ZM7 8L13 8L13 13L7 13L7 8Z"
      {...line}
    />
  </Svg>
)

export const HelpIcon = (p: IconProps) => (
  <Svg {...p}>
    <path
      transform="translate(2.995 3)"
      d="M6.605 6.5C6.605 5.1 7.705 4.2 9.005 4.2C10.305 4.2 11.405 5.1 11.405 6.3C11.405 7.6 10.105 8.1 9.205 8.9C8.905 9.2 9.005 9.7 9.005 10.3M9.005 13.4L9.005 13.8M9.005 0C13.975 0.003 18.001 4.033 18 9.002C17.999 13.972 13.97 18 9 18C4.03 18 0.001 13.972 0 9.002C-0.001 4.033 4.025 0.003 8.995 0L9.005 0Z"
      {...line}
    />
  </Svg>
)

export const SkipIcon = (p: IconProps) => (
  <Svg {...p}>
    <path transform="translate(6 6)" d="M0 0L7 6L0 12L0 0Z" fill="currentColor" />
    <path transform="translate(6 6)" d="M10.5 0L10.5 12M0 0L7 6L0 12L0 0Z" {...line} />
  </Svg>
)

export const ResetIcon = (p: IconProps) => (
  <Svg {...p}>
    <path
      transform="translate(5 4.851)"
      d="M0 5.149C0.837 2.097 3.617 -0.014 6.782 0C9.946 0.014 12.708 2.15 13.518 5.209C14.327 8.268 12.984 11.49 10.241 13.068C7.498 14.646 4.037 14.187 1.8 11.949M0 0.149L0 5.149L5 5.149"
      {...line}
    />
  </Svg>
)

export const MoreIcon = (p: IconProps) => (
  <Svg {...p}>
    <g fill="currentColor">
      <circle cx="6" cy="13.2" r="1.3" />
      <circle cx="12" cy="13.2" r="1.3" />
      <circle cx="18" cy="13.2" r="1.3" />
    </g>
  </Svg>
)

export const InstallIcon = (p: IconProps) => (
  <Svg {...p}>
    <path
      transform="translate(5 4)"
      d="M7 0L7 10M3.5 6.5L7 10L10.5 6.5M0 12L0 14C0 15.1 0.9 16 2 16L12 16C13.1 16 14 15.1 14 14L14 12"
      {...line}
    />
  </Svg>
)

export const CloseIcon = (p: IconProps) => (
  <Svg {...p}>
    <path transform="translate(6 6)" d="M0 0L12 12M12 0L0 12" {...line} strokeWidth={1.8} />
  </Svg>
)

export const CheckIcon = (p: IconProps) => (
  <svg width={20} height={20} viewBox="0 0 20 20" fill="none" aria-hidden="true" {...p}>
    <path
      d="M6 10l3 3 5-6"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)
