import { Gamepad2, Home, Library, Search, User } from 'lucide-react'
import type { MouseEvent } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { focusRing } from '../../styles/focus'
import { SEARCH_FIELD_ID } from '../searchBar'

const tabClass = ({ isActive }: { isActive: boolean }) =>
  `relative flex h-[var(--bottom-bar-height)] flex-col items-center justify-center gap-0.5 text-[11px] transition-colors ${focusRing} ${
    isActive
      ? "font-bold text-primary-link before:absolute before:-top-px before:h-[3px] before:w-8 before:rounded-b before:bg-current before:content-['']"
      : 'text-gray-400 hover:text-white'
  }`

export function BottomBar({ isLoggedIn }: { isLoggedIn: boolean }) {
  const { pathname, search } = useLocation()

  const tabs = [
    { to: '/', label: 'Início', icon: Home },
    { to: '/games', label: 'Jogos', icon: Gamepad2 },
    { to: '/search', label: 'Buscar', icon: Search },
    isLoggedIn
      ? { to: '/userLibrary', label: 'Biblioteca', icon: Library }
      : { to: '/auth?tab=login', label: 'Entrar', icon: User },
  ]

  const handleClick = (event: MouseEvent, to: string) => {
    if (to === '/search' && pathname.startsWith('/search')) {
      // O foco precisa sair de dentro do toque, senão o iPhone não abre o teclado.
      const field = document.getElementById(SEARCH_FIELD_ID)
      if (field) {
        event.preventDefault()
        field.focus()
      }
      return
    }
    // Só a query muda (?page=, ?tab=): o layout não rola sozinho nesse caso.
    const [path, query = ''] = to.split('?')
    if (pathname === path && search.slice(1) !== query) window.scrollTo(0, 0)
  }

  return (
    <nav
      aria-label="Barra de navegação"
      className="fixed inset-x-0 bottom-0 z-[60] grid grid-cols-4 border-t border-dark-border bg-dark-bg-light pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] md:hidden"
    >
      {tabs.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={label}
          to={to}
          onClick={event => handleClick(event, to)}
          className={tabClass}
        >
          <Icon className="size-5" aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
