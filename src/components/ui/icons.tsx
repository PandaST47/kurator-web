import { useId, type SVGProps } from 'react'

/*
  Иконки, которых нет в lucide в нужной форме: бургер с толстыми линиями, приплюснутое сердце
  и монета баллов из макета. Остальные иконки берутся из lucide-react.
*/

type IconProps = SVGProps<SVGSVGElement>

export function BurgerIcon(props: IconProps) {
  return (
    <svg width="24" height="18" viewBox="0 0 24 18" fill="none" aria-hidden="true" {...props}>
      <path d="M1.5 1.5h21M1.5 9h21M1.5 16.5h21" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export function HeartIcon({ filled = false, ...props }: IconProps & { filled?: boolean }) {
  return (
    <svg width="22" height="18" viewBox="0 0 22 18" aria-hidden="true" {...props}>
      <path
        d="M11 16.4S1.2 10.6 1.2 5.3C1.2 2.8 3.1 1.1 5.5 1.1c2.2 0 4.2 1.3 5.5 3.2 1.3-1.9 3.3-3.2 5.5-3.2 2.4 0 4.3 1.7 4.3 4.2 0 5.3-9.8 11.1-9.8 11.1Z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={filled ? 1 : 1.8}
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Монета баллов: две половины разного тона, корона в центре */
export function CoinIcon(props: IconProps) {
  const clipId = useId()
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true" {...props}>
      <defs>
        <clipPath id={clipId}>
          <rect x="16" width="16" height="32" />
        </clipPath>
      </defs>
      <circle cx="16" cy="16" r="16" fill="#FFF16B" />
      <circle cx="16" cy="16" r="12.3" fill="#FFD400" />
      <path
        d="M9.4 12.7 12.7 14.4 16 11.3l3.3 3.1 3.3-1.7-1.1 6.9a.8.8 0 0 1-.8.6h-9.4a.8.8 0 0 1-.8-.6Z"
        fill="#FFF16B"
        stroke="#FFF16B"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <g clipPath={`url(#${clipId})`}>
        <circle cx="16" cy="16" r="16" fill="#FFD400" />
        <circle cx="16" cy="16" r="12.3" fill="#FF9F00" />
        <path
          d="M9.4 12.7 12.7 14.4 16 11.3l3.3 3.1 3.3-1.7-1.1 6.9a.8.8 0 0 1-.8.6h-9.4a.8.8 0 0 1-.8-.6Z"
          fill="#FFD400"
          stroke="#FFD400"
          strokeWidth="1"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  )
}
