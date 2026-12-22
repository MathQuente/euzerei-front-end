import { safeRedirectPath } from './safeRedirectPath'

const RETURN_KEY = 'redirectAfterSignup'
/** O mesmo prazo do link de confirmação. */
const TTL_MS = 24 * 60 * 60 * 1000

// O link do e-mail costuma abrir em outra aba, que não enxerga o sessionStorage.
export function rememberSignupReturn(now = Date.now()) {
  const path = sessionStorage.getItem('redirectAfterLogin')
  if (!path) {
    localStorage.removeItem(RETURN_KEY)
    return
  }
  localStorage.setItem(
    RETURN_KEY,
    JSON.stringify({ path, expires: now + TTL_MS })
  )
}

/** O destino desta aba vale mais que o guardado no cadastro. */
export function readSignupReturn(now = Date.now()) {
  const current = sessionStorage.getItem('redirectAfterLogin')
  const saved = localStorage.getItem(RETURN_KEY)
  return safeRedirectPath(current ?? pendingPath(saved, now))
}

export function clearSignupReturn() {
  sessionStorage.removeItem('redirectAfterLogin')
  localStorage.removeItem(RETURN_KEY)
}

function pendingPath(saved: string | null, now: number) {
  try {
    const value = JSON.parse(saved ?? '')
    return typeof value.path === 'string' && value.expires > now
      ? value.path
      : null
  } catch {
    return null
  }
}
