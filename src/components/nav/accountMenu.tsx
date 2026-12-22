import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { Check, Dices, Eye, LogOut, Settings, Snowflake } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useSeason } from '../../contexts/season/seasonContext'
import { api } from '../../hooks/useApi'
import { focusRing } from '../../styles/focus'
import { menuClass, menuItemClass, menuLabelClass } from '../../styles/menu'
import { handleLabel } from '../../utils/handleLabel'
import { userPath } from '../../utils/userPath'
import AvatarImage from '../avatarImage'

const separator = (
  <DropdownMenu.Separator className="my-1 h-px bg-dark-border" />
)

const icon = 'size-4 shrink-0 text-primary-link'

interface AccountMenuProps {
  user: { id: string; userName?: string; profilePicture?: string | null }
}

export function AccountMenu({ user }: AccountMenuProps) {
  const { season, enabled, toggle } = useSeason()
  const navigated = useRef(false)

  const links = [
    { to: userPath(user), label: 'Ver perfil público', icon: Eye },
    { to: '/configuracoes', label: 'Configurações', icon: Settings },
    { to: '/roleta', label: 'Roleta', icon: Dices },
  ]

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label="Sua conta"
        className={`grid size-11 flex-none place-items-center rounded-md data-[state=open]:bg-dark-bg-lighter ${focusRing}`}
      >
        <AvatarImage
          src={user.profilePicture}
          alt=""
          className="size-8 rounded-full border border-dark-border object-cover"
        />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={6}
          collisionPadding={12}
          className={menuClass}
          // Quem escolheu um destino foi para lá: o foco não volta ao avatar.
          onCloseAutoFocus={event => {
            if (navigated.current) event.preventDefault()
            navigated.current = false
          }}
        >
          <DropdownMenu.Label className={`${menuLabelClass} truncate`}>
            {handleLabel(user.userName)}
          </DropdownMenu.Label>
          {links.map(({ to, label, icon: Icon }) => (
            <DropdownMenu.Item
              key={label}
              asChild
              className={menuItemClass}
              onSelect={() => {
                navigated.current = true
              }}
            >
              <Link to={to}>
                <span className="flex items-center gap-2.5">
                  <Icon className={icon} aria-hidden="true" />
                  {label}
                </span>
              </Link>
            </DropdownMenu.Item>
          ))}
          {season && (
            <>
              {separator}
              <DropdownMenu.CheckboxItem
                checked={enabled}
                onCheckedChange={toggle}
                // O menu fica aberto para a marca mudar à vista.
                onSelect={event => event.preventDefault()}
                className={menuItemClass}
              >
                <span className="flex items-center gap-2.5">
                  <Snowflake className={icon} aria-hidden="true" />
                  {season.name}
                </span>
                <DropdownMenu.ItemIndicator>
                  <Check className={icon} aria-hidden="true" />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.CheckboxItem>
            </>
          )}
          {separator}
          <DropdownMenu.Item
            className={menuItemClass}
            onSelect={() => api.logout()}
          >
            <span className="flex items-center gap-2.5">
              <LogOut className={icon} aria-hidden="true" />
              Sair
            </span>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
