import { type ReactNode, useEffect, useLayoutEffect, useState } from 'react'
import { NATAL_VARS } from '../../themes/natalArt'
import { activeSeason } from '../../themes/seasons'
import { SeasonContext } from './seasonContext'

const OFF_KEY = 'season:off'

function readOff() {
  try {
    return localStorage.getItem(OFF_KEY) === '1'
  } catch {
    return false
  }
}

function saveOff(off: boolean) {
  try {
    if (off) localStorage.setItem(OFF_KEY, '1')
    else localStorage.removeItem(OFF_KEY)
  } catch {}
}

export function SeasonProvider({ children }: { children: ReactNode }) {
  const [season, setSeason] = useState(() => activeSeason(new Date()))
  const [off, setOff] = useState(readOff)
  const enabled = season !== null && !off

  // Uma aba aberta pode atravessar o começo ou o fim do período.
  useEffect(() => {
    const check = () => setSeason(activeSeason(new Date()))
    document.addEventListener('visibilitychange', check)
    return () => document.removeEventListener('visibilitychange', check)
  }, [])

  useLayoutEffect(() => {
    if (!enabled || !season) return
    const root = document.documentElement
    root.dataset.season = season.id
    for (const [name, value] of Object.entries(NATAL_VARS)) {
      root.style.setProperty(name, value)
    }
    return () => {
      delete root.dataset.season
      for (const name of Object.keys(NATAL_VARS)) {
        root.style.removeProperty(name)
      }
    }
  }, [enabled, season])

  const toggle = () => {
    saveOff(!off)
    setOff(!off)
  }

  return (
    <SeasonContext.Provider value={{ season, enabled, toggle }}>
      {children}
    </SeasonContext.Provider>
  )
}
