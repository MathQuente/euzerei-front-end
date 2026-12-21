import type { CSSProperties, ReactNode } from 'react'
import type { WrappedScreen } from '../../types/wrapped'
import {
  HOUR_BIN_LABELS,
  MONTH_LETTERS,
  MONTH_LONG,
  MONTH_SHORT,
  RATING_STEPS,
  capitalize,
  dayLabel,
  fmt1,
  plural,
  ratingText,
} from '../../utils/wrapped/format'
import { PLATFORM_LABEL } from '../../utils/wrapped/jokes'
import type { WrappedModel } from '../../utils/wrapped/model'
import { BackdropCover, Count, Cover, avatarLetter } from './bits'

const vars = (values: Record<string, string | number>) =>
  values as unknown as CSSProperties
const delay = (ms: number) => vars({ '--d': `${ms}ms` })

export const SCREEN_TITLE: Record<WrappedScreen, string> = {
  intro: 'Apresentação',
  abertura: 'Abertura',
  'primeiro-ultimo': 'Primeiro e último',
  'mes-a-mes': 'Mês a mês',
  tempo: 'Tempo',
  gigante: 'O gigante',
  generos: 'Gêneros',
  'novos-antigos': 'Novos e antigos',
  notas: 'Maiores notas',
  analises: 'Análises',
  plataformas: 'Plataformas',
  todos: 'Todos os zerados',
  compartilhar: 'Compartilhar',
}

/** Jogo cuja capa dá a cor de fundo da tela. */
export function screenGame(id: WrappedScreen, m: WrappedModel) {
  switch (id) {
    case 'primeiro-ultimo':
      return m.first
    case 'mes-a-mes':
      return m.peakGames[0] ?? m.first
    case 'tempo':
    case 'gigante':
      return m.giant ?? m.ranked[0]
    case 'generos':
      return m.genreBands[0]?.game ?? m.ranked[0]
    case 'novos-antigos':
      return m.oldest ?? m.ranked[0]
    case 'notas':
      return m.topRated[0] ?? m.ranked[0]
    case 'analises':
      return m.reviewGame ?? m.ranked[0]
    case 'plataformas':
      return (
        m.games.find(g => g.platforms[0] === m.platformRows[0]?.group) ??
        m.ranked[0]
      )
    default:
      return m.ranked[0]
  }
}

export type Jokes = Partial<Record<WrappedScreen, string>>

interface SlideProps {
  id: WrappedScreen
  m: WrappedModel
  handle: string
  jokes: Jokes
  share: ReactNode
}

const Joke = ({ text }: { text?: string }) =>
  text ? (
    <p className="joke rise" style={delay(620)}>
      {text}
    </p>
  ) : null

