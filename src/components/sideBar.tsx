import { Link, NavLink } from 'react-router-dom'
import logo from '../assets/euzerei-logo.svg'
import { useAuth } from '../hooks/useAuth'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { focusRing } from '../styles/focus'
import { buttonClasses } from './button'
import { AccountMenu } from './nav/accountMenu'
import { BottomBar } from './nav/bottomBar'
import { NotificationBell } from './notifications/notificationBell'
import { SearchBar } from './searchBar'
import { SeasonToggle } from './seasonal/seasonToggle'

const navFocus = `${focusRing} rounded-sm`

const desktopNavLinkClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm transition-colors ${navFocus} ${
    isActive ? 'text-white font-semibold' : 'text-gray-300 hover:text-white'
  }`

export function SideBar() {
  const { user } = useAuth()
  // Abaixo de 1024px o campo é estreito e o texto longo seria cortado.
  const searchPlaceholder = useMediaQuery('(min-width: 1024px)')
    ? 'Jogos e pessoas'
    : 'Buscar'
  const account = user?.id ? { ...user, id: user.id } : null
  const searchField = (
    <SearchBar className="w-36 lg:w-60" placeholder={searchPlaceholder} />
  )

  return (
    <>
      <div className="season-header flex md:hidden items-center justify-between w-full py-2 border-b border-dark-border mb-4">
        <Link to="/" className={focusRing}>
          <div className="season-logo">
            <img
              src={logo}
              alt="EuZerei"
              className="h-6 w-auto min-[360px]:h-7"
            />
          </div>
        </Link>
        <div className="flex items-center gap-1">
          {account ? (
            <>
              <NotificationBell userId={account.id} />
              <AccountMenu user={account} />
            </>
          ) : (
            <>
              <SeasonToggle />
              <Link
                to="/auth?tab=signUp"
                className={buttonClasses({ className: 'min-h-10' })}
              >
                Criar conta
              </Link>
            </>
          )}
        </div>
      </div>

      <nav
        aria-label="Principal"
        className="season-header hidden md:flex items-center justify-between w-full py-3 border-b border-dark-border mb-6"
      >
        <Link to="/" className={focusRing}>
          <div className="season-logo">
            <img src={logo} alt="EuZerei" className="h-7 w-auto" />
          </div>
        </Link>

        {account ? (
          <div className="flex items-center gap-5">
            <NavLink to="/" end className={desktopNavLinkClass}>
              Início
            </NavLink>
            <NavLink to="/userLibrary" className={desktopNavLinkClass}>
              Minha Biblioteca
            </NavLink>
            <NavLink to="/games" className={desktopNavLinkClass}>
              Jogos
            </NavLink>
            {searchField}
            <NotificationBell userId={account.id} />
            <AccountMenu user={account} />
          </div>
        ) : (
          <div className="flex items-center gap-5">
            <NavLink to="/" end className={desktopNavLinkClass}>
              Início
            </NavLink>
            <NavLink to="/games" className={desktopNavLinkClass}>
              Jogos
            </NavLink>
            <Link
              to="/auth?tab=login"
              className={`text-sm text-gray-300 hover:text-white transition-colors ${navFocus}`}
            >
              Entrar
            </Link>
            <Link to="/auth?tab=signUp" className={buttonClasses()}>
              Criar conta
            </Link>
            <SeasonToggle />
            {searchField}
          </div>
        )}
      </nav>

      <BottomBar isLoggedIn={!!account} />
    </>
  )
}
