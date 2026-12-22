import { isShareCancel } from './profileShare'

export function canShareFiles(files: File[]) {
  return Boolean(navigator.canShare?.({ files }))
}

export function downloadFile(file: File) {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Abre o menu do aparelho; se ele falhar por outro motivo que não o cancelar, baixa. */
export async function shareFile(file: File, data: ShareData = {}) {
  try {
    await navigator.share({ ...data, files: [file] })
  } catch (error) {
    // InvalidStateError: segundo toque com o menu do aparelho ainda aberto.
    const busy =
      error instanceof DOMException && error.name === 'InvalidStateError'
    if (!busy && !isShareCancel(error)) downloadFile(file)
  }
}
