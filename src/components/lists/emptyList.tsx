import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useUserLists } from '../../hooks/useLists'
import { focusRing } from '../../styles/focus'
import type { GameList } from '../../types/lists'
import { userPath } from '../../utils/userPath'
import { textLink } from '../homeComponents/styles'
import { ListCard } from './listCard'

const SLOTS = [2, 3, 4, 5, 6]
const OTHERS = 4
const grid = 'grid list-none grid-cols-3 gap-2 p-0 sm:gap-4 md:grid-cols-6'
const slot = 'aspect-[3/4] rounded-lg bg-dark-bg-light'

/** Para o dono, as posições já aparecem e a primeira é o botão. */
function OwnerSlots({ list }: { list: GameList }) {
  return (
    <ul className={`${grid} mt-6`}>
      <li>
        <Link
          to={`/listas/${list.id}/editar`}
          className={`flex aspect-[3/4] flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-primary-light bg-primary/15 p-1 text-center text-sm font-semibold text-white hover:bg-primary/25 ${focusRing}`}
        >
          <Plus className="size-6 text-primary-link" aria-hidden="true" />
          Adicionar jogos
        </Link>
      </li>
      {SLOTS.map(position => (
        <li
          key={position}
          aria-hidden="true"
          className={`${slot} grid place-items-center font-display text-2xl font-extrabold text-gray-600`}
        >
          {list.ranked && position}
        </li>
      ))}
    </ul>
  )
}

export function EmptyList({ list }: { list: GameList }) {
  const owner = list.owner.userName ?? 'alguém'
  const { data } = useUserLists(list.owner.id, {
    limit: OTHERS + 1,
    enabled: !list.isOwner,
  })

  if (list.isOwner) return <OwnerSlots list={list} />

  const others = data?.lists.filter(other => other.id !== list.id) ?? []

  return (
    <>
      <div className="relative mt-6">
        <div
          aria-hidden="true"
          className={`${grid} [mask-image:linear-gradient(#000_30%,transparent)]`}
        >
          {[1, ...SLOTS].map(position => (
            <div key={position} className={slot} />
          ))}
        </div>
        <div className="absolute left-1/2 top-1/2 w-max max-w-[calc(100%-1.5rem)] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-dark-border bg-dark-bg-light px-6 py-4 text-center shadow-xl">
          <p className="font-semibold text-white">
            Essa lista ainda não tem jogos
          </p>
          <p className="mt-1 text-sm text-gray-400">
            @{owner} está montando.
            {others.length > 0 && ' Enquanto isso, veja outras.'}
          </p>
        </div>
      </div>

      {others.length > 0 && (
        <section className="mt-6 border-t border-dark-border pt-5">
          <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-extrabold text-white">
              Outras listas de @{owner}
            </h2>
            <Link to={`${userPath(list.owner)}/listas`} className={textLink}>
              Ver todas
            </Link>
          </div>
          <ul className="grid list-none grid-cols-2 gap-4 p-0 md:grid-cols-4">
            {others.slice(0, OTHERS).map(other => (
              <li key={other.id} className="min-w-0">
                <ListCard list={other} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
