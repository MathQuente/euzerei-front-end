import { Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import type { SearchBarProps } from '../interfaces/ui'
import { fieldFocus, focusRing } from '../styles/focus'

export const SEARCH_FIELD_ID = 'busca-pagina'

/**
 * `page` é o campo das telas de busca: mantém o termo, fecha o teclado ao enviar
 * e usa 16px de letra, abaixo disso o iPhone dá zoom ao focar.
 */
export function SearchBar({
  page,
  autoFocus,
  className,
  placeholder = 'Buscar',
}: SearchBarProps) {
  const { query } = useParams()
  const navigate = useNavigate()
  const { pathname, search: locationSearch } = useLocation()
  const inputRef = useRef<HTMLInputElement>(null)
  const [search, setSearch] = useState<string>('')

  const justSubmittedRef = useRef(false)

  // biome-ignore lint/correctness/useExhaustiveDependencies(pathname): pathname só dispara o efeito, o campo volta ao termo da URL ao trocar de rota
  useEffect(() => {
    if (justSubmittedRef.current) {
      justSubmittedRef.current = false
      return
    }
    setSearch(query ?? '')
  }, [pathname, query])

  useEffect(() => {
    if (!autoFocus) return

    const id = window.setTimeout(() => {
      inputRef.current?.focus()
      const el = inputRef.current
      if (el) {
        const len = el.value.length
        el.setSelectionRange(len, len)
      }
    }, 30)

    return () => clearTimeout(id)
  }, [autoFocus])

  const handleSearch = (e: FormEvent) => {
    e.preventDefault()
    const term = search.trim()
    if (term) {
      justSubmittedRef.current =
        !page && !(pathname.startsWith('/search/') && query === term)
      const keepTab =
        pathname.startsWith('/search/') &&
        new URLSearchParams(locationSearch).get('tab') === 'pessoas'
      navigate(
        `/search/${encodeURIComponent(term)}${keepTab ? '?tab=pessoas' : ''}`
      )
      if (page) inputRef.current?.blur()
      else setSearch('')
    }
  }

  return (
    <form
      // biome-ignore lint/a11y/useSemanticElements: <form role="search"> é o padrão ARIA; o elemento <search> é recente demais para depender dele
      onSubmit={handleSearch}
      role="search"
      aria-label="Buscar jogos ou pessoas"
    >
      <div className="relative flex items-center">
        <Search className="absolute left-2.5 text-gray-400 pointer-events-none size-4" />
        <input
          ref={inputRef}
          id={page ? SEARCH_FIELD_ID : undefined}
          className={`${page ? 'h-11 w-full text-base' : `py-1.5 text-base md:text-sm ${className ?? 'w-60'}`} pl-8 pr-7 bg-dark-bg-darker text-white placeholder-gray-400 rounded-md border border-dark-field-border ${fieldFocus} transition-colors duration-150`}
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={placeholder}
          aria-label="Buscar jogos ou pessoas"
        />
        {search && (
          <button
            type="button"
            className={`absolute right-2 text-gray-400 hover:text-gray-300 transition-colors rounded-sm ${focusRing}`}
            onClick={() => {
              setSearch('')
              inputRef.current?.focus()
            }}
            title="Limpar busca"
            aria-label="Limpar busca"
          >
            <X size={15} />
          </button>
        )}
      </div>
    </form>
  )
}
