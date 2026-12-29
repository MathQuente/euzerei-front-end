import { twMerge } from '../../utils/twMerge'

/** Selo redondo da posição; os três primeiros são roxos. */
export function RankBadge({
  position,
  className,
}: {
  position: number
  className?: string
}) {
  return (
    <span
      className={twMerge(
        'pointer-events-none absolute z-20 grid h-8 min-w-8 place-items-center rounded-full border-2 px-1 font-display text-sm font-extrabold text-white',
        position <= 3
          ? 'border-primary-light bg-primary'
          : 'border-dark-border bg-dark-bg',
        className
      )}
    >
      {position}
    </span>
  )
}
