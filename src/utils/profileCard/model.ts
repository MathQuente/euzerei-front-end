import { FAVORITE_SLOTS } from '../favorites'
import { hiResCover } from '../hiResCover'
import { formatHoursCompact } from '../hours'
import { formatCount } from '../profileMeta'

export interface ProfileCardInput {
  userName: string | null | undefined
  profilePicture: string | null | undefined
  gamesAmount: number
  totalHoursPlayed: number
  played: number
  favorites: { name: string; coverUrl: string | null; isMain: boolean }[]
}

export interface ProfileCardStat {
  value: string
  label: string
  gold?: boolean
}

export interface ProfileCardModel {
  handle: string | null
  initial: string
  avatarUrl: string | null
  /** Vazio quando a biblioteca não tem jogo nenhum. */
  stats: ProfileCardStat[]
  /** O primeiro é o destaque: o principal ou, sem principal, o primeiro da ordem. */
  covers: { name: string; url: string | null }[]
}

export function buildProfileCard(input: ProfileCardInput): ProfileCardModel {
  const stats: ProfileCardStat[] = []
  if (input.gamesAmount > 0) {
    stats.push({ value: formatCount(input.gamesAmount), label: 'JOGOS' })
    if (input.played > 0)
      stats.push({
        value: formatCount(input.played),
        label: 'JOGADOS',
        gold: true,
      })
    if (input.totalHoursPlayed >= 1)
      stats.push({
        value: formatHoursCompact(input.totalHoursPlayed),
        label: 'JOGADAS',
      })
  }
  const covers = [...input.favorites]
    .sort((a, b) => Number(b.isMain) - Number(a.isMain))
    .slice(0, FAVORITE_SLOTS)
    .map(game => ({
      name: game.name,
      url: game.coverUrl ? hiResCover(game.coverUrl) : null,
    }))
  return {
    handle: input.userName ? `@${input.userName}` : null,
    initial: (input.userName || 'EuZerei').charAt(0).toUpperCase(),
    avatarUrl: input.profilePicture || null,
    stats,
    covers,
  }
}

export function profileCardFileName(userName: string | null | undefined) {
  return `euzerei-${userName || 'perfil'}.png`
}
