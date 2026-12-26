import {
  type Announcements,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { isAxiosError } from 'axios'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Button } from '../components/button'
import { inlineAction } from '../components/homeComponents/styles'
import { ListEditorItem } from '../components/lists/listEditorItem'
import { ListFields } from '../components/lists/listFields'
import { ListGameSearch } from '../components/lists/listGameSearch'
import { StatusMessage } from '../components/statusMessage'
import { UnsavedChangesGuard } from '../components/unsavedChangesGuard'
import { ERROR_MESSAGES } from '../constants/messages'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useList, useSaveList } from '../hooks/useLists'
import type { GameBase } from '../types/games'
import type { GameList, ListGame } from '../types/lists'
import {
  type ListDraft,
  addGame,
  isListDirty,
  moveItem,
  toSaveBody,
} from '../utils/gameList'
import { notify } from '../utils/notify'

export function ListEditPage() {
  const { listId = '' } = useParams()
  const { data, isError, isFetchedAfterMount, refetch } = useList(listId, {
    editing: true,
  })
  const [loaded, setLoaded] = useState<GameList | null>(null)
  const [attempt, setAttempt] = useState(0)

  useDocumentTitle('Editar lista')

  // O rascunho parte de uma resposta nova e nunca é trocado por um refetch.
  if (isFetchedAfterMount && data && loaded?.id !== listId) setLoaded(data)

  const reload = async () => {
    const result = await refetch()
    if (!result.data) return
    setLoaded(result.data)
    setAttempt(value => value + 1)
  }

  if (loaded && loaded.id === listId) {
    if (!loaded.isOwner) return <Navigate to={`/listas/${listId}`} replace />
    return (
      <ListEditor
        key={`${listId}-${attempt}`}
        list={loaded}
        onReload={reload}
      />
    )
  }

  if (isError) {
    return (
      <StatusMessage
        variant="error"
        icon="offline"
        title="Não foi possível abrir a lista"
        description="Ela pode ter sido apagada. Tente de novo."
        primaryAction={
          <Button variant="secondary" size="md" onClick={() => refetch()}>
            Tentar de novo
          </Button>
        }
      />
    )
  }

  return (
    <div
      className="mt-4 h-96 animate-pulse rounded-lg bg-dark-bg-light"
      aria-busy="true"
    />
  )
}

