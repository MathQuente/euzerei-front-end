import { useId } from 'react'
import { fieldFocus } from '../../styles/focus'
import type { ListDetails } from '../../types/lists'
import { LIST_DESCRIPTION_MAX, LIST_TITLE_MAX } from '../../utils/gameList'

export const listFieldClass = `block w-full rounded-md border border-dark-field-border bg-dark-bg-darker px-3 py-2 text-base text-white sm:text-sm ${fieldFocus}`

function Check({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string
  hint: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={event => onChange(event.target.checked)}
        className="mt-0.5 size-5 accent-primary"
      />
      <span className="flex flex-col">
        <span className="text-sm text-white">{label}</span>
        <span className="text-xs text-gray-400">{hint}</span>
      </span>
    </label>
  )
}

export function ListFields({
  value,
  onChange,
}: {
  value: ListDetails
  onChange: (value: ListDetails) => void
}) {
  const titleId = useId()
  const descriptionId = useId()

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={titleId} className="text-sm text-gray-300">
          Título
        </label>
        <input
          id={titleId}
          value={value.title}
          maxLength={LIST_TITLE_MAX}
          required
          placeholder="Ex.: Para zerar nas férias"
          onChange={event => onChange({ ...value, title: event.target.value })}
          className={listFieldClass}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={descriptionId} className="text-sm text-gray-300">
          Descrição (opcional)
        </label>
        <textarea
          id={descriptionId}
          value={value.description ?? ''}
          maxLength={LIST_DESCRIPTION_MAX}
          rows={3}
          onChange={event =>
            onChange({ ...value, description: event.target.value })
          }
          className={listFieldClass}
        />
      </div>
      <Check
        label="Ranqueada"
        hint="Mostra a posição de cada jogo"
        checked={value.ranked}
        onChange={ranked => onChange({ ...value, ranked })}
      />
      <Check
        label="Privada"
        hint="Só você vê; não aparece no perfil"
        checked={value.visibility === 'PRIVATE'}
        onChange={isPrivate =>
          onChange({
            ...value,
            visibility: isPrivate ? 'PRIVATE' : 'PUBLIC',
          })
        }
      />
    </>
  )
}
