import { useQuery } from '@tanstack/react-query'
import { Pencil, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { USER_GAME_STATUS_ID as STATUS } from '../../constants/gameStatus'
import { api } from '../../hooks/useApi'
import { useAuth } from '../../hooks/useAuth'
import { useGameStatus } from '../../hooks/useGameStatus'
import { useRating } from '../../hooks/useRating'
import type { GameInfoProps } from '../../interfaces/games'
import { focusRing } from '../../styles/focus'
import type { GameResponse } from '../../types/games'
import { endlessControl } from '../../utils/endlessAvailability'
import { gamePath } from '../../utils/gamePath'
import { genreLabel } from '../../utils/genreLabel'
import { hiResCover } from '../../utils/hiResCover'
import {
  daysUntilRelease,
  formatReleaseLabel,
  releaseYear as yearOf,
} from '../../utils/releaseDate'
import { Button } from '../button'
import { CategoriesDiv } from '../categoriesDiv'
import { AddToList } from '../lists/addToList'
import { RatingAverage } from '../ratingAverage'
import { EndlessChip } from './endlessChip'
import { GameModal } from './gameModal'
import { GameStatusButtons } from './gameStatusButtons'
import { GameSummary } from './gameSummary'
import { LibraryStats } from './libraryStats'
import { SignInToAddLink } from './signInToAddLink'

function SummarySkeleton() {
  return (
    <div className="flex flex-col gap-2 py-1 animate-pulse" aria-hidden="true">
      <div className="h-3.5 w-full rounded bg-dark-bg" />
      <div className="h-3.5 w-full rounded bg-dark-bg" />
      <div className="h-3.5 w-full rounded bg-dark-bg" />
      <div className="h-3.5 w-2/3 rounded bg-dark-bg" />
    </div>
  )
}

export function GameInfo({ game, onClose }: GameInfoProps) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const igdbId = game?.igdbId?.toString()
  const detailPath = game ? gamePath(game) : ''

  const { data: details, isLoading: isDetailsLoading } = useQuery<GameResponse>(
    {
      queryKey: ['game', igdbId],
      queryFn: () => api.getGame(igdbId),
      enabled: Boolean(igdbId),
    }
  )
  const { gameStatus } = useGameStatus(user ? igdbId : undefined)
  const { average } = useRating(igdbId)

  if (!game || !igdbId) return null

  const statusId = gameStatus?.userGameStatus?.id
  const inLibrary = Boolean(user && statusId && statusId !== STATUS.WISHLIST)
  const inWishlist = statusId === STATUS.WISHLIST

  const releaseDate = details?.game.releaseDate ?? game.releaseDate ?? null
  const releasePrecision =
    details?.game.releaseDatePrecision ?? game.releaseDatePrecision
  const releaseYear = releaseDate ? yearOf(releaseDate) : null
  const isUpcoming = releaseDate ? daysUntilRelease(releaseDate) > 0 : false
  const endless = endlessControl(statusId, isUpcoming)
  const genres = details?.game.genres.slice(0, 3) ?? []
  const summary = details?.game.summary ?? game.summary

  function goToDetails() {
    onClose()
    navigate(detailPath)
  }

  return (
    <div key={igdbId} className="relative flex flex-col md:flex-row gap-6 p-5">
      <GameModal.Close
        aria-label="Fechar"
        className={`absolute top-2 right-2 size-11 flex items-center justify-center rounded-md text-gray-400 hover:text-white hover:bg-dark-bg ${focusRing}`}
      >
        <X className="size-5" aria-hidden />
      </GameModal.Close>

      {game.coverUrl ? (
        <img
          className="w-44 md:w-[320px] aspect-[3/4] shrink-0 self-center md:self-start rounded-md object-cover"
          src={hiResCover(game.coverUrl)}
          alt={`Capa do jogo ${game.name}`}
        />
      ) : (
        <div className="w-44 md:w-[320px] aspect-[3/4] shrink-0 self-center md:self-start rounded-md bg-dark-bg flex items-center justify-center">
          <span className="text-gray-400 text-sm">Sem capa</span>
        </div>
      )}

      <div className="flex flex-col w-full md:min-w-0 md:flex-1 gap-5">
        <div className="flex flex-col gap-2 pr-10">
          <GameModal.Title asChild>
            <h2 className="text-xl font-bold leading-snug line-clamp-2">
              {game.name}
            </h2>
          </GameModal.Title>
          {user && endless.show && (
            <EndlessChip
              igdbId={igdbId}
              disabledReason={endless.disabledReason}
            />
          )}
          {inLibrary ? null : isDetailsLoading ? (
            <div className="h-7 w-48 rounded-full bg-dark-bg animate-pulse" />
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              {releaseYear && (
                <span className="text-sm text-gray-400 mr-1">
                  {releaseYear}
                </span>
              )}
              {genres.map(genre => (
                <CategoriesDiv key={genre} categoryName={genreLabel(genre)} />
              ))}
            </div>
          )}
        </div>

        {inLibrary ? (
          <>
            <GameStatusButtons game={game} />
            <LibraryStats game={game} onSeeDetails={goToDetails} />
          </>
        ) : (
          <>
            {user ? (
              <div className="flex flex-col gap-2">
                {!inWishlist && (
                  <span className="text-xs text-gray-400">
                    Adicione à sua biblioteca
                  </span>
                )}
                <GameStatusButtons game={game} />
              </div>
            ) : (
              <SignInToAddLink returnTo={detailPath} onClick={onClose} />
            )}
            {((inWishlist && isUpcoming && releaseDate) ||
              (!inWishlist && average !== undefined)) && (
              <p className="flex flex-wrap items-baseline gap-x-2 text-corpo-s text-gray-400">
                {inWishlist && isUpcoming && releaseDate && (
                  <span>
                    {releasePrecision === 'tbd' ? (
                      'Data a confirmar'
                    ) : (
                      <>
                        Lança em{' '}
                        <b className="font-display font-extrabold tabular-nums text-corpo-s text-white">
                          {formatReleaseLabel(releaseDate, releasePrecision)}
                        </b>
                      </>
                    )}
                  </span>
                )}
                {!inWishlist && average !== undefined && (
                  <span className="inline-flex items-center gap-1.5">
                    <RatingAverage game={game} justAverage />
                    {average.average != null && 'média da comunidade'}
                  </span>
                )}
              </p>
            )}
            {summary ? (
              <GameSummary summary={summary} className="line-clamp-5" />
            ) : isDetailsLoading ? (
              <SummarySkeleton />
            ) : null}
          </>
        )}

        <div className="mt-auto flex flex-col gap-3">
          {inLibrary && (
            <p className="text-xs leading-snug text-gray-400">
              Edite horas, plataformas e datas na página do jogo.
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <AddToList igdbId={game.igdbId} gameName={game.name} compact />
            <Button
              type="button"
              variant="primary"
              size="sm"
              className="ml-auto shrink-0 gap-1.5"
              onClick={goToDetails}
            >
              {inLibrary ? (
                <>
                  <Pencil className="size-3.5" aria-hidden />
                  Editar registro
                </>
              ) : (
                'Ver detalhes'
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
