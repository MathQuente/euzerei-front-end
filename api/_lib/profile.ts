import {
  type ProfileStats,
  parseProfileRef,
  safeAvatarUrl,
  safeCoverUrl,
} from '../../src/utils/profileMeta.js'

const API_ORIGIN = process.env.API_ORIGIN ?? 'https://euzerei-api.onrender.com'
const LOOKUP_TIMEOUT_MS = 2000
const MAX_COVERS = 4

const SITE_ORIGIN = 'https://euzereiapp.vercel.app'

export interface ProfileLookup {
  handle: string
  avatar: string | null
  stats: Omit<ProfileStats, 'zerados'>
}

/** Origem usada nas tags: produção fixa; em preview, o endereço do deploy. */
export function siteOrigin(): string {
  const { VERCEL_ENV, VERCEL_URL } = process.env
  return VERCEL_ENV === 'preview' && VERCEL_URL
    ? `https://${VERCEL_URL}`
    : SITE_ORIGIN
}

export async function apiGet<T>(
  path: string,
  fetchImpl: typeof fetch
): Promise<T | null> {
  try {
    const secret = process.env.ORIGIN_SECRET
    const response = await fetchImpl(`${API_ORIGIN}${path}`, {
      headers: secret ? { 'x-origin-secret': secret } : {},
      signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
    })
    if (!response.ok) return null
    return (await response.json()) as T
  } catch {
    return null
  }
}

const num = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0

/** Busca o perfil público; qualquer falha vira `null` (o chamador cai no genérico). */
export async function lookupProfile(
  rawRef: string | null | undefined,
  fetchImpl: typeof fetch = fetch
): Promise<ProfileLookup | null> {
  const ref = parseProfileRef(rawRef)
  if (!ref) return null
  const body = await apiGet<{ user?: Record<string, unknown> }>(
    `/users/${encodeURIComponent(ref)}`,
    fetchImpl
  )
  const user = body?.user
  const handle = parseProfileRef(user?.userName as string | null | undefined)
  if (!user || !handle) return null
  return {
    handle,
    avatar: safeAvatarUrl(user.profilePicture as string | null | undefined),
    stats: {
      games: num(user.gamesAmount),
      hours: num(user.totalHoursPlayed),
      hundred: num(user.hundredPercentCount),
      followers: num(user.followersCount),
    },
  }
}

/** Quantidade de jogos zerados; `null` se o backend não responder. */
export async function lookupZerados(
  rawRef: string | null | undefined,
  fetchImpl: typeof fetch = fetch
): Promise<number | null> {
  const ref = parseProfileRef(rawRef)
  if (!ref) return null
  const body = await apiGet<{
    totalPerStatus?: { status?: string; totalGames?: number }[]
  }>(`/users/${encodeURIComponent(ref)}/games`, fetchImpl)
  const played = body?.totalPerStatus?.find(t => t.status === 'PLAYED')
  return played ? num(played.totalGames) : null
}

/** Até 4 capas dos favoritos, só de endereços aceitos; `null` se o backend falhar. */
export async function lookupFavoriteCovers(
  rawRef: string | null | undefined,
  fetchImpl: typeof fetch = fetch
): Promise<string[] | null> {
  const ref = parseProfileRef(rawRef)
  if (!ref) return null
  const body = await apiGet<{ games?: { coverUrl?: string | null }[] }>(
    `/users/${encodeURIComponent(ref)}/favorites`,
    fetchImpl
  )
  if (!body) return null
  return (body.games ?? [])
    .map(g => safeCoverUrl(g.coverUrl))
    .filter((url): url is string => url !== null)
    .slice(0, MAX_COVERS)
}
