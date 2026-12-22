import { Link } from 'react-router-dom'
import { buttonClasses } from '../button'

/** Leva ao login e guarda o jogo, para a pessoa voltar a ele. */
export function SignInToAddLink({
  returnTo,
  onClick,
}: {
  returnTo: string
  onClick?: () => void
}) {
  return (
    <Link
      to="/auth?tab=login"
      className={buttonClasses({ className: 'min-h-11 w-full' })}
      onClick={() => {
        sessionStorage.setItem('redirectAfterLogin', returnTo)
        onClick?.()
      }}
    >
      Entrar para adicionar
    </Link>
  )
}
