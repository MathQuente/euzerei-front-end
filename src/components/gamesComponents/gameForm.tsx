import { USER_GAME_STATUS_ID as STATUS } from '../../constants/gameStatus'
import { useGamePlatforms } from '../../hooks/useGamePlatforms'
import { useGameStatus } from '../../hooks/useGameStatus'
import type { GameFormProps } from '../../interfaces/games'
import { endlessControl } from '../../utils/endlessAvailability'
import { platformsOfferedFor } from '../../utils/libraryPlatforms'
import { isExactDate, releaseDay } from '../../utils/releaseDate'
import { EndlessToggle } from '../endlessToggle'
import { FavoriteToggle } from '../favoriteToggle'
import { GamePlatformsSection } from '../gamePlatformsSection'
import { HundredPercentToggle } from '../hundredPercentToggle'
import { LibraryRecordFields } from '../libraryRecordFields'
import { AddToList } from '../lists/addToList'
import { GameStatusButtons } from './gameStatusButtons'

export function GameForm({ game }: GameFormProps) {
  const igdbId = game?.igdbId?.toString()
  const { gameStatus } = useGameStatus(igdbId)

  const activeStatus = gameStatus?.userGameStatus
  // Lançamento só por mês/ano/trimestre: a data guardada é aproximada e
  // recusaria zeradas reais do mesmo período.
  const minDate = isExactDate(game?.releaseDatePrecision)
    ? releaseDay(game?.releaseDate)
    : undefined
  const isEndless = gameStatus?.endless ?? false
  const hasStatus = (statusId: number) => activeStatus?.id === statusId
  const canHavePlatforms = !!activeStatus && activeStatus.id !== STATUS.WISHLIST

  const {
    platforms,
    totals,
    addPlatform,
    updatePlatform,
    removePlatform,
    isMutating,
  } = useGamePlatforms(igdbId ?? '', canHavePlatforms)

  if (!game) return null

  const usesPlatforms = canHavePlatforms && platforms.length > 0
  const isUpcoming = game.releaseDate
    ? game.releaseDate * 1000 > Date.now()
    : false
  const endless = endlessControl(activeStatus?.id, isUpcoming)

  return (
    <div className="flex flex-col gap-3 w-full">
      <GameStatusButtons game={game} />

      {endless.show && (
        <EndlessToggle
          igdbId={game.igdbId.toString()}
          disabledReason={endless.disabledReason}
        />
      )}

      {hasStatus(STATUS.PLAYED) && (
        <HundredPercentToggle igdbId={game.igdbId.toString()} />
      )}

      <FavoriteToggle igdbId={game.igdbId} gameName={game.name} />

      <AddToList igdbId={game.igdbId} gameName={game.name} />

      {canHavePlatforms && (
        <GamePlatformsSection
          gamePlatforms={platformsOfferedFor(game)}
          missingPcStores={game.missingPcStores}
          platforms={platforms}
          totalHours={totals?.hoursPlayed ?? 0}
          totalCompletions={totals?.completions ?? 0}
          totalCompletedAt={totals?.completedAt}
          isPlayed={hasStatus(STATUS.PLAYED)}
          endless={isEndless}
          statusId={activeStatus?.id}
          minDate={minDate}
          disabled={isMutating}
          onAdd={addPlatform}
          onUpdate={updatePlatform}
          onRemove={removePlatform}
        />
      )}

      {!usesPlatforms && canHavePlatforms && (
        <LibraryRecordFields
          game={game}
          isPlayed={hasStatus(STATUS.PLAYED)}
          endless={isEndless}
          minDate={minDate}
        />
      )}
    </div>
  )
}