function ListEditor({
  list,
  onReload,
}: {
  list: GameList
  onReload: () => void
}) {
  const [draft, setDraft] = useState<ListDraft>(list)
  const [saved, setSaved] = useState<ListDraft>(list)
  const [done, setDone] = useState(false)
  const [stale, setStale] = useState(false)
  const navigate = useNavigate()
  const { mutate: save, isPending } = useSaveList(list.id)

  const dirty = isListDirty(draft, saved)
  // Um segundo PUT com a mesma versão voltaria como conflito falso.
  const sending = useRef(false)

  // Só sai depois que o rascunho vira o salvo: senão o aviso bloquearia o Salvar.
  useEffect(() => {
    if (!done) return
    // Mudou algo enquanto salvava: fica no editor.
    if (dirty) setDone(false)
    else navigate(`/listas/${list.id}`, { replace: true })
  }, [done, dirty, list.id, navigate])

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 150, tolerance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const setItems = useCallback((change: (items: ListGame[]) => ListGame[]) => {
    setDraft(current => ({ ...current, items: change(current.items) }))
  }, [])

  const move = useCallback(
    (igdbId: number, to: number) =>
      setItems(items =>
        moveItem(
          items,
          items.findIndex(item => item.igdbId === igdbId),
          to
        )
      ),
    [setItems]
  )
  const remove = useCallback(
    (igdbId: number) =>
      setItems(items => items.filter(item => item.igdbId !== igdbId)),
    [setItems]
  )
  const setNote = useCallback(
    (igdbId: number, note: string) =>
      setItems(items =>
        items.map(item => (item.igdbId === igdbId ? { ...item, note } : item))
      ),
    [setItems]
  )

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    move(
      Number(active.id),
      draft.items.findIndex(item => item.igdbId === over.id)
    )
  }

  const describe = (id: string | number) =>
    draft.items.find(item => item.igdbId === id)?.name ?? 'Jogo'
  const positionOf = (id: string | number) =>
    `posição ${draft.items.findIndex(item => item.igdbId === id) + 1} de ${draft.items.length}`
  const announcements: Announcements = {
    onDragStart: ({ active }) => `${describe(active.id)} selecionado.`,
    onDragOver: ({ active, over }) =>
      over ? `${describe(active.id)} na ${positionOf(over.id)}.` : undefined,
    onDragEnd: ({ active, over }) =>
      over ? `${describe(active.id)} solto na ${positionOf(over.id)}.` : '',
    onDragCancel: ({ active }) =>
      `${describe(active.id)} voltou para onde estava.`,
  }

  const handleSave = () => {
    if (sending.current) return
    sending.current = true
    save(toSaveBody(draft), {
      onSuccess: ({ version }) => {
        setSaved({ ...draft, version })
        setDraft(current => ({ ...current, version }))
        setDone(true)
      },
      onError: error => {
        if (isAxiosError(error) && error.response?.status === 409) {
          setStale(true)
          return
        }
        notify.failure(error, ERROR_MESSAGES.saveList)
      },
      onSettled: () => {
        sending.current = false
      },
    })
  }

  return (
    <>
      <h1 className="mt-4 font-display text-xl font-extrabold text-white">
        Editando lista
      </h1>

      <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
        <div className="flex flex-col gap-3 lg:w-80 lg:shrink-0">
          <ListFields
            value={draft}
            // Só os quatro campos: `ListFields` devolve o rascunho inteiro.
            onChange={({ title, description, ranked, visibility }) =>
              setDraft(current => ({
                ...current,
                title,
                description,
                ranked,
                visibility,
              }))
            }
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <ListGameSearch
            items={draft.items}
            ranked={draft.ranked}
            onAdd={(game: GameBase) => setItems(items => addGame(items, game))}
          />

          {draft.items.length === 0 ? (
            <p className="text-sm text-gray-400">
              Busque um jogo acima para começar.
            </p>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
              accessibility={{
                announcements,
                screenReaderInstructions: {
                  draggable:
                    'Aperte espaço para pegar o jogo, use as setas para mover e espaço para soltar. Esc cancela.',
                },
              }}
            >
              <SortableContext
                items={draft.items.map(item => item.igdbId)}
                strategy={verticalListSortingStrategy}
              >
                <ol className="flex list-none flex-col gap-2 p-0">
                  {draft.items.map((item, index) => (
                    <ListEditorItem
                      key={item.igdbId}
                      item={item}
                      index={index}
                      ranked={draft.ranked}
                      onMove={move}
                      onRemove={remove}
                      onNote={setNote}
                    />
                  ))}
                </ol>
              </SortableContext>
            </DndContext>
          )}
        </div>
      </div>

      <div className="sticky bottom-[calc(var(--bottom-bar-height)+env(safe-area-inset-bottom))] z-20 mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-dark-border bg-dark-bg py-3 md:bottom-0">
        {stale ? (
          // biome-ignore lint/a11y/useSemanticElements: não há elemento nativo para alerta
          <p role="alert" className="mr-auto text-sm text-amber-200">
            Esta lista mudou em outro lugar. Recarregar descarta o que você
            mudou aqui.{' '}
            <button type="button" onClick={onReload} className={inlineAction}>
              Recarregar lista
            </button>
          </p>
        ) : (
          dirty && (
            <p className="mr-auto text-sm text-amber-200 max-sm:w-full">
              Alterações ainda não salvas
            </p>
          )
        )}
        <Button
          type="button"
          variant="secondary"
          size="md"
          disabled={isPending}
          onClick={() => navigate(`/listas/${list.id}`)}
          className="max-sm:flex-1"
        >
          Cancelar
        </Button>
        <Button
          type="button"
          size="md"
          disabled={!dirty || !draft.title.trim() || stale}
          loading={isPending}
          onClick={handleSave}
          className="max-sm:flex-1"
        >
          Salvar
        </Button>
      </div>

      <UnsavedChangesGuard
        dirty={dirty}
        description="As mudanças nesta lista serão perdidas."
      />
    </>
  )
}
