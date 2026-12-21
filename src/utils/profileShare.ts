import { profileText } from './profileMeta'
import { userPath } from './userPath'

interface ShareTarget {
  id: string
  userName?: string | null
}

export function profileShareUrl(user: ShareTarget, origin: string): string {
  return `${origin}${userPath(user)}`
}

export function profileShareData(user: ShareTarget, origin: string) {
  const url = profileShareUrl(user, origin)
  if (!user.userName) {
    return {
      title: 'Perfil no EuZerei',
      text: 'Veja esta biblioteca de jogos no EuZerei.',
      url,
    }
  }
  const { title, description } = profileText(user.userName)
  return { title, text: description, url }
}

/** O usuário fechou o menu de compartilhar do sistema: não é erro. */
export function isShareCancel(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}
