import { createContext, useContext } from 'react'
import type { Season } from '../../themes/seasons'

export interface SeasonState {
  /** O tema do período, mesmo desligado; `null` fora de temporada. */
  season: Season | null
  enabled: boolean
  toggle: () => void
}

export const SeasonContext = createContext<SeasonState>({
  season: null,
  enabled: false,
  toggle: () => {},
})

export const useSeason = () => useContext(SeasonContext)
