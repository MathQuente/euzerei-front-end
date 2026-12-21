import { Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import type { SearchBarProps } from '../interfaces/ui'
import { fieldFocus, focusRing } from '../styles/focus'

export function SearchBar({
  isMobile,
  inputRef,
  autoFocus,
  onClose,
}: SearchBarProps) {
  const { query } = useParams()
  const navigate = useNavigate()
  const { pathname, search: locationSearch } = useLocation()
  const internalInputRef = useRef<HTMLInputElement>(null)
  const [search, setSearch] = useState<string>('')

  const actualInputRef = inputRef || internalInputRef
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
      actualInputRef.current?.focus()
      const el = actualInputRef.current
      if (el) {
        const len = el.value.length
        el.setSelectionRange(len, len)
      }
    }, 30)

    return () => clearTimeout(id)
  }, [autoFocus, actualInputRef])

  const handleSearch = (e: FormEvent) => {
    e.preventDefault()
    const term = search.trim()
    if (term) {
      justSubmittedRef.current = !(
        pathname.startsWith('/search/') && query === term
      )
      const keepTab =
        pathname.startsWith('/search/') &&
        new URLSearchParams(locationSearch).get('tab') === 'pessoas'
      navigate(
        `/search/${encodeURIComponent(term)}${keepTab ? '?tab=pessoas' : ''}`
      )
      setSearch('')
      if (isMobile) {
        onClose?.()
      }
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
          ref={actualInputRef}
          className={`${
            isMobile ? 'w-full' : 'w-60'
          } pl-8 pr-7 py-1.5 bg-dark-bg-darker text-sm text-white placeholder-gray-400 rounded-lg border border-dark-border ${fieldFocus} transition-colors duration-150`}
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Buscar"
          aria-label="Buscar jogos ou pessoas"
        />
        {search && (
          <button
            type="button"
            className={`absolute right-2 text-gray-400 hover:text-gray-300 transition-colors rounded-sm ${focusRing}`}
            onClick={() => {
              setSearch('')
              actualInputRef.current?.focus()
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
