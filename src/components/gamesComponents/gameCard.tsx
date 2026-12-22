import {
  CalendarClock,
  CircleX,
  Gamepad2,
  Gem,
  Gift,
  Infinity as InfinityIcon,
  Library,
  Pause,
  Play,
  RotateCcw,
  Star,
} from 'lucide-react'
import { type CSSProperties, useState } from 'react'
import { useGameModal } from '../../hooks/useGameModal'
import type { GameCardProps } from '../../interfaces/games'
import { focusRing } from '../../styles/focus'
import { SNOW_VARIANTS } from '../../themes/natalArt'
import {
  capsuleLayout,
  cardSummary,
  countsCompletions,
  formatRating,
  isHundredPercent,
  replayBadgeCount,
} from '../../utils/cardBadges'
import { hiResCover } from '../../utils/hiResCover'
import { getLibraryPlatform } from '../../utils/libraryPlatforms'
import { formatReleaseLabel } from '../../utils/releaseDate'
import { twMerge } from '../../utils/twMerge'

export const LIBRARY_STATUS_BADGES: Record<
  string,
  { icon: typeof Gift; barColor: string; iconColor: string; label: string }
> = {
  WISHLIST: {
    icon: Gift,
    barColor: 'bg-pink-400',
    iconColor: 'text-pink-400',
    label: 'Lista de desejos',
  },
  PLAYING: {
    icon: Play,
    barColor: 'bg-emerald-400',
    iconColor: 'text-emerald-400',
    label: 'Jogando',
  },
  PAUSED: {
    icon: Pause,
    barColor: 'bg-sky-400',
    iconColor: 'text-sky-400',
    label: 'Pausado',
  },
  DROPPED: {
    icon: CircleX,
    barColor: 'bg-red-400',
    iconColor: 'text-red-400',
    label: 'Larguei',
  },
  BACKLOG: {
    icon: Library,
    barColor: 'bg-slate-400',
    iconColor: 'text-slate-400',
    label: 'Na fila',
  },
  PLAYED: {
    icon: Gamepad2,
    barColor: 'bg-amber-400',
    iconColor: 'text-amber-400',
    label: 'Jogado',
  },
}

const MAX_CARD_PLATFORMS = 3
// O selo "N×" divide a cápsula com as plataformas: cede espaço de 2 ícones.
const REPLAY_BADGE_PLATFORM_COST = 2

const capsuleClass =
  'h-5 items-stretch overflow-hidden rounded-full border border-dark-border bg-dark-bg/90 shadow-sm shadow-black/40 sm:h-6 [&>*]:border-dark-border'

const capsuleItemPadding = 'px-1 [@container(min-width:160px)]:px-2'

const sizes = {
  small: 'w-14 h-16',
  medium: 'aspect-[7/10] w-full',
  compact: 'w-32 h-44',
  larger: 'w-44 h-56',
  row: 'aspect-[7/10] w-11',
  feature: 'aspect-[7/10] w-[92px]',
}

const CATEGORY_TAGS: Record<number, string> = {
  1: 'DLC',
  2: 'Expansão',
  3: 'Bundle',
  4: 'Expansão Standalone',
  6: 'Episódio',
  7: 'Temporada',
  8: 'Remake',
  9: 'Remaster',
  10: 'Edição Expandida',
  11: 'Port',
  13: 'Pacote',
  14: 'Atualização',
}

const TEXT_HINTS: Array<{ pattern: RegExp; tag: string }> = [
  { pattern: /\bremake\b|reimagin/i, tag: 'Remake' },
  { pattern: /\bremaster/i, tag: 'Remaster' },
  { pattern: /\bport\b/i, tag: 'Port' },
  {
    pattern:
      /definitive edition|enhanced edition|goty|game of the year edition|anniversary edition/i,
    tag: 'Edição Especial',
  },
]

export function getGameTag(
  name: string,
  summary: string | undefined,
  category: number | undefined,
  parentGameId: number | null | undefined
) {
  if (parentGameId == null) return null
  if (category !== undefined && CATEGORY_TAGS[category]) {
    return CATEGORY_TAGS[category]
  }

  for (const { pattern, tag } of TEXT_HINTS) {
    if (pattern.test(name) || (summary && pattern.test(summary))) return tag
  }

  return 'DLC/Edição'
}

