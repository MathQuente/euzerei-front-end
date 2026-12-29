import { profileShareData, profileShareUrl } from '../utils/profileShare'
import { ProfileCardDialog, type ProfileCardSource } from './profileCardDialog'
import { ShareMenu } from './shareMenu'

/** Compartilhar perfil; no próprio perfil (`card`) também gera a imagem. */
export function ProfileShareMenu({
  user,
  className,
  card,
}: {
  user: { id: string; userName?: string | null }
  className?: string
  card?: ProfileCardSource
}) {
  return (
    <ShareMenu
      className={className}
      link={{
        ...profileShareData(user, window.location.origin),
        url: profileShareUrl(user, window.location.origin),
      }}
      image={
        card && (controls => <ProfileCardDialog source={card} {...controls} />)
      }
    />
  )
}
