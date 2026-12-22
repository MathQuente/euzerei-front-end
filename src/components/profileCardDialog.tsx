import * as Dialog from '@radix-ui/react-dialog'
import { Download, Share2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useFavoriteGames } from '../hooks/useFavoriteGames'
import { textAction } from '../styles/textAction'
import type { TotalPerStatus } from '../types/games'
import { renderProfileCard } from '../utils/profileCard/draw'
import {
  type ProfileCardModel,
  buildProfileCard,
  profileCardFileName,
} from '../utils/profileCard/model'
import { canShareFiles, downloadFile, shareFile } from '../utils/shareFile'
import { Button } from './button'
import { IconButton } from './iconButton'

export interface ProfileCardSource {
  userId: string
  userName: string | null | undefined
  profilePicture: string | null | undefined
  gamesAmount: number
  totalHoursPlayed: number
  totalPerStatus: TotalPerStatus[] | undefined
  totalsFailed: boolean
  retryTotals: () => unknown
}

/** A imagem fica pronta antes do toque: o menu do aparelho não abre depois de uma espera. */
function useCardFile(model: ProfileCardModel | null, fileName: string) {
  const [result, setResult] = useState<{
    file: File
    preview: string
  } | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const key = model ? JSON.stringify(model) : null

  // biome-ignore lint/correctness/useExhaustiveDependencies: `key` é o modelo serializado e `attempt` refaz a pedido
  useEffect(() => {
    setResult(null)
    setFailed(false)
    if (!key) return
    let cancelled = false
    let preview = ''
    renderProfileCard(JSON.parse(key))
      .then(blob => {
        if (cancelled) return
        preview = URL.createObjectURL(blob)
        setResult({
          file: new File([blob], fileName, { type: 'image/png' }),
          preview,
        })
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [key, fileName, attempt])

  return { result, failed, redraw: () => setAttempt(n => n + 1) }
}

interface Props {
  source: ProfileCardSource
  onClose: () => void
  onCloseAutoFocus: (event: Event) => void
  onCopyLink: () => unknown
  copied: boolean
}

export function ProfileCardDialog({
  source,
  onClose,
  onCloseAutoFocus,
  onCopyLink,
  copied,
}: Props) {
  const {
    favorites,
    isLoading,
    isError: favoritesFailed,
    refetch,
  } = useFavoriteGames(source.userId)
  const { totalPerStatus } = source
  const model =
    totalPerStatus && !isLoading && !favoritesFailed
      ? buildProfileCard({
          ...source,
          played:
            totalPerStatus.find(t => t.status === 'PLAYED')?.totalGames ?? 0,
          favorites,
        })
      : null
  const { result, failed, redraw } = useCardFile(
    model,
    profileCardFileName(source.userName)
  )
  const broken = failed || favoritesFailed || source.totalsFailed
  const canShare = canShareFiles([
    new File([], 'card.png', { type: 'image/png' }),
  ])

  function retry() {
    if (favoritesFailed) refetch()
    if (source.totalsFailed) source.retryTotals()
    redraw()
  }

  return (
    <Dialog.Root open onOpenChange={open => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="bg-black/70 inset-0 fixed z-confirm" />
        <Dialog.Content
          aria-describedby={undefined}
          onCloseAutoFocus={onCloseAutoFocus}
          className="w-[calc(100vw-2rem)] max-w-[380px] fixed bg-dark-bg-lighter text-white top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-xl z-confirm-content p-5 flex flex-col gap-2 max-h-[calc(100dvh-2rem)] overflow-y-auto"
        >
          <div className="flex items-center justify-between gap-2">
            <Dialog.Title className="font-semibold">
              Imagem para o Instagram
            </Dialog.Title>
            <Dialog.Close asChild>
              <IconButton variant="bare" aria-label="Fechar">
                <X className="size-5" aria-hidden="true" />
              </IconButton>
            </Dialog.Close>
          </div>

          {result && !broken ? (
            <img
              src={result.preview}
              alt={`Card do perfil ${model?.handle ?? ''}`.trim()}
              className="aspect-[9/16] h-[min(20rem,45dvh)] shrink-0 self-center rounded-lg"
            />
          ) : (
            <output className="grid aspect-[9/16] h-[min(20rem,45dvh)] shrink-0 place-items-center self-center rounded-lg bg-dark-bg-darker p-3 text-center text-sm text-gray-400">
              {broken ? 'Não deu para gerar a imagem.' : 'Preparando…'}
            </output>
          )}

          {broken ? (
            <Button variant="primary" className="min-h-11" onClick={retry}>
              Tentar de novo
            </Button>
          ) : (
            <>
              {canShare && (
                <Button
                  variant="primary"
                  className="min-h-11 gap-2"
                  disabled={!result}
                  onClick={() => result && shareFile(result.file)}
                >
                  <Share2 className="size-4" aria-hidden="true" />
                  Compartilhar imagem
                </Button>
              )}
              <Button
                variant={canShare ? 'secondary' : 'primary'}
                className="min-h-11 gap-2"
                disabled={!result}
                onClick={() => result && downloadFile(result.file)}
              >
                <Download className="size-4" aria-hidden="true" />
                Baixar imagem
              </Button>
            </>
          )}

          <p className="text-center text-xs text-gray-400">
            A imagem não é clicável. No Instagram, cole o endereço na figurinha
            de link.
          </p>
          <button
            type="button"
            onClick={onCopyLink}
            className={`min-h-11 text-sm ${textAction}`}
          >
            {copied ? 'Link copiado' : 'Copiar link'}
          </button>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
