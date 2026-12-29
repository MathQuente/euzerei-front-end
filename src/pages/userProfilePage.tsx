import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { BackButton } from '../components/backButton'
import { Button } from '../components/button'
import { FollowActionButton } from '../components/followActionButton'
import { FavoriteGamesSection } from '../components/libraryComponents/favoriteGamesSection'
import { LibraryShelves } from '../components/libraryComponents/libraryShelves'
import { ProfileHeader } from '../components/libraryComponents/profileHeader'
import { ListsSection } from '../components/lists/listsSection'
import { ProfileShareMenu } from '../components/profileShareMenu'
import { StatusMessage } from '../components/statusMessage'
import { UserListModal } from '../components/userListModal'
import { api } from '../hooks/useApi'
import { useAuth } from '../hooks/useAuth'
import {
  PUBLIC_USER_PROFILE_KEY,
  useCanonicalUserUrl,
} from '../hooks/useCanonicalUserUrl'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useFollowers } from '../hooks/useFollowers'
import { useFollowing } from '../hooks/useFollowing'
import { usePublicUserGames } from '../hooks/usePublicUserGames'
import { userPath } from '../utils/userPath'

export function UserProfilePage() {
  const { userId: ref } = useParams()
  const { user: me } = useAuth()
  const [followersModalOpen, setFollowersModalOpen] = useState(false)
  const [followingModalOpen, setFollowingModalOpen] = useState(false)

  // Clicar num perfil da lista só troca o endereço: esta página continua montada
  // e o estado dos modais sobreviveria, reabrindo a lista sobre o outro perfil.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `ref` é o gatilho
  useEffect(() => {
    setFollowersModalOpen(false)
    setFollowingModalOpen(false)
  }, [ref])

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [PUBLIC_USER_PROFILE_KEY, ref],
    queryFn: () => api.getUserProfile(ref ?? null),
    enabled: !!ref,
  })

  // O endereço pode vir por UUID (link antigo) ou com outra caixa: normaliza.
  const userId = data?.user.id
  useCanonicalUserUrl(data, ref)

  const {
    games,
    totalPerStatus,
    hasData: hasGamesData,
    isLoading: isLoadingGames,
    isError: isErrorGames,
    refetch: refetchGames,
  } = usePublicUserGames(userId, !!data)
  const hasGames = totalPerStatus.some(t => t.totalGames > 0)
  const { followers } = useFollowers(data ? userId : undefined)
  const { following } = useFollowing(data ? userId : undefined)

  useDocumentTitle(isError ? undefined : (data?.user.userName ?? 'Perfil'))

  if (isLoading) {
    return (
      <>
        <BackButton className="mt-4" />
        <div className="w-full h-[34rem] sm:h-[22rem] lg:h-[24rem] rounded-lg border border-dark-border bg-dark-bg-light animate-pulse mt-2" />
      </>
    )
  }

  const status = isAxiosError(error) ? error.response?.status : undefined
  if (isError && (status === 400 || status === 404)) {
    return (
      <>
        <BackButton className="mt-4" />
        <StatusMessage
          variant="not-found"
          icon="not-found"
          title="Perfil não encontrado"
          description="Essa pessoa não existe ou mudou de endereço. Tente buscar pelo nome."
          showSearch
        />
      </>
    )
  }

  if (isError || !data) {
    return (
      <>
        <BackButton className="mt-4" />
        <StatusMessage
          variant="error"
          icon="offline"
          title="Não foi possível abrir o perfil"
          description="Tente de novo em instantes."
          primaryAction={
            <Button variant="secondary" size="md" onClick={() => refetch()}>
              Tentar de novo
            </Button>
          }
        />
      </>
    )
  }

  const { user } = data

  return (
    <>
      <BackButton className="mt-4" />

      <ProfileHeader
        userName={user.userName ?? 'Usuário'}
        profilePicture={user.profilePicture}
        bannerUrl={user.userBanner}
        gamesAmount={user.gamesAmount ?? 0}
        totalHoursPlayed={user.totalHoursPlayed ?? 0}
        totalPerStatus={hasGamesData ? totalPerStatus : undefined}
        onStatsRetry={
          isErrorGames && !hasGamesData ? () => refetchGames() : undefined
        }
        createdAt={user.createdAt}
        stores={user.stores}
        achievementStats={user.achievementStats}
        followersCount={user.followersCount}
        followingCount={user.followingCount}
        onFollowersClick={() => setFollowersModalOpen(true)}
        onFollowingClick={() => setFollowingModalOpen(true)}
        actions={
          userId && (
            <>
              <ProfileShareMenu
                // outro perfil é outro menu: a janela aberta não passa adiante
                key={user.id}
                user={{ id: user.id, userName: user.userName }}
                card={
                  me?.id === user.id
                    ? {
                        userId: user.id,
                        userName: user.userName,
                        profilePicture: user.profilePicture,
                        gamesAmount: user.gamesAmount,
                        totalHoursPlayed: user.totalHoursPlayed,
                        totalPerStatus: hasGamesData
                          ? totalPerStatus
                          : undefined,
                        totalsFailed: isErrorGames && !hasGamesData,
                        retryTotals: refetchGames,
                      }
                    : undefined
                }
              />
              <FollowActionButton userId={userId} />
            </>
          )
        }
      />

      {userId && <FavoriteGamesSection userId={userId} editable={false} />}

      {userId && (
        <ListsSection
          key={userId}
          userId={userId}
          userName={user.userName}
          own={false}
        />
      )}

      {hasGames ? (
        <LibraryShelves
          games={games}
          totalPerStatus={totalPerStatus}
          readOnly
          allBasePath={userPath({ id: user.id, userName: user.userName })}
        />
      ) : (
        !isLoadingGames && (
          <p className="mt-8 text-gray-400">Nenhum jogo na biblioteca ainda.</p>
        )
      )}

      <UserListModal
        open={followersModalOpen}
        onOpenChange={setFollowersModalOpen}
        title="Seguidores"
        subtitle={`Quem acompanha ${user.userName ?? 'esta pessoa'}`}
        emptyDescription="Quando alguém seguir este perfil, aparece nesta lista."
        users={followers}
      />

      <UserListModal
        open={followingModalOpen}
        onOpenChange={setFollowingModalOpen}
        title="Seguindo"
        subtitle={`Perfis que ${user.userName ?? 'esta pessoa'} acompanha`}
        emptyDescription="Este perfil ainda não segue ninguém."
        users={following}
      />
    </>
  )
}
