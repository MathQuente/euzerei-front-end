import { ArrowRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useWrapped } from '../../hooks/useWrapped'
import { plural } from '../../utils/wrapped/format'
import { wrappedBannerYear } from '../../utils/wrapped/bannerYear'
import { rowLink } from './styles'

function Banner({ userId, year }: { userId: string; year: number }) {
  const { data } = useWrapped(userId, year)
  if (!data) return null
  return (
    <Link
      to={`/retrospectiva/${year}`}
      className={`${rowLink} mt-6 border border-dark-border bg-dark-bg-light px-4 py-3 lg:max-w-2xl`}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-dark-bg-lighter text-primary-link">
        <Sparkles className="size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display font-extrabold text-white">
          Sua retrospectiva de {year} está pronta
        </span>
        <span className="block text-sm text-gray-300">
          {data.total} {plural(data.total, 'jogo zerado', 'jogos zerados')} em{' '}
          {year}. Veja como foi.
        </span>
      </span>
      <ArrowRight className="size-5 text-gray-300" aria-hidden="true" />
    </Link>
  )
}

/** Só em janeiro, e só para quem zerou algo no ano (sem retrospectiva, nada aparece). */
export function WrappedBanner() {
  const { user } = useAuth()
  const year = wrappedBannerYear(new Date())
  if (!user?.id || year === null) return null
  return <Banner userId={user.id} year={year} />
}