export function GameCard({
  game,
  className,
  size = 'medium',
  enableModal,
  interactive = true,
  hoverEffects = true,
  eager = false,
  statusBar = true,
  favorite = false,
  hundredWave = true,
  showTag = true,
  releaseDateDisplay = 'upcoming',
}: GameCardProps) {
  const openGame = useGameModal()
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const coverSrc = game?.coverUrl ? hiResCover(game.coverUrl) : null
  const coverLoaded = coverSrc !== null && loadedSrc === coverSrc
  const coverFailed = coverSrc !== null && failedSrc === coverSrc
  const bare = size === 'small' || size === 'row' || size === 'feature'
  const tag =
    game && !bare && showTag
      ? getGameTag(game.name, game.summary, game.category, game.parentGameId)
      : null

  const releaseTs = !bare && game?.releaseDate ? game.releaseDate : null
  const isUpcoming = releaseTs != null && releaseTs * 1000 > Date.now()
  // 'upcoming' (padrão): só jogo futuro, e não nos cards sem tag (favoritos).
  const releaseLabel =
    releaseTs != null &&
    (releaseDateDisplay === 'all' ||
      (releaseDateDisplay === 'upcoming' && isUpcoming && showTag))
      ? formatReleaseLabel(releaseTs, game?.releaseDatePrecision)
      : null
  const releasingLabel = isUpcoming ? releaseLabel : null
  const releasedLabel = isUpcoming ? null : releaseLabel
  const showRating = !bare && game?.rating != null
  const ratingText = game?.rating != null ? formatRating(game.rating) : ''
  const showEndless = !bare && game?.endless === true
  const showHundred = !bare && isHundredPercent(game)
  const replayCount = bare
    ? null
    : replayBadgeCount(game?.status, game?.completions)
  const statusBadge =
    !bare && statusBar && game?.status
      ? LIBRARY_STATUS_BADGES[game.status]
      : undefined
  const accentColor = statusBadge?.iconColor ?? 'text-primary'
  const playedOn = !bare
    ? (game?.playedOn ?? [])
        .map(getLibraryPlatform)
        .filter(p => p !== undefined)
    : []
  const visiblePlatforms = playedOn.slice(
    0,
    replayCount
      ? MAX_CARD_PLATFORMS - REPLAY_BADGE_PLATFORM_COST
      : MAX_CARD_PLATFORMS
  )
  const hiddenPlatformCount = playedOn.length - visiblePlatforms.length

  const summaryText = bare
    ? ''
    : cardSummary({
        tag,
        statusLabel: statusBadge?.label,
        rating: showRating ? game?.rating : null,
        completions: countsCompletions(game?.status) ? game?.completions : 0,
        endless: showEndless,
        hundredPercent: showHundred,
        favorite,
        platforms: playedOn.map(platform => platform.label),
        releasing: releasingLabel,
        released: releasedLabel,
      })

  const capsule = capsuleLayout(
    {
      gem: showHundred,
      replay: Boolean(replayCount),
      rating: showRating,
      endless: showEndless,
      platforms: visiblePlatforms.length > 0,
    },
    favorite
  )

  const lifts = !bare && hoverEffects
  const cardClassName = twMerge(
    'group relative rounded-lg overflow-hidden',
    lifts &&
      'hover:ring-1 ring-primary/40 transition-transform duration-200 hover:scale-[1.02]',
    !bare && '[container-type:inline-size]',
    showHundred && !favorite && 'hundred-frame hover:ring-0',
    interactive && focusRing,
    size === 'medium' ? 'block w-full' : sizes[size]
  )

  const cardContent = (
    <>
      {showHundred && hundredWave && (
        <span
          className="favorite-wave favorite-wave--holo"
          aria-hidden="true"
        />
      )}
      {statusBadge && !showHundred && (
        <span
          className={`absolute top-0 inset-x-0 h-0.5 z-10 ${statusBadge.barColor}`}
          aria-hidden="true"
        />
      )}

      {(tag || releaseLabel) && (
        <div
          className="absolute left-1.5 right-2 top-2 z-10 flex flex-wrap items-start gap-1"
          aria-hidden="true"
        >
          {tag && (
            <span className="block max-w-full truncate rounded border border-dark-border bg-dark-bg/90 px-1 py-0.5 text-selo font-medium text-gray-300 sm:px-1.5">
              {tag}
            </span>
          )}
          {releaseLabel && (
            <span
              className={`inline-flex max-w-full items-center gap-0.5 rounded border bg-dark-bg/90 px-1 py-0.5 text-selo font-medium sm:px-1.5 ${
                isUpcoming
                  ? 'border-primary/50 text-primary-link'
                  : 'border-dark-border text-gray-300'
              }`}
              title="Data de lançamento"
            >
              <CalendarClock
                className="hidden size-2 shrink-0 sm:size-2.5 [@container(min-width:160px)]:block"
                aria-hidden="true"
              />
              <span className="truncate">{releaseLabel}</span>
            </span>
          )}
        </div>
      )}

      {capsule.present.length > 0 && (
        <div
          className="absolute bottom-2 left-2 z-10 max-w-[calc(100%-1rem)]"
          aria-hidden="true"
        >
          <span className={`${capsuleClass} ${capsule.capsule}`}>
            {showHundred && (
              <span
                className={`aspect-square items-center justify-center ${capsule.segments.gem}`}
                title="Concluído a 100%"
              >
                <Gem
                  className="size-3 overflow-visible fill-current text-[#dbe6ff] sm:size-3.5"
                  strokeWidth={2.5}
                />
              </span>
            )}
            {replayCount && (
              <span
                className={`items-center gap-0.5 text-selo font-bold tabular-nums text-gray-100 ${capsuleItemPadding} ${capsule.segments.replay}`}
                title={`Zerado ${game?.completions}×`}
              >
                <RotateCcw
                  className="hidden size-3 overflow-visible text-primary-light sm:size-3.5 [@container(min-width:160px)]:block"
                  strokeWidth={2.5}
                />
                {replayCount}
              </span>
            )}
            {showRating && (
              <span
                className={`items-center gap-1 text-selo font-medium leading-none text-gray-200 ${capsuleItemPadding} ${capsule.segments.rating}`}
                title="Nota"
              >
                <Star
                  className={`size-2.5 overflow-visible fill-current sm:size-3 ${accentColor}`}
                />
                {ratingText}
              </span>
            )}
            {showEndless && (
              <span
                className={`items-center ${capsuleItemPadding} ${capsule.segments.endless}`}
                title="Infinito"
              >
                <InfinityIcon className="size-2.5 text-primary-light sm:size-3" />
              </span>
            )}
            {visiblePlatforms.length > 0 && (
              <span
                className={`items-center gap-1 text-selo font-medium leading-none text-gray-200 ${capsuleItemPadding} ${capsule.segments.platforms}`}
                title={playedOn.map(platform => platform.label).join(', ')}
              >
                {visiblePlatforms.map(({ value, icon: Icon }, index) => (
                  <Icon
                    key={value}
                    className={`size-2.5 shrink-0 overflow-visible text-gray-200 sm:size-3 ${index > 0 ? 'hidden [@container(min-width:160px)]:block' : ''}`}
                  />
                ))}
                {playedOn.length > 1 && (
                  <span className="[@container(min-width:160px)]:hidden">
                    +{playedOn.length - 1}
                  </span>
                )}
                {hiddenPlatformCount > 0 && (
                  <span className="hidden [@container(min-width:160px)]:inline">
                    +{hiddenPlatformCount}
                  </span>
                )}
              </span>
            )}
          </span>
        </div>
      )}

      {coverSrc && !coverFailed ? (
        <>
          {!coverLoaded && (
            <div
              className="absolute inset-0 animate-pulse rounded-lg bg-dark-bg-lighter motion-reduce:animate-none"
              aria-hidden="true"
            />
          )}
          <img
            ref={el => {
              if (el?.complete && el.naturalWidth > 0) setLoadedSrc(coverSrc)
            }}
            className={twMerge(
              sizes[size],
              'rounded-lg object-cover transition-opacity duration-200',
              !coverLoaded && 'opacity-0',
              !bare && hoverEffects && coverLoaded && 'group-hover:opacity-20'
            )}
            src={coverSrc}
            loading={eager ? 'eager' : 'lazy'}
            alt={game?.name ?? ''}
            onLoad={() => setLoadedSrc(coverSrc)}
            onError={() => setFailedSrc(coverSrc)}
          />
        </>
      ) : (
        <div
          className={twMerge(
            sizes[size],
            'rounded-lg bg-dark-bg-lighter flex items-center justify-center'
          )}
        >
          <span className="sr-only">{game?.name}</span>
          <span className="text-gray-400 text-xs text-center px-1">
            Sem capa
          </span>
        </div>
      )}

      {summaryText && <span className="sr-only">, {summaryText}</span>}

      {!bare && hoverEffects && (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        >
          <span className="text-white font-semibold text-center px-3 text-sm md:text-base translate-y-2 group-hover:translate-y-0 transition-transform duration-200 drop-shadow-lg">
            {game?.name}
          </span>
        </div>
      )}
    </>
  )

  // Neve dos temas por data; capas minúsculas ficam sem.
  const snowy = size !== 'small' && size !== 'row'

  return (
    <>
      <div
        className={twMerge(
          'flex justify-center',
          snowy && 'season-card',
          favorite && 'season-card-framed',
          className
        )}
        data-size={snowy ? size : undefined}
        style={
          snowy
            ? ({
                '--cap': `var(--season-cap-${(game?.igdbId ?? 0) % SNOW_VARIANTS})`,
              } as CSSProperties)
            : undefined
        }
      >
        {interactive ? (
          <button
            type="button"
            data-game-id={game?.igdbId}
            onClick={event =>
              enableModal && game && openGame(game, event.currentTarget)
            }
            className={cardClassName}
          >
            {cardContent}
          </button>
        ) : (
          <div className={cardClassName}>{cardContent}</div>
        )}
      </div>
    </>
  )
}
