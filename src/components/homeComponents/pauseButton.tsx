import { Pause, Play } from 'lucide-react'
import { focusRing } from '../../styles/focus'
import { twMerge } from '../../utils/twMerge'

export function PauseButton({
  paused,
  onToggle,
  className,
}: {
  paused: boolean
  onToggle: () => void
  className?: string
}) {
  const Icon = paused ? Play : Pause
  return (
    <button
      type="button"
      aria-label={paused ? 'Retomar capas' : 'Pausar capas'}
      onClick={onToggle}
      className={twMerge(
        `absolute z-10 grid size-11 place-items-center rounded-full border-2 border-white bg-dark-bg-darker text-white shadow-lg shadow-black/60 ${focusRing}`,
        className
      )}
    >
      <Icon className="size-4 fill-current" aria-hidden="true" />
    </button>
  )
}
