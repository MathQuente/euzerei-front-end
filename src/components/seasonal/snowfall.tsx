import { useSeason } from '../../contexts/season/seasonContext'

const FLAKES = Array.from({ length: 48 }, (_, i) => {
  const depth = i % 3
  const duration = [13, 10, 8][depth] + (i % 4) * 0.7
  return {
    id: i,
    left: (i * 37 + (i % 5) * 11) % 100,
    size: [2, 3, 5][depth],
    opacity: [0.35, 0.55, 0.75][depth],
    duration,
    // Atraso negativo: a tela já abre com flocos em várias alturas.
    delay: -((i * 2.3) % duration),
    drift: ((i % 7) - 3) * 18,
  }
})

/**
 * Neve caindo atrás do conteúdo. Como não para sozinha, o botão do tema é o
 * controle de pausa (WCAG 2.2.2); com movimento reduzido ela não aparece.
 */
export function Snowfall() {
  const { enabled } = useSeason()
  if (!enabled) return null

  return (
    <div
      aria-hidden="true"
      data-testid="snowfall"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden motion-reduce:hidden"
    >
      {FLAKES.map(flake => (
        <span
          key={flake.id}
          className="season-flake"
          style={
            {
              left: `${flake.left}%`,
              width: flake.size,
              height: flake.size,
              animationDuration: `${flake.duration}s`,
              animationDelay: `${flake.delay}s`,
              '--drift': `${flake.drift}px`,
              '--flake-opacity': flake.opacity,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  )
}
