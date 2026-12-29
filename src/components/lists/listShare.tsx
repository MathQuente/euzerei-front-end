import type { GameList } from '../../types/lists'
import { renderListCard } from '../../utils/listCard/draw'
import { buildListCard, listCardFileName } from '../../utils/listCard/model'
import { listPath } from '../../utils/listMeta'
import { type ImageDialogControls, ShareImageDialog } from '../shareImageDialog'
import { ShareMenu } from '../shareMenu'

function ListCardDialog({
  list,
  ...controls
}: ImageDialogControls & { list: GameList }) {
  const model = buildListCard(list)
  return (
    <ShareImageDialog
      {...controls}
      renderKey={JSON.stringify(model)}
      render={() => renderListCard(model)}
      fileName={listCardFileName(list.title)}
      alt={`Imagem da lista ${list.title}`}
      warning={
        list.visibility === 'PRIVATE'
          ? 'Esta lista é privada: só você consegue abrir. A imagem não leva ninguém até ela.'
          : undefined
      }
    />
  )
}

/**
 * Lista pública divulga o endereço; a privada, só a imagem (o dono); oculta,
 * nada. Sem jogos não há imagem e sobra copiar o endereço.
 */
export function ListShare({ list }: { list: GameList }) {
  const isPublic = list.visibility === 'PUBLIC'
  const empty = list.items.length === 0
  if (list.hidden || (empty && !isPublic)) return null

  const url = `${window.location.origin}${listPath(list.id)}`
  return (
    <ShareMenu
      size="md"
      className="whitespace-nowrap max-md:flex-1"
      link={isPublic ? { title: list.title, url } : undefined}
      copyOnly={empty}
      image={
        empty
          ? undefined
          : controls => <ListCardDialog list={list} {...controls} />
      }
    />
  )
}
