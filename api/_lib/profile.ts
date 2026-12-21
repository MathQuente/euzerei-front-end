import { parseProfileRef, safeAvatarUrl } from '../../src/utils/profileMeta.js'

const API_ORIGIN = process.env.API_ORIGIN ?? 'https://euzerei-api.onrender.com'
const LOOKUP_TIMEOUT_MS = 2000

const SITE_ORIGIN = 'https://euzereiapp.vercel.app'

export interface ProfileLookup {
  handle: string
  avatar: string | null
}

/** Origem usada nas tags: produção fixa; em preview, o endereço do deploy. */
export function siteOrigin(): string {
  const { VERCEL_ENV, VERCEL_URL } = process.env
  return VERCEL_ENV === 'preview' && VERCEL_URL
    ? `https://${VERCEL_URL}`
    : SITE_ORIGIN
}

/** Busca o perfil público; qualquer falha vira `null` (o chamador cai no genérico). */
export async function lookupProfile(
  rawRef: string | null | undefined,
  fetchImpl: typeof fetch = fetch
): Promise<ProfileLookup | null> {
  const ref = parseProfileRef(rawRef)
  if (!ref) return null
  try {
    const secret = process.env.ORIGIN_SECRET
    const response = await fetchImpl(
      `${API_ORIGIN}/users/${encodeURIComponent(ref)}`,
      {
        headers: secret ? { 'x-origin-secret': secret } : {},
        signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
      }
    )
    if (!response.ok) return null
    const body = (await response.json()) as {
      user?: { userName?: string | null; profilePicture?: string | null }
    }
    const handle = parseProfileRef(body.user?.userName)
    if (!handle) return null
    return { handle, avatar: safeAvatarUrl(body.user?.profilePicture) }
  } catch {
    return null
  }
}
