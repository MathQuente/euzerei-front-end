import type { CSSProperties, ReactNode } from 'react'
import type { WrappedScreen } from '../../types/wrapped'
import {
  HOUR_BIN_LABELS,
  RATING_STEPS,
  MONTH_LONG,
  MONTH_SHORT,
  capitalize,
  dayLabel,
  fmt1,
  plural,
  ratingText,
} from '../../utils/wrapped/format'
import { PLATFORM_LABEL } from '../../utils/wrapped/jokes'
import type { WrappedModel } from '../../utils/wrapped/model'
import { Count, Cover, avatarLetter, coverSrc } from './bits'
import type { Jokes } from './phoneSlides'

const vars = (values: Record<string, string | number>) =>
  values as unknown as CSSProperties
const rs = (i: number, extra: CSSProperties = {}) => ({
  className: 'rs',
  style: { ...vars({ '--i': i }), ...extra },
})

export interface DeskContent {
  kicker: string
  left: ReactNode
  right: ReactNode
  wide?: boolean
}

function Stat({ big, small }: { big: ReactNode; small: string }) {
  return (
    <div>
      <b>{big}</b>
      <span>{small}</span>
    </div>
  )
}

const Split = ({ children, n }: { children: ReactNode; n: number }) => (
  <div className="dsplit rs" style={vars({ '--n': n, '--i': 4 })}>
    {children}
  </div>
)

interface Args {
  id: WrappedScreen
  m: WrappedModel
  handle: string
  jokes: Jokes
  share: ReactNode
  preview: ReactNode
  active: boolean
}

