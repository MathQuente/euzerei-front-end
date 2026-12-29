import { type FormEvent, useRef, useState } from 'react'
import { useCreateList } from '../../hooks/useLists'
import type { ListDetails } from '../../types/lists'
import { Button } from '../button'
import { ListDialog } from './listDialog'
import { ListFields } from './listFields'

const EMPTY: ListDetails = {
  title: '',
  description: null,
  ranked: false,
  visibility: 'PUBLIC',
}

export function NewListDialog({
  submitLabel,
  onClose,
  onCreated,
}: {
  submitLabel: string
  onClose: () => void
  onCreated: (listId: string) => void
}) {
  const [details, setDetails] = useState(EMPTY)
  const { mutate, isPending } = useCreateList()
  // `isPending` só chega no próximo render; o clique duplo chega antes.
  const sending = useRef(false)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    // O portal não impede o envio de subir para o formulário de quem abriu.
    event.stopPropagation()
    if (!details.title.trim() || sending.current) return
    sending.current = true
    mutate(details, {
      onSuccess: ({ id }) => onCreated(id),
      onError: () => {
        sending.current = false
      },
    })
  }

  return (
    <ListDialog
      title="Nova lista"
      description="Dá para mudar tudo depois."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <ListFields value={details} onChange={setDetails} />
        <Button
          type="submit"
          size="md"
          loading={isPending}
          disabled={!details.title.trim()}
        >
          {submitLabel}
        </Button>
      </form>
    </ListDialog>
  )
}
