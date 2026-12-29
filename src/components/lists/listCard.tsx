import { EyeOff, Heart, Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ListSummary } from '../../types/lists'
import { compactCount } from '../../utils/compactCount'
import { coverLink } from '../homeComponents/styles'

export function ListCard({ list }: { list: ListSummary }) {
  return (
    <Link
      to={`/listas/${list.id}`}
      className={`${coverLink} flex min-w-0 flex-col gap-2.5`}
    >
      <span className="flex rounded-lg border border-dark-border bg-dark-bg-light p-2.5">
        {list.gamesAmount === 0 ? (
          <span className="grid aspect-[3/4] w-[34%] place-items-center rounded-lg border border-dashed border-dark-field-border p-1 text-center text-xs text-gray-400">
            Nenhum jogo ainda
          </span>
        ) : (
          list.covers.map((cover, index) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: capas não têm id e não mudam de lugar
              key={index}
              className={`relative aspect-[3/4] w-[34%] overflow-hidden rounded-lg bg-dark-bg-lighter shadow-[4px_0_10px_rgb(0_0_0/0.45)] ${index > 0 ? '-ml-[12%]' : ''}`}
              style={{ zIndex: 4 - index }}
            >
              {cover && (
                <img
                  src={cover}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              )}
            </span>
          ))
        )}
      </span>
      <span className="flex flex-col gap-1">
        <span className="line-clamp-2 break-words text-corpo font-semibold text-white">
          {list.title}
        </span>
        <span className="flex flex-wrap items-center gap-2 text-corpo-s text-gray-400">
          {list.gamesAmount} {list.gamesAmount === 1 ? 'jogo' : 'jogos'}
          {list.ranked && ' · ranqueada'}
          {list.likesAmount > 0 && (
            <span className="inline-flex items-center gap-1">
              <Heart className="size-3.5" aria-hidden="true" />
              {compactCount(list.likesAmount)}
              <span className="sr-only">
                {list.likesAmount === 1 ? 'curtida' : 'curtidas'}
              </span>
            </span>
          )}
          {list.hidden && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/50 px-2 py-0.5 text-selo text-amber-200">
              <EyeOff className="size-3" aria-hidden="true" />
              Oculta
            </span>
          )}
          {list.visibility === 'PRIVATE' && (
            <span className="inline-flex items-center gap-1 rounded-full border border-dark-field-border px-2 py-0.5 text-selo text-gray-300">
              <Lock className="size-3" aria-hidden="true" />
              Privada
            </span>
          )}
        </span>
      </span>
    </Link>
  )
}
