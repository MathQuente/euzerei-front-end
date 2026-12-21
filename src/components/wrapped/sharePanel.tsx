import { Download, Share2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useCoverTint } from '../../hooks/useCoverTint'
import { notify } from '../../utils/notify'
import { renderShareImage, shareFileName } from '../../utils/wrapped/shareImage'
import type { WrappedModel } from '../../utils/wrapped/model'

interface Props {
  model: WrappedModel
  handle: string
  showHandle: boolean
  onShowHandle: (value: boolean) => void
  variant: 'phone' | 'desk'
}

export function SharePanel({
  model,
  handle,
  showHandle,
  onShowHandle,
  variant,
}: Props) {
  const tint = useCoverTint(model.ranked[0]?.coverUrl)
  const year = model.wrapped.year
  const [file, setFile] = useState<File | null>(null)
  const [failed, setFailed] = useState(false)

  // A imagem é gerada antes do toque: o menu de compartilhar do celular só
  // abre enquanto a interação do usuário ainda vale.
  useEffect(() => {
    let cancelled = false
    setFile(null)
    setFailed(false)
    renderShareImage({
      year,
      total: model.total,
      games: model.ranked,
      handle,
      showHandle,
      tint,
    })
      .then(blob => {
        if (!cancelled)
          setFile(new File([blob], shareFileName(year), { type: 'image/png' }))
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [year, model, handle, showHandle, tint])

  const download = (ready: File) => {
    const url = URL.createObjectURL(ready)
    const link = document.createElement('a')
    link.href = url
    link.download = ready.name
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const save = () => {
    if (file) download(file)
    else notify.error('Não deu para gerar a imagem. Tente de novo.')
  }

  const share = async () => {
    if (!file)
      return notify.error('Não deu para gerar a imagem. Tente de novo.')
    try {
      await navigator.share({ files: [file], title: `Meu ${year} em jogos` })
    } catch (error) {
      if ((error as Error).name !== 'AbortError') download(file)
    }
  }

  const canShare =
    file !== null && Boolean(navigator.canShare?.({ files: [file] }))
  const preparing = file === null && !failed
  const primary = variant === 'phone' ? 'btn1' : 'b1'
  const secondary = variant === 'phone' ? 'btn2' : 'b2'

  return (
    <div className={variant === 'phone' ? 'btns' : 'dshare'}>
      <label className="chk">
        <input
          type="checkbox"
          checked={showHandle}
          onChange={event => onShowHandle(event.target.checked)}
        />
        Mostrar meu @ na imagem
      </label>
      {canShare && (
        <button
          type="button"
          className={primary}
          disabled={!file}
          onClick={share}
        >
          <Share2 size={18} aria-hidden="true" /> Compartilhar
        </button>
      )}
      <button
        type="button"
        className={canShare ? secondary : primary}
        disabled={!file}
        onClick={save}
      >
        <Download size={18} aria-hidden="true" />{' '}
        {preparing ? 'Preparando…' : 'Baixar imagem'}
      </button>
    </div>
  )
}
