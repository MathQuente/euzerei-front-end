import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { type ReactNode, useRef } from 'react'
import { focusRing } from '../../styles/focus'

/** Fica acima da janela do jogo, de onde também é aberta. */
export function ListDialog({
  title,
  description,
  onClose,
  children,
}: {
  title: string
  description: string
  onClose: () => void
  children: ReactNode
}) {
  // Sem `Dialog.Trigger` o Radix não sabe para onde devolver o foco.
  const openerRef = useRef<Element | null>(null)

  return (
    <Dialog.Root open onOpenChange={open => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-confirm bg-black/70" />
        <Dialog.Content
          onOpenAutoFocus={() => {
            openerRef.current = document.activeElement
          }}
          onCloseAutoFocus={event => {
            const opener = openerRef.current
            if (!(opener instanceof HTMLElement) || !opener.isConnected) return
            event.preventDefault()
            opener.focus({ preventScroll: true })
          }}
          className="fixed left-1/2 top-1/2 z-confirm-content flex max-h-[85dvh] w-[calc(100vw-2rem)] max-w-[420px] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 overflow-y-auto rounded-xl bg-dark-bg-lighter p-5 text-white"
        >
          <div className="flex items-center justify-between gap-3">
            <Dialog.Title className="font-semibold text-white">
              {title}
            </Dialog.Title>
            <Dialog.Close
              aria-label="Fechar"
              className={`grid size-8 shrink-0 place-items-center rounded-md text-gray-400 hover:text-white max-sm:size-11 ${focusRing}`}
            >
              <X className="size-4" aria-hidden="true" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="text-xs text-gray-400">
            {description}
          </Dialog.Description>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
