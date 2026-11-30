import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** Quanto dura o destaque: o tempo das duas piscadas de `target-flash`. */
export const FLASH_MS = 2400

/**
 * Leva até o elemento do `#` da URL, põe o foco nele e o marca com `data-flash`
 * por `FLASH_MS`, para o estilo destacar e parar sozinho. Usado onde o conteúdo
 * só existe depois de carregar, quando o navegador já não rola sozinho. Repete a
 * cada navegação, mesmo para o mesmo endereço.
 */
export function useFocusHashTarget() {
  const { hash, key } = useLocation()

  // biome-ignore lint/correctness/useExhaustiveDependencies: key repete o efeito ao clicar de novo no mesmo destino
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))
    if (!target) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    target.scrollIntoView({
      behavior: reduced.matches ? 'auto' : 'smooth',
      block: 'center',
    })
    target.focus({ preventScroll: true })

    // Tirar e pôr, com o recálculo no meio, faz a animação começar de novo.
    target.removeAttribute('data-flash')
    void target.offsetWidth
    target.setAttribute('data-flash', '')
    const stop = () => target.removeAttribute('data-flash')
    const timer = window.setTimeout(stop, FLASH_MS)
    return () => {
      window.clearTimeout(timer)
      stop()
    }
  }, [hash, key])
}
