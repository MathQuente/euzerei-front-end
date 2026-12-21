import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { type CoverTint, useCoverTint } from '../../hooks/useCoverTint'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import type { WrappedGame } from '../../types/wrapped'
import { hiResCover } from '../../utils/hiResCover'

/** Fundo da tela: o roxo da marca domina e a capa entra só como brilho. */
export function tintStyle(tint: CoverTint): CSSProperties {
  const [vivid, average] = tint
  return {
    '--b1': `color-mix(in srgb, ${average} 22%, #0F1117)`,
    '--b2': `color-mix(in srgb, ${average} 45%, #0F1117)`,
    '--ac': `color-mix(in srgb, ${vivid} 65%, white)`,
  } as CSSProperties
}

export function useTintStyle(game: WrappedGame | null | undefined) {
  return tintStyle(useCoverTint(game?.coverUrl))
}

export function coverSrc(game: WrappedGame) {
  return game.coverUrl ? hiResCover(game.coverUrl) : null
}

interface CoverProps {
  game: WrappedGame
  className?: string
  /** Capas fora da primeira tela carregam só quando chegam perto. */
  eager?: boolean
}

export function Cover({ game, className = 'cov', eager }: CoverProps) {
  const src = coverSrc(game)
  if (!src) {
    return (
      <figure
        className={`${className} wr-nocover`}
        aria-label={`Sem capa: ${game.name}`}
      >
        {game.name.slice(0, 1).toUpperCase()}
      </figure>
    )
  }
  return (
    <img
      className={className}
      src={src}
      alt={`Capa de ${game.name}`}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      width={264}
      height={352}
    />
  )
}

/** Fundo borrado com a capa, usado nas telas de um jogo só. */
export function BackdropCover({ game }: { game: WrappedGame }) {
  const src = coverSrc(game)
  return (
    <>
      {src && (
        <div className="bgp" style={{ backgroundImage: `url(${src})` }} />
      )}
      <div className="shade" />
    </>
  )
}

/** Número que sobe até o valor, se a pessoa não pediu menos movimento. */
export function Count({ to, active = true }: { to: number; active?: boolean }) {
  const reduced = usePrefersReducedMotion()
  const [value, setValue] = useState(reduced || !active ? to : 0)
  const frame = useRef(0)

  useEffect(() => {
    if (reduced || !active) {
      setValue(to)
      return
    }
    const start = performance.now()
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / 900)
      setValue(Math.round(to * (1 - (1 - progress) ** 3)))
      if (progress < 1) frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame.current)
  }, [to, reduced, active])

  return <>{value}</>
}

export const avatarLetter = (handle: string) =>
  handle.replace('@', '').slice(0, 1).toUpperCase()
