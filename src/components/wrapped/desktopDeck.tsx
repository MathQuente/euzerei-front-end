import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import type { WrappedScreen } from '../../types/wrapped'
import type { WrappedModel } from '../../utils/wrapped/model'
import { useTintStyle } from './bits'
import { deskContent } from './deskSections'
import { type Jokes, SCREEN_TITLE, screenGame } from './phoneSlides'

const GROUPS: [string, WrappedScreen[]][] = [
  ['Começo', ['intro', 'abertura', 'primeiro-ultimo']],
  ['O ano', ['mes-a-mes', 'tempo', 'gigante']],
  ['Seu gosto', ['generos', 'novos-antigos', 'plataformas']],
  ['Opinião', ['notas', 'analises']],
  ['Final', ['todos', 'compartilhar']],
]

interface Props {
  model: WrappedModel
  handle: string
  jokes: Jokes
  share: ReactNode
  preview: ReactNode
}

function Section({
  id,
  model,
  handle,
  jokes,
  share,
  preview,
  revealed,
  motion,
}: Props & { id: WrappedScreen; revealed: boolean; motion: boolean }) {
  const tint = useTintStyle(screenGame(id, model))
  const content = deskContent({
    id,
    m: model,
    handle,
    jokes,
    share,
    preview,
    active: revealed || !motion,
  })
  if (!content) return null

  return (
    <section
      id={`d-${id}`}
      data-id={id}
      className={`dsec ${content.wide ? 'wide' : ''} ${motion ? 'pre' : ''} ${revealed || !motion ? 'fx' : ''}`}
      style={tint}
      aria-label={SCREEN_TITLE[id]}
    >
      <div className="dl">
        <p className="dk rs">{content.kicker}</p>
        {content.left}
      </div>
      <div className="dr">{content.right}</div>
    </section>
  )
}

/** Página que rola, uma seção em duas colunas por tela. */
export function DesktopDeck(props: Props) {
  const { model } = props
  const reduced = usePrefersReducedMotion()
  const motion = !reduced
  const ids = model.screens
  const [revealed, setRevealed] = useState<Set<string>>(new Set())
  const [current, setCurrent] = useState<string>(ids[0])
  const [navVisible, setNavVisible] = useState(true)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const sections = [...el.querySelectorAll<HTMLElement>('.dsec')]
    const reveal = new IntersectionObserver(
      entries => {
        const ready = entries
          .filter(e => e.isIntersecting)
          .map(e => (e.target as HTMLElement).dataset.id as string)
        if (ready.length) setRevealed(prev => new Set([...prev, ...ready]))
      },
      { rootMargin: '0px 0px -20% 0px' }
    )
    const active = new IntersectionObserver(
      entries => {
        for (const e of entries)
          if (e.isIntersecting)
            setCurrent((e.target as HTMLElement).dataset.id as string)
      },
      { rootMargin: '-45% 0px -50% 0px' }
    )
    for (const s of sections) {
      reveal.observe(s)
      active.observe(s)
    }
    return () => {
      reveal.disconnect()
      active.disconnect()
    }
  }, [])

  useEffect(() => {
    const el = root.current
    if (!el) return
    const update = () => {
      const box = el.getBoundingClientRect()
      setNavVisible(
        box.top < innerHeight * 0.5 && box.bottom > innerHeight * 0.5
      )
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  const tabs = useMemo(
    () =>
      GROUPS.map(([name, group]) => ({
        name,
        group,
        target: group.find(id => ids.includes(id)),
      })).filter(tab => tab.target),
    [ids]
  )

  const scrollTo = (id: string) =>
    document.getElementById(`d-${id}`)?.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
      block: 'start',
    })

  return (
    <div ref={root} id="deckwrap">
      <div className="deckbar">
        <fieldset className="tabs" aria-label="Seções">
          {tabs.map(tab => (
            <button
              key={tab.name}
              type="button"
              aria-pressed={tab.group.includes(current as WrappedScreen)}
              onClick={() => scrollTo(tab.target as string)}
            >
              {tab.name}
            </button>
          ))}
        </fieldset>
      </div>
      <nav
        className="dsnav"
        data-hidden={!navVisible}
        aria-label="Telas da retrospectiva"
      >
        {ids.map(id => (
          <a
            key={id}
            href={`#d-${id}`}
            aria-label={SCREEN_TITLE[id]}
            aria-current={id === current ? 'location' : undefined}
            onClick={event => {
              event.preventDefault()
              scrollTo(id)
            }}
          >
            <i />
          </a>
        ))}
      </nav>
      <main className="dp">
        {ids.map(id => (
          <Section
            key={id}
            id={id}
            {...props}
            revealed={revealed.has(id)}
            motion={motion}
          />
        ))}
      </main>
    </div>
  )
}
