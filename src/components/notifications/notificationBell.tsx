import * as Popover from '@radix-ui/react-popover'
import { useQueryClient } from '@tanstack/react-query'
import { Bell } from 'lucide-react'
import { useRef, useState } from 'react'
import { notificationsKey, useUnreadCount } from '../../hooks/useNotifications'
import { focusRing } from '../../styles/focus'
import { unreadLabel } from '../../utils/notificationText'
import { NotificationPanel } from './notificationPanel'

export function NotificationBell({ userId }: { userId: string }) {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const unread = useUnreadCount(userId)
  const navigated = useRef(false)

  const change = (next: boolean) => {
    setOpen(next)
    // A lista é buscada ao abrir; a contagem acompanha.
    if (next) {
      queryClient.invalidateQueries({ queryKey: notificationsKey(userId) })
    }
  }

  return (
    <Popover.Root open={open} onOpenChange={change}>
      <Popover.Trigger
        aria-label={unreadLabel(unread)}
        className={`relative grid size-11 flex-none place-items-center rounded-md text-gray-300 transition-colors hover:text-white data-[state=open]:bg-dark-bg-lighter data-[state=open]:text-white ${focusRing}`}
      >
        <Bell className="size-5" aria-hidden="true" />
        {unread > 0 && (
          <span
            aria-hidden="true"
            className="absolute right-1 top-1 min-w-[17px] rounded-full bg-primary px-1 text-center text-[10.5px] font-semibold leading-[17px] text-white"
          >
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          collisionPadding={12}
          aria-label="Notificações"
          // Quem clicou num aviso foi para o destino: o foco não volta ao sino.
          onCloseAutoFocus={event => {
            if (navigated.current) event.preventDefault()
            navigated.current = false
          }}
          className="z-[70] w-[min(22.5rem,calc(100vw-1.5rem))] overflow-hidden rounded-xl border border-dark-border bg-dark-bg-light shadow-xl shadow-black/50"
        >
          <NotificationPanel
            userId={userId}
            unread={unread}
            onNavigate={() => {
              navigated.current = true
              setOpen(false)
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
