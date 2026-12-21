import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { Check, Link2, Share2, Upload } from 'lucide-react'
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

const COPIED_MS = 2000

const triggerClass = (extra = '') =>
  buttonClasses({
    variant: 'secondary',
    size: 'sm',
    className: `gap-2 data-[state=open]:border-primary-light/60 ${extra}`,
  })

/**
 * Compartilhar perfil: copia o link e, onde o navegador oferece, abre o menu
 * de compartilhar do sistema. Sem o menu do sistema há uma só ação, então o
 * próprio botão copia.
 */
export function ProfileShareMenu({
  user,
  className = '',
}: {
  user: { id: string; userName?: string | null }
  className?: string
}) {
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

  if (!canShare) {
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
        <DropdownMenu.Trigger className={triggerClass(className)}>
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
            <DropdownMenu.Item className={menuItemClass} onSelect={share}>
              <span className="flex items-center gap-2.5">
                <Upload className="size-4 text-primary-link" aria-hidden />
                Compartilhar…
              </span>
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      {live}
    </>
  )
}
