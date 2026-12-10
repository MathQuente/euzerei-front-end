import { Snowflake } from 'lucide-react'
import { useSeason } from '../../contexts/season/seasonContext'
import { focusRing } from '../../styles/focus'

/** Liga e desliga o tema do período; fora de temporada não aparece. */
export function SeasonToggle() {
  const { season, enabled, toggle } = useSeason()
  if (!season) return null

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={season.name}
      title={season.name}
      className={`flex size-11 items-center justify-center rounded-sm transition-colors hover:text-white md:size-8 ${
        enabled ? 'text-primary-link' : 'text-gray-500'
      } ${focusRing}`}
    >
      <Snowflake className="size-5" aria-hidden="true" />
    </button>
  )
}