export function PhoneSlide({ id, m, handle, jokes, share }: SlideProps) {
  const w = m.wrapped
  const N = m.total
  const body = (() => {
    switch (id) {
      case 'intro': {
        const covers = Array.from({ length: 12 }, (_, i) => ({
          key: `mosaico-${i}`,
          game: m.ranked[i % m.ranked.length],
        }))
        return (
          <>
            <div className="mos">
              {covers.map(cell => (
                <Cover key={cell.key} game={cell.game} />
              ))}
            </div>
            <div className="shade2" />
            <div className="intro" style={{ marginTop: 'auto' }}>
              <span className="avatar rise" style={delay(0)} aria-hidden="true">
                {avatarLetter(handle)}
              </span>
              <p className="t-lead rise" style={delay(120)}>
                Olá,
              </p>
              <p className="t-h handle rise" style={delay(200)}>
                {handle}
              </p>
              <p
                className="t-h rise"
                style={{
                  ...delay(320),
                  fontSize: '7cqw',
                  color: 'var(--link)',
                }}
              >
                Esta é a sua retrospectiva de {w.year}
              </p>
              <p className="t-note rise" style={delay(420)}>
                Os jogos que você zerou neste ano, em poucas telas.
              </p>
            </div>
          </>
        )
      }

      case 'abertura': {
        const shown = m.ranked.slice(0, N > 5 ? 4 : N)
        const more = N > 5 ? N - 4 : 0
        const k = shown.length
        const angle = (i: number) =>
          vars({
            '--r': `${(i - (k - 1) / 2) * 7}deg`,
            '--y': `${Math.abs(i - (k - 1) / 2) * 2.2}cqw`,
          })
        const width = k <= 2 ? 34 : k === 3 ? 28 : k === 4 ? 25 : 22
        const hours = w.hours.gamesWithHours ? w.hours.total : null
        const average = w.ratings.average
        const cards = [
          hours != null && (
            <div key="h">
              <b>{Math.round(hours)}</b>
              <span>horas nos jogos zerados</span>
            </div>
          ),
          average != null && (
            <div key="r">
              <b>{fmt1(average)}</b>
              <span>
                nota média, em {w.ratings.count}{' '}
                {plural(w.ratings.count, 'jogo avaliado', 'jogos avaliados')}
              </span>
            </div>
          ),
        ].filter(Boolean)
        return (
          <>
            <p className="t-lead rise">Em {w.year} você zerou</p>
            <p className="t-big rise" style={delay(120)}>
              <Count to={N} />
            </p>
            <p className="t-h rise" style={delay(240)}>
              {plural(N, 'jogo', 'jogos')}.
            </p>
            <div className="fan" style={vars({ '--fw': `${width}cqw` })}>
              {shown.map((g, i) => (
                <span
                  key={g.igdbId}
                  className="pop"
                  style={{ ...delay(420 + i * 90), display: 'contents' }}
                >
                  <span className="fi" style={angle(i)}>
                    <Cover game={g} eager />
                  </span>
                </span>
              ))}
            </div>
            {more > 0 && (
              <p className="more rise" style={delay(420 + k * 90)}>
                <b>+{more}</b> {plural(more, 'jogo', 'jogos')} zerados
              </p>
            )}
            {cards.length > 0 && (
              <div
                className="split rise"
                style={{
                  ...delay(700),
                  gridTemplateColumns: `repeat(${cards.length}, 1fr)`,
                }}
              >
                {cards}
              </div>
            )}
          </>
        )
      }

      case 'primeiro-ultimo':
        return (
          <>
            <BackdropCover game={m.first} />
            <p className="t-h rise">O primeiro e o último</p>
            <div className="row2">
              {[m.first, m.last].map((g, i) => (
                <div
                  key={g.igdbId}
                  className="pop"
                  style={delay(150 + i * 130)}
                >
                  <Cover game={g} />
                  <p className="name" style={{ margin: '2cqw 0 0' }}>
                    {g.name}
                  </p>
                  <p className="sub">{dayLabel(g.completedAt)}</p>
                </div>
              ))}
            </div>
            <div
              className="split rise"
              style={{ ...delay(450), gridTemplateColumns: '1fr' }}
            >
              <div>
                <b>
                  {m.daysBetween} {plural(m.daysBetween, 'dia', 'dias')}
                </b>
                <span>entre o primeiro e o último zerado do ano</span>
              </div>
            </div>
          </>
        )

      case 'mes-a-mes': {
        const max = m.peakCount
        const name = MONTH_LONG[m.peakMonth]
        return (
          <>
            <p className="t-h rise">{capitalize(name)} foi o seu mês.</p>
            <div className="chart rise" style={delay(150)}>
              <div
                className="cavg"
                style={{ bottom: `${(m.averagePerMonth / max) * 100}%` }}
              >
                <span>média {fmt1(m.averagePerMonth)}</span>
              </div>
              {w.months.map((c, i) => (
                <div
                  key={MONTH_SHORT[i]}
                  className={`cb ${i === m.peakMonth ? 'pk' : ''}`}
                >
                  <i
                    style={vars({
                      '--h': `${(c / max) * 100}%`,
                      '--d': `${i * 40}ms`,
                    })}
                  >
                    {i === m.peakMonth && <em>{c}</em>}
                  </i>
                </div>
              ))}
            </div>
            <div className="caxis">
              {MONTH_LETTERS.map(([key, l], i) => (
                <span key={key} className={i === m.peakMonth ? 'pk' : ''}>
                  {l}
                </span>
              ))}
            </div>
            <p className="t-lead rise" style={delay(350)}>
              {max} {plural(max, 'jogo zerado', 'jogos zerados')} em {name}.
            </p>
            <div
              className="stack"
              style={vars({ '--cw': '17cqw', justifyContent: 'flex-start' })}
            >
              {m.peakGames.slice(0, 4).map((g, i) => (
                <span
                  key={g.igdbId}
                  className="pop"
                  style={{ ...delay(450 + i * 80), display: 'contents' }}
                >
                  <Cover game={g} />
                </span>
              ))}
            </div>
          </>
        )
      }

      case 'tempo': {
        const bins = w.hours.bins
        const peak = Math.max(...bins, 1)
        const total = Math.round(w.hours.total)
        return (
          <>
            <p className="t-lead rise">Somando os jogos que você zerou, são</p>
            <p
              className="t-big rise"
              style={{
                ...delay(120),
                fontSize: `${String(total).length > 3 ? 21 : 26}cqw`,
              }}
            >
              <Count to={total} />
            </p>
            <p className="t-h rise" style={delay(240)}>
              horas.
            </p>
            <div className="split rise" style={delay(340)}>
              <div>
                <b>{m.hoursDays}</b>
                <span>
                  {plural(m.hoursDays, 'dia seguido', 'dias seguidos')} sem
                  parar
                </span>
              </div>
              <div>
                <b>{m.hoursAverage} h</b>
                <span>em média por jogo</span>
              </div>
            </div>
            <div className="hist rise" style={delay(440)}>
              {bins.map((c, i) => (
                <div
                  key={HOUR_BIN_LABELS[i]}
                  className={c === peak ? 'top' : ''}
                  style={{ height: `${Math.max((c / peak) * 100, 4)}%` }}
                >
                  <em>{c}</em>
                </div>
              ))}
            </div>
            <div className="axis">
              {HOUR_BIN_LABELS.map(label => (
                <span key={label}>{label} h</span>
              ))}
            </div>
            <p className="t-note rise" style={delay(520)}>
              Soma das horas totais de cada jogo, de todos os anos, não só de{' '}
              {w.year}. Jogos sem horas informadas ficam de fora.
            </p>
          </>
        )
      }

      case 'gigante': {
        const giant = m.giant
        const info = w.hours.giant
        if (!giant || !info) return null
        return (
          <>
            <BackdropCover game={giant} />
            <p className="t-lead rise" style={{ textAlign: 'center' }}>
              O jogo em que você mais passou horas
            </p>
            <div className="one pop" style={{ ...delay(120), width: '40%' }}>
              <Cover game={giant} eager />
            </div>
            <p
              className="name rise"
              style={{ ...delay(260), textAlign: 'center' }}
            >
              {giant.name}
            </p>
            <div className="rowc rise" style={delay(340)}>
              <div className="ring" style={vars({ '--p': `${info.percent}%` })}>
                <b>{info.percent}%</b>
              </div>
              <div>
                <p className="t-mid" style={{ fontSize: '11cqw' }}>
                  <Count to={Math.round(info.hours)} /> h
                </p>
                <p className="t-note">das horas dos seus zerados</p>
              </div>
            </div>
            <p
              className="t-note rise"
              style={{ ...delay(420), textAlign: 'center' }}
            >
              Horas totais do jogo, somadas em todos os anos, não só em {w.year}
              .
            </p>
          </>
        )
      }

      case 'generos': {
        const bands = m.genreBands
        return (
          <>
            <p className="t-h rise">Seu gênero mais zerado: {bands[0]?.name}</p>
            <div className="bands">
              {bands.map((b, i) => (
                <div
                  key={b.name}
                  className="band rise"
                  style={delay(150 + i * 90)}
                >
                  <Cover game={b.game} className="bt" />
                  <span className="n">{i + 1}</span>
                  <b>{b.name}</b>
                  <span className="c">
                    {b.count} {plural(b.count, 'jogo', 'jogos')}
                  </span>
                </div>
              ))}
            </div>
            <p className="t-note rise" style={delay(650)}>
              Os gêneros que mais apareceram entre os zerados.
            </p>
          </>
        )
      }

      case 'novos-antigos': {
        const { thisYear, previousYear, older } = w.releases
        const pair = [
          [m.oldest, 'O mais antigo'],
          [m.newest, 'O mais novo'],
        ] as const
        return (
          <>
            <p className="t-h rise">Novos e antigos</p>
            <div className="split s3 rise" style={delay(120)}>
              <div>
                <b>{thisYear}</b>
                <span>de {w.year}</span>
              </div>
              <div>
                <b>{previousYear}</b>
                <span>de {w.year - 1}</span>
              </div>
              <div>
                <b>{older}</b>
                <span>mais antigos</span>
              </div>
            </div>
            <div className="row2 pop" style={delay(350)}>
              {pair.map(([g, label]) =>
                g ? (
                  <div key={label}>
                    <Cover game={g} />
                    <p className="sub" style={{ marginTop: '2cqw' }}>
                      {label}
                    </p>
                    <p className="name">{g.name}</p>
                    <p className="t-mid" style={{ fontSize: '8cqw' }}>
                      {g.releaseYear}
                    </p>
                  </div>
                ) : null
              )}
            </div>
          </>
        )
      }

      case 'notas': {
        const bins = w.ratings.bins
        const peak = Math.max(...bins, 1)
        return (
          <>
            <p className="t-h rise">As suas maiores notas</p>
            <div className="tt">
              {m.topRated.map((g, i) => (
                <div
                  key={g.igdbId}
                  className="tile rise"
                  style={{
                    ...delay(120 + i * 70),
                    backgroundImage: g.coverUrl
                      ? `url(${g.coverUrl.replace('/t_cover_big/', '/t_cover_big_2x/')})`
                      : undefined,
                  }}
                >
                  <span className="n">{i + 1}</span>
                  <div className="m">
                    <b>{g.name}</b>
                    <span>{ratingText(g.rating ?? 0)} de 5</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="split rise" style={delay(560)}>
              <div>
                <b>{fmt1(w.ratings.average ?? 0)}</b>
                <span>nota média</span>
              </div>
              <div>
                <b>{w.ratings.count}</b>
                <span>
                  {plural(w.ratings.count, 'jogo avaliado', 'jogos avaliados')}
                </span>
              </div>
            </div>
            <div
              className="hist rise"
              style={{ ...delay(640), height: '12cqw' }}
            >
              {bins.map((c, i) => (
                <div
                  key={RATING_STEPS[i]}
                  className={c === peak ? 'top' : ''}
                  style={{ height: `${Math.max((c / peak) * 100, 4)}%` }}
                />
              ))}
            </div>
            <div className="axis">
              <span>0,5</span>
              <span>notas dadas</span>
              <span>5</span>
            </div>
          </>
        )
      }

      case 'analises': {
        const g = m.reviewGame
        const review = w.review
        if (!g || !review) return null
        return (
          <>
            <BackdropCover game={g} />
            <p className="t-h rise">
              {review.count}{' '}
              {plural(review.count, 'análise escrita', 'análises escritas')}
            </p>
            <div
              className="row2"
              style={{
                gridTemplateColumns: '30cqw minmax(0,1fr)',
                alignItems: 'end',
              }}
            >
              <div className="pop" style={delay(120)}>
                <Cover game={g} />
              </div>
              <div className="rise" style={delay(240)}>
                <p className="name">{g.name}</p>
                <p className="sub">{dayLabel(g.completedAt)}</p>
                {g.rating != null && (
                  <div className="rate" style={{ marginTop: '1cqw' }}>
                    {ratingText(g.rating)}
                    <small>de 5</small>
                  </div>
                )}
              </div>
            </div>
            <p className="quote q big rise" style={delay(380)}>
              “{review.text}”
            </p>
            {review.count > 1 && (
              <p className="t-note rise" style={delay(500)}>
                Uma das {review.count} análises que você escreveu.
              </p>
            )}
          </>
        )
      }

      case 'plataformas': {
        const rows = m.platformRows
        const max = rows[0]?.count ?? 1
        return (
          <>
            <p className="t-h rise">Onde você zerou</p>
            <div className="plist">
              {rows.map((row, i) => (
                <div
                  key={row.group}
                  className="sr rise"
                  style={delay(120 + i * 90)}
                >
                  <b>{PLATFORM_LABEL[row.group]}</b>
                  <span className="v">{row.count}</span>
                  <div className="pb">
                    <u style={{ width: `${(row.count / max) * 100}%` }} />
                  </div>
                  <span className="pct">
                    {Math.round((row.count / N) * 100)}% dos zerados
                  </span>
                </div>
              ))}
            </div>
          </>
        )
      }

      case 'todos': {
        const cols = N <= 6 ? 3 : N <= 12 ? 4 : 5
        const cap = 25
        const over = N > cap
        const show = over ? m.games.slice(0, cap - 1) : m.games
        const rest = N - show.length
        return (
          <>
            <p className="t-h rise">
              {N <= 12 ? `Todos os ${N} zerados` : `${N} zerados`}
            </p>
            <div
              className="grid g"
              style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
            >
              {show.map((g, i) => (
                <span
                  key={g.igdbId}
                  className="pop"
                  style={{
                    ...delay(Math.min(i * 18, 700)),
                    display: 'contents',
                  }}
                >
                  <Cover game={g} />
                </span>
              ))}
              {over && (
                <div
                  className="plus"
                  style={vars({ '--pf': `${rest > 99 ? 4.6 : 5.6}cqw` })}
                >
                  +{rest}
                </div>
              )}
            </div>
          </>
        )
      }

      case 'compartilhar':
        return share
    }
  })()

  return (
    <>
      {body}
      <Joke text={jokes[id]} />
    </>
  )
}
