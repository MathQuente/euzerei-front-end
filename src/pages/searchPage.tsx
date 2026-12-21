import { Link } from 'react-router-dom'
import { SearchBar } from '../components/searchBar'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { focusRing } from '../styles/focus'

export function SearchPage() {
  useDocumentTitle('Busca')

  return (
    <div className="mt-2 flex flex-col gap-3">
      <h1 className="font-display text-xl font-extrabold text-white">Buscar</h1>
      <div className="md:hidden">
        <SearchBar page autoFocus />
      </div>
      <p className="text-sm text-gray-400">
        Busque um jogo pelo nome ou uma pessoa pelo @.
      </p>
      <Link
        to="/games"
        className={`w-fit rounded-sm text-sm text-primary-link hover:underline ${focusRing}`}
      >
        Ver o catálogo de jogos
      </Link>
    </div>
  )
}