export function deskContent({
  id,
  m,
  handle,
  jokes,
  share,
  preview,
  active,
}: Args): DeskContent | null {
  const w = m.wrapped
  const N = m.total
  const joke = jokes[id] ? (
    <p className="dj rs" style={vars({ '--i': 6 })}>
      {jokes[id]}
    </p>
  ) : null
  const letter = avatarLetter(handle)

  switch (id) {
    case 'intro': {
      const fan = m.ranked
      return {
        kicker: `Retrospectiva ${w.year}`,
        left: (
          <>
            <span
              {...rs(0, { width: 96, height: 96, fontSize: '2.6rem' })}
              className="avatar rs"
              aria-hidden="true"
            >
              {letter}
            </span>
            <p className="dt rs" style={vars({ '--i': 1, marginTop: 22 })}>
              Olá,
            </p>
            <h1
              className="dh rs"
              style={vars({
                '--i': 2,
                fontSize: 'clamp(2rem,4.2vw,3.4rem)',
                overflowWrap: 'anywhere',
                color: 'var(--text)',
              })}
            >
              {handle}
            </h1>
            <p
              className="dmid rs"
              style={vars({ '--i': 3, color: 'var(--link)', maxWidth: '14ch' })}
            >
              Esta é a sua retrospectiva de {w.year}
            </p>
            <p className="dn rs" style={vars({ '--i': 4 })}>
              Os jogos que você zerou neste ano, em poucas telas.
            </p>
            {joke}
          </>
        ),
        right:
          N >= 8 ? (
            <div className="dmos rs" style={vars({ '--i': 1 })}>
              {Array.from({ length: 12 }, (_, i) => ({
                key: `mosaico-${i}`,
                game: fan[i % fan.length],
              })).map(cell => (
                <Cover key={cell.key} game={cell.game} className="dcov" />
              ))}
            </div>
          ) : (
            <div className="dfan rs" style={vars({ '--i': 1 })}>
              {fan.map((g, i) => (
                <span
                  key={g.igdbId}
                  style={vars({
                    '--r': `${(i - (N - 1) / 2) * 7}deg`,
                    '--y': `${Math.abs(i - (N - 1) / 2) * 14}px`,
                  })}
                >
                  <Cover game={g} className="dcov" eager />
                </span>
              ))}
            </div>
          ),
      }
    }

    case 'abertura': {
      const shown = m.ranked.slice(0, N > 5 ? 4 : N)
      const more = N > 5 ? N - 4 : 0
      const k = shown.length + (more ? 1 : 0)
      const hours = w.hours.gamesWithHours ? Math.round(w.hours.total) : null
      const cards = [
        hours != null && (
          <Stat key="h" big={hours} small="horas nos jogos zerados" />
        ),
        w.ratings.average != null && (
          <Stat
            key="r"
            big={fmt1(w.ratings.average)}
            small={`nota média, em ${w.ratings.count} ${plural(w.ratings.count, 'jogo avaliado', 'jogos avaliados')}`}
          />
        ),
      ].filter(Boolean)
      return {
        kicker: `Em ${w.year} você zerou`,
        left: (
          <>
            <p className="dbig rs" style={vars({ '--i': 1 })}>
              <Count to={N} active={active} />
            </p>
            <p className="dmid rs" style={vars({ '--i': 2 })}>
              {plural(N, 'jogo', 'jogos')}.
            </p>
            {cards.length > 0 && <Split n={cards.length}>{cards}</Split>}
            {joke}
          </>
        ),
        right: (
          <div className="dfan rs" style={vars({ '--i': 2 })}>
            {shown.map((g, i) => (
              <span
                key={g.igdbId}
                style={vars({
                  '--r': `${(i - (k - 1) / 2) * 6}deg`,
                  '--y': `${Math.abs(i - (k - 1) / 2) * 14}px`,
                })}
              >
                <Cover game={g} className="dcov" />
              </span>
            ))}
            {more > 0 && <span className="dmore">+{more}</span>}
          </div>
        ),
      }
    }

    case 'primeiro-ultimo':
      return {
        kicker: 'Do começo ao fim',
        left: (
          <>
            <h2 className="dh rs" style={vars({ '--i': 0 })}>
              O primeiro e o último
            </h2>
            <p className="dt rs" style={vars({ '--i': 1 })}>
              Abriu o ano com {m.first.name} e fechou com {m.last.name}.
            </p>
            <Split n={1}>
              <Stat
                big={m.daysBetween}
                small="dias entre o primeiro e o último zerado do ano"
              />
            </Split>
            {joke}
          </>
        ),
        right: (
          <div className="dpair">
            {[m.first, m.last].map((g, i) => (
              <figure
                key={g.igdbId}
                className="rs"
                style={vars({ '--i': i + 1 })}
              >
                <Cover game={g} className="dcov" />
                <figcaption>
                  <b>{g.name}</b>
                  <span>{dayLabel(g.completedAt)}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        ),
      }

    case 'mes-a-mes': {
      const max = m.peakCount
      const name = MONTH_LONG[m.peakMonth]
      return {
        kicker: 'Mês a mês',
        left: (
          <>
            <h2 className="dh rs" style={vars({ '--i': 0 })}>
              {capitalize(name)} foi o seu mês.
            </h2>
            <p className="dt rs" style={vars({ '--i': 1 })}>
              {max} {plural(max, 'jogo zerado', 'jogos zerados')} em {name},
              contra uma média de {fmt1(m.averagePerMonth)} por mês.
            </p>
            <div className="dstack rs" style={vars({ '--i': 3 })}>
              {m.peakGames.slice(0, 5).map(g => (
                <Cover key={g.igdbId} game={g} className="dcov" />
              ))}
            </div>
            {joke}
          </>
        ),
        right: (
          <>
            <div className="dchart rs" style={vars({ '--i': 1 })}>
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
                      transitionDelay: `${i * 40}ms`,
                    })}
                  >
                    {i === m.peakMonth && <em>{c}</em>}
                  </i>
                </div>
              ))}
            </div>
            <div className="dax">
              {MONTH_SHORT.map((l, i) => (
                <span key={l} className={i === m.peakMonth ? 'pk' : ''}>
                  {l}
                </span>
              ))}
            </div>
          </>
        ),
      }
    }

    case 'tempo': {
      const bins = w.hours.bins
      const peak = Math.max(...bins, 1)
      const total = Math.round(w.hours.total)
      return {
        kicker: 'Tempo',
        left: (
          <>
            <p className="dt rs" style={vars({ '--i': 0 })}>
              Somando os jogos que você zerou, são
            </p>
            <p className="dbig rs" style={vars({ '--i': 1 })}>
              <Count to={total} active={active} />
            </p>
            <p className="dmid rs" style={vars({ '--i': 2 })}>
              horas.
            </p>
            <p className="dn rs" style={vars({ '--i': 3 })}>
              Soma das horas totais de cada jogo, de todos os anos, não só de{' '}
              {w.year}. Jogos sem horas informadas ficam de fora.
            </p>
            {joke}
          </>
        ),
        right: (
          <>
            <div className="dhist rs" style={vars({ '--i': 1, '--n': 5 })}>
              {bins.map((c, i) => (
                <div
                  key={HOUR_BIN_LABELS[i]}
                  className={c === peak ? 'mx' : ''}
                  style={{
                    height: `${Math.max((c / peak) * 100, 3)}%`,
                    transitionDelay: `${i * 70}ms`,
                  }}
                >
                  <em>{c}</em>
                </div>
              ))}
            </div>
            <div className="dhax" style={vars({ '--n': 5 })}>
              {HOUR_BIN_LABELS.map(label => (
                <span key={label}>{label} h</span>
              ))}
            </div>
            <Split n={2}>
              <Stat
                big={m.hoursDays}
                small={plural(
                  m.hoursDays,
                  'dia seguido sem parar',
                  'dias seguidos sem parar'
                )}
              />
              <Stat big={`${m.hoursAverage} h`} small="em média por jogo" />
            </Split>
          </>
        ),
      }
    }

    case 'gigante': {
      const g = m.giant
      const info = w.hours.giant
      if (!g || !info) return null
      return {
        kicker: 'O gigante',
        left: (
          <>
            <h2 className="dh rs" style={vars({ '--i': 0 })}>
              O jogo em que você mais passou horas
            </h2>
            <p
              className="dmid rs"
              style={vars({
                '--i': 1,
                fontSize: 'clamp(1.6rem,2.6vw,2.2rem)',
                overflowWrap: 'anywhere',
              })}
            >
              {g.name}
            </p>
            <div className="dgiant rs" style={vars({ '--i': 2 })}>
              <div
                className="dring"
                style={vars({ '--p': `${info.percent}%` })}
              >
                <b>{info.percent}%</b>
              </div>
              <div>
                <p className="dmid" style={{ margin: 0 }}>
                  <Count to={Math.round(info.hours)} active={active} /> h
                </p>
                <p
                  className="dt"
                  style={{ margin: '6px 0 0', fontSize: '1rem' }}
                >
                  das horas dos seus zerados
                </p>
              </div>
            </div>
            <p className="dn rs" style={vars({ '--i': 3 })}>
              Horas totais do jogo, somadas em todos os anos, não só em {w.year}
              .
            </p>
            {joke}
          </>
        ),
        right: (
          <div
            className="rs"
            style={vars({
              '--i': 1,
              width: 'min(380px,100%)',
              margin: '0 auto',
            })}
          >
            <Cover game={g} className="dcov" />
          </div>
        ),
      }
    }

    case 'generos': {
      const bands = m.genreBands
      const lead = bands[0]
      if (!lead) return null
      return {
        kicker: 'Gêneros',
        left: (
          <>
            <h2 className="dh rs" style={vars({ '--i': 0 })}>
              Seu gênero mais zerado: {lead.name}
            </h2>
            <p className="dt rs" style={vars({ '--i': 1 })}>
              {lead.count} dos seus {N} {plural(N, 'jogo', 'jogos')},{' '}
              {Math.round((lead.count / N) * 100)}% do ano.
            </p>
            <p className="dn rs" style={vars({ '--i': 2 })}>
              Os gêneros que mais apareceram entre os zerados.
            </p>
            {joke}
          </>
        ),
        right: (
          <div className="dbands">
            {bands.map((b, i) => (
              <div
                key={b.name}
                className="dband rs"
                style={{
                  ...vars({ '--i': i + 1 }),
                  backgroundImage: coverSrc(b.game)
                    ? `url(${coverSrc(b.game)})`
                    : undefined,
                }}
              >
                <div className="r">
                  <b>
                    <span className="n">{i + 1}</span>
                    {b.name}
                  </b>
                  <span className="c">
                    {b.count} {plural(b.count, 'jogo', 'jogos')}
                  </span>
                </div>
                <i>
                  <u style={{ width: `${(b.count / lead.count) * 100}%` }} />
                </i>
              </div>
            ))}
          </div>
        ),
      }
    }

    case 'novos-antigos': {
      const { thisYear, previousYear, older } = w.releases
      return {
        kicker: 'Novos e antigos',
        left: (
          <>
            <h2 className="dh rs" style={vars({ '--i': 0 })}>
              Novos e antigos
            </h2>
            <Split n={3}>
              <Stat big={thisYear} small={`de ${w.year}`} />
              <Stat big={previousYear} small={`de ${w.year - 1}`} />
              <Stat big={older} small="mais antigos" />
            </Split>
            {joke}
          </>
        ),
        right: (
          <div className="dpair">
            {(
              [
                [m.oldest, 'O mais antigo'],
                [m.newest, 'O mais novo'],
              ] as const
            ).map(([g, label], i) =>
              g ? (
                <figure
                  key={label}
                  className="rs"
                  style={vars({ '--i': i + 1 })}
                >
                  <Cover game={g} className="dcov" />
                  <figcaption>
                    <span>{label}</span>
                    <b>{g.name}</b>
                    <b
                      style={{
                        color: 'var(--link)',
                        fontFamily: 'var(--font-display)',
                        fontSize: '1.8rem',
                      }}
                    >
                      {g.releaseYear}
                    </b>
                  </figcaption>
                </figure>
              ) : null
            )}
          </div>
        ),
      }
    }

    case 'notas': {
      const bins = w.ratings.bins
      const peak = Math.max(...bins, 1)
      return {
        kicker: 'Maiores notas',
        left: (
          <>
            <h2 className="dh rs" style={vars({ '--i': 0 })}>
              As suas maiores notas
            </h2>
            <p
              className="dbig rs"
              style={vars({ '--i': 1, fontSize: 'clamp(5rem,10vw,8.5rem)' })}
            >
              {fmt1(w.ratings.average ?? 0)}
            </p>
            <p className="dmid rs" style={vars({ '--i': 2 })}>
              nota média
            </p>
            <p className="dt rs" style={vars({ '--i': 3, marginTop: 10 })}>
              Em {w.ratings.count}{' '}
              {plural(w.ratings.count, 'jogo avaliado', 'jogos avaliados')}.
            </p>
            <div
              className="dhist rs"
              style={vars({
                '--i': 4,
                height: 90,
                maxWidth: 420,
                gap: 6,
                '--n': 10,
              })}
            >
              {bins.map((c, i) => (
                <div
                  key={RATING_STEPS[i]}
                  className={c === peak ? 'mx' : ''}
                  style={{ height: `${Math.max((c / peak) * 100, 4)}%` }}
                />
              ))}
            </div>
            <div
              className="dhax"
              style={{ maxWidth: 420, gridTemplateColumns: '1fr auto 1fr' }}
            >
              <span style={{ textAlign: 'left' }}>0,5</span>
              <span>notas dadas</span>
              <span style={{ textAlign: 'right' }}>5</span>
            </div>
            {joke}
          </>
        ),
        right: (
          <div className="dtiles">
            {m.topRated.map((g, i) => (
              <div
                key={g.igdbId}
                className="dtile rs"
                style={{
                  ...vars({ '--i': i + 1 }),
                  backgroundImage: coverSrc(g)
                    ? `url(${coverSrc(g)})`
                    : undefined,
                }}
              >
                <span className="n">{i + 1}</span>
                <div className="m">
                  {g.name}
                  <span>{ratingText(g.rating ?? 0)} de 5</span>
                </div>
              </div>
            ))}
          </div>
        ),
      }
    }

    case 'analises': {
      const g = m.reviewGame
      const review = w.review
      if (!g || !review) return null
      return {
        kicker: 'Análises',
        left: (
          <>
            <h2 className="dh rs" style={vars({ '--i': 0 })}>
              {review.count}{' '}
              {plural(review.count, 'análise escrita', 'análises escritas')}
            </h2>
            <div
              className="rs"
              style={{ display: 'flex', gap: 20, alignItems: 'flex-end' }}
            >
              <div style={{ width: 150, flex: 'none' }}>
                <Cover game={g} className="dcov" />
              </div>
              <div>
                <p className="dmid" style={{ fontSize: '1.4rem', margin: 0 }}>
                  {g.name}
                </p>
                <p className="dt" style={{ margin: '6px 0 0' }}>
                  {dayLabel(g.completedAt)}
                </p>
                {g.rating != null && (
                  <p className="drate">
                    <span>Sua nota</span>
                    <b>{ratingText(g.rating)}</b>
                    <em>de 5</em>
                  </p>
                )}
              </div>
            </div>
            {joke}
          </>
        ),
        right: (
          <>
            <blockquote className="dquote rs" style={vars({ '--i': 1 })}>
              “{review.text}”
            </blockquote>
            {review.count > 1 && (
              <p className="dn rs" style={vars({ '--i': 2 })}>
                Uma das {review.count} análises que você escreveu.
              </p>
            )}
          </>
        ),
      }
    }

    case 'plataformas': {
      const rows = m.platformRows
      const max = rows[0]?.count ?? 1
      return {
        kicker: 'Plataformas',
        left: (
          <>
            <h2 className="dh rs" style={vars({ '--i': 0 })}>
              Onde você zerou
            </h2>
            <p className="dt rs" style={vars({ '--i': 1 })}>
              {PLATFORM_LABEL[rows[0].group]} foi a sua plataforma principal,
              com {rows[0].count} {plural(rows[0].count, 'jogo', 'jogos')}.
            </p>
            {joke}
          </>
        ),
        right: (
          <div>
            {rows.map((row, i) => (
              <div
                key={row.group}
                className="dsr rs"
                style={vars({ '--i': i + 1 })}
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
        ),
      }
    }

    case 'todos': {
      const cap = 40
      const over = N > cap
      const show = over ? m.games.slice(0, cap - 1) : m.games
      const cols = N <= 6 ? 6 : N <= 20 ? 8 : 10
      return {
        kicker: 'Todos os zerados',
        wide: true,
        left: (
          <>
            <h2 className="dh rs" style={vars({ '--i': 0, margin: 0 })}>
              {N <= 12 ? `Todos os ${N} zerados` : `${N} zerados`}
            </h2>
            {joke}
          </>
        ),
        right: (
          <div
            className="dwall rs"
            style={vars({
              '--i': 1,
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            })}
          >
            {show.map(g => (
              <Cover key={g.igdbId} game={g} className="dcov" />
            ))}
            {over && (
              <div
                className="dplus"
                style={{ fontSize: '1.4rem', borderRadius: 8 }}
              >
                +{N - show.length}
              </div>
            )}
          </div>
        ),
      }
    }

    case 'compartilhar':
      return {
        kicker: 'Compartilhar',
        left: (
          <>
            <h2 className="dh rs" style={vars({ '--i': 0 })}>
              Compartilhe a sua retrospectiva
            </h2>
            {share}
            {joke}
          </>
        ),
        right: preview,
      }
  }
}
