import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { Check, ImageDown, Link2, Share2, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { focusRing } from '../styles/focus'
import { menuClass, menuItemClass } from '../styles/menu'
import { notify } from '../utils/notify'
import {
  isShareCancel,
  profileShareData,
  profileShareUrl,
} from '../utils/profileShare'
import { buttonClasses } from './button'
import { ProfileCardDialog, type ProfileCardSource } from './profileCardDialog'

const COPIED_MS = 2000

const triggerClass = (extra = '') =>
  buttonClasses({
    variant: 'secondary',
    size: 'sm',
    className: `gap-2 data-[state=open]:border-primary-light/60 ${extra}`,
  })

/**
 * Compartilhar perfil: copia o link, abre o menu de compartilhar do sistema
 * onde houver e, no próprio perfil (`card`), gera a imagem para o Instagram.
 * Quando só resta copiar, o próprio botão copia.
 */
export function ProfileShareMenu({
  user,
  className = '',
  card,
}: {
  user: { id: string; userName?: string | null }
  className?: string
  card?: ProfileCardSource
}) {
  const [cardOpen, setCardOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const [copied, setCopied] = useState(false)
  const timer = useRef<number>()
  const canShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    const url = profileShareUrl(user, window.location.origin)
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
      await navigator.share(profileShareData(user, window.location.origin))
    } catch (error) {
      if (!isShareCancel(error)) await copy()
    }
  }

  const label = copied ? 'Link copiado' : 'Compartilhar'
  const Icon = copied ? Check : Share2
  const live = (
    <output className="sr-only">{copied ? 'Link copiado' : ''}</output>
  )

  if (!canShare && !card) {
    return (
      <>
        <button
          type="button"
          onClick={copy}
          className={triggerClass(className)}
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
        <DropdownMenu.Trigger ref={trigger} className={triggerClass(className)}>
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
            {card && (
              <DropdownMenu.Item
                className={menuItemClass}
                onSelect={() => setCardOpen(true)}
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
      {card && cardOpen && (
        <ProfileCardDialog
          source={card}
          onClose={() => setCardOpen(false)}
          onCloseAutoFocus={event => {
            event.preventDefault()
            trigger.current?.focus()
          }}
          onCopyLink={copy}
          copied={copied}
        />
      )}
      {live}
    </>
  )
}
