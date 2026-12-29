import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, X } from 'lucide-react'
import { memo, useState } from 'react'
import { focusRing } from '../../styles/focus'
import { textAction } from '../../styles/textAction'
import type { ListGame } from '../../types/lists'
import { LIST_NOTE_MAX } from '../../utils/gameList'
import { listFieldClass } from './listFields'

const iconButton = `grid size-11 shrink-0 place-items-center rounded-md text-gray-400 hover:text-white ${focusRing}`

export const ListEditorItem = memo(function ListEditorItem({
  item,
  index,
  ranked,
  onMove,
  onRemove,
  onNote,
}: {
  item: ListGame
  index: number
  ranked: boolean
  onMove: (igdbId: number, to: number) => void
  onRemove: (igdbId: number) => void
  onNote: (igdbId: number, note: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [target, setTarget] = useState('')
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.igdbId })

  const move = () => {
    const position = Number(target)
    if (Number.isInteger(position) && position > 0) {
      onMove(item.igdbId, position - 1)
    }
    setTarget('')
  }

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`rounded-lg border ${isDragging ? 'relative z-10 border-primary-light bg-dark-bg-lighter shadow-xl shadow-black/50' : 'border-dark-border bg-dark-bg-light'}`}
    >
      <div className="flex items-center gap-2 px-0.5 py-1.5">
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={`Arrastar ${item.name}`}
          className={`${iconButton} cursor-grab touch-none active:cursor-grabbing`}
        >
          <GripVertical className="size-5" aria-hidden="true" />
        </button>
        {ranked && (
          <span className="w-8 shrink-0 text-center font-display font-extrabold text-white">
            {index + 1}
          </span>
        )}
        <span className="aspect-[3/4] w-9 shrink-0 overflow-hidden rounded bg-dark-bg-lighter">
          {item.coverUrl && (
            <img
              src={item.coverUrl}
              alt=""
              loading="lazy"
              draggable={false}
              className="h-full w-full object-cover"
            />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-white">{item.name}</p>
          <button
            type="button"
            aria-expanded={open}
            aria-label={`${open ? 'Fechar' : 'Nota e posição'}: ${item.name}`}
            onClick={() => setOpen(value => !value)}
            className={`min-h-11 text-corpo-s sm:min-h-8 ${textAction}`}
          >
            {open ? 'Fechar' : 'Nota e posição'}
          </button>
        </div>
        <button
          type="button"
          aria-label={`Remover ${item.name}`}
          onClick={() => onRemove(item.igdbId)}
          className={iconButton}
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
      {open && (
        <div className="flex flex-col gap-2 px-3 pb-3">
          <label className="flex flex-col gap-1 text-sm text-gray-300">
            Nota (até {LIST_NOTE_MAX})
            <textarea
              rows={2}
              maxLength={LIST_NOTE_MAX}
              value={item.note ?? ''}
              onChange={event => onNote(item.igdbId, event.target.value)}
              className={listFieldClass}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-gray-300">
            Mover para a posição
            <input
              type="number"
              inputMode="numeric"
              min={1}
              value={target}
              placeholder={String(index + 1)}
              onChange={event => setTarget(event.target.value)}
              onBlur={move}
              onKeyDown={event => {
                if (event.key !== 'Enter') return
                event.preventDefault()
                move()
              }}
              className={`${listFieldClass} w-24`}
            />
          </label>
        </div>
      )}
    </li>
  )
})
