import * as Dialog from '@radix-ui/react-dialog'
import { Download, Share2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { textAction } from '../styles/textAction'
import { canShareFiles, downloadFile, shareFile } from '../utils/shareFile'
import { Button } from './button'
import { IconButton } from './iconButton'

/** A imagem fica pronta antes do toque: o menu do aparelho não abre depois de uma espera. */
function useImageFile(
  renderKey: string | null,
  render: () => Promise<Blob>,
  fileName: string
) {
  const [result, setResult] = useState<{
    file: File
    preview: string
  } | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  // biome-ignore lint/correctness/useExhaustiveDependencies: `renderKey` resume o que `render` desenha e `attempt` refaz a pedido
  useEffect(() => {
    setResult(null)
    setFailed(false)
    if (!renderKey) return
    let cancelled = false
    let preview = ''
    render()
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
  }, [renderKey, fileName, attempt])

  return { result, failed, redraw: () => setAttempt(n => n + 1) }
}

export interface ImageDialogControls {
  onClose: () => void
  onCloseAutoFocus: (event: Event) => void
  /** Ausente quando não há endereço para divulgar. */
  link?: { onCopy: () => unknown; copied: boolean }
}

interface Props extends ImageDialogControls {
  /** `null` enquanto os dados não chegam; muda quando o desenho deve mudar. */
  renderKey: string | null
  render: () => Promise<Blob>
  fileName: string
  alt: string
  warning?: string
  /** Falha ao buscar os dados do desenho, e como buscá-los de novo. */
  sourceFailed?: boolean
  onRetry?: () => unknown
}

export function ShareImageDialog({
  renderKey,
  render,
  fileName,
  alt,
  warning,
  sourceFailed = false,
  onRetry,
  onClose,
  onCloseAutoFocus,
  link,
}: Props) {
  const { result, failed, redraw } = useImageFile(renderKey, render, fileName)
  const broken = failed || sourceFailed
  const canShare = canShareFiles([
    new File([], 'card.png', { type: 'image/png' }),
  ])

  function retry() {
    onRetry?.()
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

          {warning && (
            <p className="rounded-lg border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-sm text-amber-100">
              {warning}
            </p>
          )}

          {result && !broken ? (
            <img
              src={result.preview}
              alt={alt}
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

          {link && (
            <>
              <p className="text-center text-xs text-gray-400">
                A imagem não é clicável. No Instagram, cole o endereço na
                figurinha de link.
              </p>
              <button
                type="button"
                onClick={link.onCopy}
                className={`min-h-11 text-sm ${textAction}`}
              >
                {link.copied ? 'Link copiado' : 'Copiar link'}
              </button>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
