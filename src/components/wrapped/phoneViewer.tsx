import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import {
  type MouseEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useState,
} from 'react'
import type { WrappedModel } from '../../utils/wrapped/model'
import { useTintStyle } from './bits'
import { type Jokes, PhoneSlide, SCREEN_TITLE, screenGame } from './phoneSlides'

interface Props {
  model: WrappedModel
  handle: string
  jokes: Jokes
  share: ReactNode
  onClose: () => void
}

/** Uma tela por vez, em 9:16. Sem avanço automático. */
export function PhoneViewer({ model, handle, jokes, share, onClose }: Props) {
  const screens = model.screens
  const [index, setIndex] = useState(0)
  const id = screens[index]
  const tint = useTintStyle(screenGame(id, model))

  const go = useCallback(
    (next: number) => setIndex(Math.max(0, Math.min(screens.length - 1, next))),
    [screens.length]
  )

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') return onClose()
      const target = event.target as HTMLElement | null
      if (target && /INPUT|TEXTAREA|SELECT/.test(target.tagName)) return
      if (event.key === 'ArrowRight') go(index + 1)
      if (event.key === 'ArrowLeft') go(index - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, index, onClose])

  const onStageClick = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement
    if (target.closest('button,input,label,a,.top,.foot')) return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width
    if (x < 0.3) go(index - 1)
    else if (x > 0.7) go(index + 1)
  }

  return (
    <div className="phone-wrap">
      <button
        type="button"
        className="navbtn hidden md:grid"
        onClick={() => go(index - 1)}
        disabled={index === 0}
        aria-label="Tela anterior"
      >
        <ChevronLeft size={22} />
      </button>
      <div className="stage-wrap">
        {/* biome-ignore lint/a11y/useKeyWithClickEvents: as setas do teclado e os botões cobrem o mesmo avanço */}
        <div key={id} className="stage fx" style={tint} onClick={onStageClick}>
          <div className="bg" />
          <div className="top">
            <div className="bars">
              {screens.map((screen, i) => (
                <button
                  key={screen}
                  type="button"
                  className={i < index ? 'done' : ''}
                  aria-current={i === index ? 'step' : undefined}
                  aria-label={`Ir para a tela ${i + 1} de ${screens.length}: ${SCREEN_TITLE[screen]}`}
                  onClick={() => go(i)}
                />
              ))}
            </div>
            <div className="bar-row">
              <span>
                {SCREEN_TITLE[id]} · {index + 1}/{screens.length}
              </span>
              <button
                type="button"
                className="close"
                onClick={onClose}
                aria-label="Fechar a retrospectiva"
              >
                <X size={16} strokeWidth={2.6} />
                Fechar
              </button>
            </div>
          </div>
          <div
            className={`scr ${id === 'compartilhar' ? 'share-scr' : ''}`}
            aria-live="polite"
          >
            <PhoneSlide
              id={id}
              m={model}
              handle={handle}
              jokes={jokes}
              share={share}
            />
          </div>
          <div className="foot">
            <span>
              <b>EuZerei</b> · {model.wrapped.year}
            </span>
            <span />
          </div>
        </div>
      </div>
      <button
        type="button"
        className="navbtn hidden md:grid"
        onClick={() => go(index + 1)}
        disabled={index === screens.length - 1}
        aria-label="Próxima tela"
      >
        <ChevronRight size={22} />
      </button>
    </div>
  )
}
