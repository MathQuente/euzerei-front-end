import { Link } from 'react-router-dom'
import { focusRing } from '../../styles/focus'
import type { ListGame } from '../../types/lists'
import { gamePath } from '../../utils/gamePath'
import { coverLink } from '../homeComponents/styles'
import { RankBadge } from './rankBadge'

export function ListRows({
  items,
  ranked,
  played,
}: {
  items: ListGame[]
  ranked: boolean
  played: Set<number>
}) {
  return (
    <ol className="mt-4 flex list-none flex-col gap-3 p-0">
      {items.map((item, index) => {
        const top = ranked && index < 3
        const done = played.has(item.igdbId)
        const nameRows = item.note
          ? 'self-end'
          : `row-span-2 ${done ? 'self-end sm:self-center' : 'self-center'}`
        return (
          <li
            key={item.igdbId}
            className={`grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-3.5 rounded-lg border border-dark-border bg-dark-bg-light p-3.5 sm:gap-x-5 ${ranked ? 'sm:grid-cols-[2.75rem_auto_minmax(0,1fr)_auto]' : 'sm:grid-cols-[auto_minmax(0,1fr)_auto]'}`}
          >
            {ranked && (
              <span
                className={`row-span-2 hidden text-center font-display font-extrabold sm:block ${top ? 'text-4xl text-primary-link' : 'text-2xl text-gray-400'}`}
              >
                {index + 1}
              </span>
            )}
            <div className="relative col-start-1 row-span-2 row-start-1 self-center sm:col-start-auto sm:row-start-auto">
              <Link
                to={gamePath(item)}
                className={`${coverLink} block ${top ? 'w-[4.5rem] sm:w-[6.5rem]' : 'w-[4.5rem]'}`}
                tabIndex={-1}
                aria-hidden="true"
              >
                <span className="block aspect-[3/4] overflow-hidden rounded-lg bg-dark-bg-lighter">
                  {item.coverUrl && (
                    <img
                      src={item.coverUrl}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  )}
                </span>
              </Link>
              {ranked && (
                <RankBadge
                  position={index + 1}
                  className="-left-2 -top-2 sm:hidden"
                />
              )}
            </div>
            <div className={`min-w-0 ${nameRows}`}>
              <Link
                to={gamePath(item)}
                className={`rounded-sm font-semibold text-white hover:text-primary-link ${top ? 'sm:text-lg' : ''} ${focusRing}`}
              >
                {item.name}
              </Link>
            </div>
            {done && (
              <span
                className={`col-start-2 mt-1.5 justify-self-start whitespace-nowrap rounded-full border border-green-300/35 bg-green-300/10 px-2.5 py-0.5 text-xs text-green-300 sm:col-start-auto sm:row-span-2 sm:mt-0 sm:self-start ${ranked ? 'sm:col-start-4' : 'sm:col-start-3'} sm:row-start-1 ${item.note ? 'row-start-2' : 'row-start-2 self-start'}`}
              >
                ✓ Jogado
              </span>
            )}
            {item.note && (
              <p
                className={`col-span-2 mt-3 whitespace-pre-line break-words rounded-b-xl rounded-tr-xl bg-dark-bg-lighter px-3 py-2 text-sm leading-relaxed text-gray-300 sm:col-span-1 sm:row-start-2 sm:mt-2 sm:w-fit sm:max-w-[62ch] sm:self-start ${ranked ? 'sm:col-start-3' : 'sm:col-start-2'}`}
              >
                {item.note}
              </p>
            )}
          </li>
        )
      })}
    </ol>
  )
}
