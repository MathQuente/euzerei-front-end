import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { Check, ImageDown, Link2, Share2, Upload } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { focusRing } from '../styles/focus'
import { menuClass, menuItemClass } from '../styles/menu'
import { notify } from '../utils/notify'
import { isShareCancel } from '../utils/profileShare'
import { buttonClasses } from './button'
import type { ImageDialogControls } from './shareImageDialog'

const COPIED_MS = 2000

const triggerClass = (size: 'sm' | 'md', extra: string) =>
  buttonClasses({
    variant: 'secondary',
    size,
    className: `gap-2 data-[state=open]:border-primary-light/60 ${extra}`,
  })

/**
 * Copia o endereço, abre o menu de compartilhar do sistema onde houver e gera
 * a imagem para o Instagram. Com uma opção só, o próprio botão a executa.
 * Sem `link` (lista privada) sobra apenas a imagem.
 */
export function ShareMenu({
  link,
  image,
  size = 'sm',
  className = '',
  copyOnly = false,
}: {
  /** Só copia, sem menu nem imagem (lista sem jogos). */
  copyOnly?: boolean
  link?: ShareData & { url: string }
  image?: (controls: ImageDialogControls) => ReactNode
  size?: 'sm' | 'md'
  className?: string
}) {
  const [imageOpen, setImageOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const [copied, setCopied] = useState(false)
  const timer = useRef<number>()
  const canShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    if (!link) return
    const { url } = link
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), COPIED_MS)
    } catch {
      notify.error(`Não deu para copiar. O endereço é ${url}`, {
        autoClose: 8000,
      })
    }
  }

  async function share() {
    try {
      await navigator.share(link)
    } catch (error) {
      if (!isShareCancel(error)) await copy()
    }
  }

  const imageDialog =
    imageOpen &&
    image?.({
      link: link ? { onCopy: copy, copied } : undefined,
      onClose: () => setImageOpen(false),
      onCloseAutoFocus: event => {
        event.preventDefault()
        trigger.current?.focus()
      },
    })

  const label = copied
    ? 'Link copiado'
    : copyOnly
      ? 'Copiar link'
      : 'Compartilhar'
  const Icon = copied ? Check : copyOnly ? Link2 : Share2
  const live = (
    <output className="sr-only">{copied ? 'Link copiado' : ''}</output>
  )

  if (!link) {
    if (!image) return null
    return (
      <>
        <button
          ref={trigger}
          type="button"
          onClick={() => setImageOpen(true)}
          className={triggerClass(size, className)}
        >
          <ImageDown className="size-4" aria-hidden="true" />
          Imagem para o Instagram
        </button>
        {imageDialog}
      </>
    )
  }

  if (copyOnly || (!canShare && !image)) {
    return (
      <>
        <button
          type="button"
          onClick={copy}
          className={triggerClass(size, className)}
        >
          <Icon className="size-4" aria-hidden="true" />
          {label}
        </button>
        {live}
      </>
    )
  }

  return (
    <>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger
          ref={trigger}
          className={triggerClass(size, className)}
        >
          <Icon className="size-4" aria-hidden="true" />
          {label}
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="end"
            sideOffset={6}
            className={`${menuClass} ${focusRing}`}
          >
            <DropdownMenu.Item className={menuItemClass} onSelect={copy}>
              <span className="flex items-center gap-2.5">
                <Link2 className="size-4 text-primary-link" aria-hidden />
                Copiar link
              </span>
            </DropdownMenu.Item>
            {image && (
              <DropdownMenu.Item
                className={menuItemClass}
                onSelect={() => setImageOpen(true)}
              >
                <span className="flex items-center gap-2.5">
                  <ImageDown className="size-4 text-primary-link" aria-hidden />
                  Imagem para o Instagram
                </span>
              </DropdownMenu.Item>
            )}
            {canShare && (
              <DropdownMenu.Item className={menuItemClass} onSelect={share}>
                <span className="flex items-center gap-2.5">
                  <Upload className="size-4 text-primary-link" aria-hidden />
                  Compartilhar…
                </span>
              </DropdownMenu.Item>
            )}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      {imageDialog}
      {live}
    </>
  )
}
