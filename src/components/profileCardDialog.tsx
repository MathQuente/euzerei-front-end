import { useFavoriteGames } from '../hooks/useFavoriteGames'
import type { TotalPerStatus } from '../types/games'
import { renderProfileCard } from '../utils/profileCard/draw'
import {
  buildProfileCard,
  profileCardFileName,
} from '../utils/profileCard/model'
import { type ImageDialogControls, ShareImageDialog } from './shareImageDialog'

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

export function ProfileCardDialog({
  source,
  ...controls
}: ImageDialogControls & { source: ProfileCardSource }) {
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

  return (
    <ShareImageDialog
      {...controls}
      renderKey={model ? JSON.stringify(model) : null}
      render={() =>
        model
          ? renderProfileCard(model)
          : Promise.reject(new Error('sem dados'))
      }
      fileName={profileCardFileName(source.userName)}
      alt={`Card do perfil ${model?.handle ?? ''}`.trim()}
      sourceFailed={favoritesFailed || source.totalsFailed}
      onRetry={() => {
        if (favoritesFailed) refetch()
        if (source.totalsFailed) source.retryTotals()
      }}
    />
  )
}
