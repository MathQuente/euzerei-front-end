import { Heart } from 'lucide-react'
import { useState } from 'react'
import { compactCount } from '../../utils/compactCount'
import { buttonClasses } from '../button'

/** Metade do coração que cai; o recorte em zigue-zague é a rachadura. */
const HALVES = [
  {
    side: 'left',
    clip: 'polygon(0 0,52% 0,40% 40%,58% 60%,48% 100%,0 100%)',
    fall: 'animate-break-left',
  },
  {
    side: 'right',
    clip: 'polygon(52% 0,100% 0,100% 100%,48% 100%,58% 60%,40% 40%)',
    fall: 'animate-break-right',
  },
]

export function LikeButton({
  liked,
  amount,
  disabled,
  onToggle,
}: {
  liked: boolean
  amount: number
  disabled?: boolean
  onToggle: () => void
}) {
  // Só anima o que a pessoa acabou de fazer, nunca o estado que veio pronto.
  const [touched, setTouched] = useState(false)
  const popping = touched && liked
  const breaking = touched && !liked

  return (
    <button
      type="button"
      aria-pressed={liked}
      // `aria-disabled` mantém o foco no botão enquanto o pedido não volta.
      aria-disabled={disabled || undefined}
      onClick={() => {
        if (disabled) return
        setTouched(true)
        onToggle()
      }}
      className={buttonClasses({
        size: 'md',
        variant: liked ? 'secondary' : 'primary',
        className: `gap-2 max-md:w-full ${liked ? 'border-primary-light text-white' : ''}`,
      })}
    >
      <span className="relative inline-flex">
        <Heart
          className={`size-4 ${liked ? 'fill-primary-link text-primary-link' : ''} ${popping ? 'motion-safe:animate-like-pop' : ''} ${breaking ? 'motion-safe:animate-heart-back' : ''}`}
          aria-hidden="true"
        />
        {popping && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-primary-link opacity-0 motion-safe:animate-like-ring"
          />
        )}
        {breaking &&
          HALVES.map(half => (
            <span
              key={half.side}
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 text-primary-link motion-reduce:hidden ${half.fall}`}
            >
              <Heart
                className="size-4 fill-current"
                style={{ clipPath: half.clip }}
              />
            </span>
          ))}
      </span>
      {liked ? 'Curtida' : 'Curtir'}
      {amount > 0 && (
        <span className="inline-block overflow-hidden tabular-nums">
          <span
            key={amount}
            className={`inline-block ${breaking ? 'motion-safe:animate-count-down' : ''} ${popping ? 'motion-safe:animate-swap-in' : ''}`}
          >
            {compactCount(amount)}
          </span>
        </span>
      )}
    </button>
  )
}
