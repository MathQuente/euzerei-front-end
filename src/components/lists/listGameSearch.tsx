import { useQuery } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { api } from '../../hooks/useApi'
import type { GameBase } from '../../types/games'
import type { ListGame } from '../../types/lists'
import { MAX_LIST_ITEMS } from '../../utils/gameList'
import { Button } from '../button'
import { inlineAction } from '../homeComponents/styles'
import { listFieldClass } from './listFields'

const RESULTS = 12
const DELAY_MS = 250

export function ListGameSearch({
  items,
  ranked,
  onAdd,
}: {
  items: ListGame[]
  ranked: boolean
  onAdd: (game: GameBase) => void
}) {
  const [text, setText] = useState('')
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const full = items.length >= MAX_LIST_ITEMS

  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(text.trim()), DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [text])

  const searching = !full && query !== '' && text.trim() !== ''
  const { data, isLoading, isError, refetch } = useQuery<{
    games: GameBase[]
  }>({
    queryKey: ['listSearch', query],
    queryFn: () => api.searchGames(query, 1, RESULTS),
    enabled: searching,
  })
  const results = searching ? (data?.games ?? []).slice(0, RESULTS) : []
  const position = new Map(items.map((item, index) => [item.igdbId, index + 1]))

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="list-search" className="text-sm text-gray-300">
        Adicionar jogo · {items.length} de {MAX_LIST_ITEMS}
      </label>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-500"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          id="list-search"
          type="search"
          value={text}
          disabled={full}
          autoComplete="off"
          maxLength={100}
          placeholder="Buscar no catálogo"
          onChange={event => setText(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Escape') setText('')
          }}
          className={`${listFieldClass} min-h-11 pl-9 disabled:opacity-60`}
        />
      </div>

      {full && (
        <p className="text-sm text-amber-200">
          A lista chegou a {MAX_LIST_ITEMS} jogos. Remova um para adicionar
          outro.
        </p>
      )}

      {searching && (
        <div
          className="max-h-[min(20rem,45vh)] overflow-y-auto rounded-lg border border-dark-field-border"
          aria-live="polite"
        >
          {isLoading ? (
            <p className="p-3 text-sm text-gray-400">Buscando…</p>
          ) : isError ? (
            <p className="p-3 text-sm text-gray-300">
              Não foi possível buscar.{' '}
              <button
                type="button"
                onClick={() => refetch()}
                className={inlineAction}
              >
                Tentar de novo
              </button>
            </p>
          ) : results.length === 0 ? (
            <p className="p-3 text-sm text-gray-400">
              Nenhum jogo com “{query}”.
            </p>
          ) : (
            <ul className="py-1">
              {results.map(game => (
                <li
                  key={game.igdbId}
                  className="flex items-center gap-3 px-3 py-1.5"
                >
                  <span className="aspect-[3/4] w-9 shrink-0 overflow-hidden rounded bg-dark-bg-light">
                    {game.coverUrl && (
                      <img
                        src={game.coverUrl}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    )}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm text-white">
                    {game.name}
                  </span>
                  {position.has(game.igdbId) ? (
                    <span className="shrink-0 text-xs text-green-300">
                      ✓ Na lista
                      {ranked && ` (nº ${position.get(game.igdbId)})`}
                    </span>
                  ) : (
                    <Button
                      type="button"
                      variant="secondary"
                      aria-label={`Adicionar ${game.name}`}
                      onClick={() => {
                        onAdd(game)
                        inputRef.current?.focus()
                      }}
                    >
                      Adicionar
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
