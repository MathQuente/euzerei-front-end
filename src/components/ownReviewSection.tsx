import type { ReactNode } from 'react'
import { useFocusHashTarget } from '../hooks/useFocusHashTarget'
import { focusRing } from '../styles/focus'
import { OWN_REVIEW_ANCHOR } from '../utils/notificationText'

/**
 * Cartão da própria análise, destino dos avisos de moderação. É um componente à
 * parte para o destaque rodar quando o cartão aparece, depois de carregar.
 */
export function OwnReviewSection({
  className,
  children,
}: {
  className: string
  children: ReactNode
}) {
  useFocusHashTarget()

  return (
    <section
      id={OWN_REVIEW_ANCHOR}
      tabIndex={-1}
      aria-labelledby="own-review-title"
      className={`${className} data-[flash]:animate-target-flash motion-reduce:data-[flash]:animate-none motion-reduce:data-[flash]:bg-primary/20 ${focusRing}`}
    >
      {children}
    </section>
  )
}
