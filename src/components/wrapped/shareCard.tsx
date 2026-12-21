import { plural } from '../../utils/wrapped/format'
import type { WrappedModel } from '../../utils/wrapped/model'
import { shareColumns, shareSelection } from '../../utils/wrapped/shareImage'
import { Cover, useTintStyle } from './bits'

/** Mesmo desenho da imagem para compartilhar, usado como pré-visualização. */
export function ShareCard({
  model,
  handle,
  showHandle,
}: {
  model: WrappedModel
  handle: string
  showHandle: boolean
}) {
  const N = model.total
  const tint = useTintStyle(model.ranked[0])
  const { shown, more } = shareSelection(model.ranked, N)

  return (
    <figure
      className="stage share"
      style={tint}
      aria-label={`Prévia da imagem: ${N} ${plural(N, 'jogo zerado', 'jogos zerados')} em ${model.wrapped.year}`}
    >
      <div className="bg" />
      <div className="scr">
        <p className="t-lead">Meu {model.wrapped.year} em jogos</p>
        <p className="t-big">{N}</p>
        <p className="t-h">{plural(N, 'jogo zerado', 'jogos zerados')}</p>
        <div
          className="grid g"
          style={{
            gridTemplateColumns: `repeat(${shareColumns(shown.length + (more > 0 ? 1 : 0))}, minmax(0, 1fr))`,
          }}
        >
          {shown.map(g => (
            <Cover key={g.igdbId} game={g} />
          ))}
          {more > 0 && (
            <div className="plus" style={{ ['--pf' as string]: '5cqw' }}>
              +{more}
            </div>
          )}
        </div>
      </div>
      <div
        className="foot"
        style={{ fontFamily: 'var(--font-display)', fontWeight: 800 }}
      >
        <span>{showHandle ? handle : ''}</span>
        <span>EuZerei</span>
      </div>
    </figure>
  )
}
