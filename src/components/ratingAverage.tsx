import { Rating } from '@mui/material'
import { Star, X } from 'lucide-react'
import { type SyntheticEvent, useState } from 'react'
import { PRIMARY_LIGHT } from '../constants/colors'
import { useRating } from '../hooks/useRating'
import type { RatingAverageProps } from '../interfaces/games'
import { focusRing } from '../styles/focus'
import { formatAverage } from '../utils/formatAverage'

export function RatingAverage({
  game,
  isForGamePage,
  showValue,
  justAverage,
}: RatingAverageProps) {
  const igdbId = game?.igdbId?.toString()

  const {
    userRating,
    average,
    isAverageError,
    isAverageLoading,
    isLoading,
    isError,
    addRating,
    removeRating,
    isMutating,
  } = useRating(igdbId)

  const [hoverValue, setHoverValue] = useState<number | null>(null)

  if (isLoading)
    return (
      <div className="h-8 w-40 rounded-lg bg-dark-bg-lighter animate-pulse" />
    )
  if (isError) return null

  const formatted = formatAverage(average?.average)
  const isUnrated = !isAverageLoading && !isAverageError && formatted === null

  if (justAverage) {
    if (isUnrated) {
      return (
        <span className="block text-sm text-gray-400">
          Ainda sem avaliações
        </span>
      )
    }
    // Só span: na janela do jogo isto fica dentro de um parágrafo.
    return (
      <span className="flex items-center gap-1.5">
        <Star className="size-4 text-primary-light fill-primary-light" />
        <span className="text-xl font-bold text-white">{formatted ?? '—'}</span>
      </span>
    )
  }

  const gameIsReleased = game?.releaseDate
    ? new Date() > new Date(game.releaseDate * 1000)
    : false

  if (!gameIsReleased) {
    return (
      <p className="text-sm text-gray-400">Este jogo ainda não foi lançado.</p>
    )
  }

  const handleRatingChange = async (
    _: SyntheticEvent,
    newValue: number | null
  ) => {
    const value = newValue ?? hoverValue
    if (value !== null) await addRating(value)
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <div className="relative inline-flex">
          <Rating
            name="fixed-rating"
            value={userRating}
            readOnly
            precision={0.5}
            size="large"
            sx={{
              position: 'absolute',
              zIndex: 1,
              '& .MuiRating-icon': { color: PRIMARY_LIGHT },
              // sem isto a prévia abaixo da nota salva não aparece
              opacity: hoverValue === null ? 1 : 0.3,
            }}
          />
          <Rating
            name="hover-rating"
            value={hoverValue ?? userRating}
            onChange={handleRatingChange}
            // o MUI manda -1 quando o mouse sai
            onChangeActive={(_, v) => setHoverValue(v === -1 ? null : v)}
            onMouseLeave={() => setHoverValue(null)}
            disabled={isMutating}
            precision={0.5}
            size="large"
            sx={{
              position: 'relative',
              zIndex: 2,
              '& .MuiRating-icon': { color: PRIMARY_LIGHT },
            }}
          />
        </div>
        {showValue && userRating != null && (
          <span className="font-display text-[15px] font-extrabold tabular-nums text-primary-link">
            {userRating.toLocaleString('pt-BR')}
            <span className="font-normal text-gray-400">/5</span>
          </span>
        )}
        {userRating && (
          <button
            type="button"
            title="Remover avaliação"
            aria-label="Remover avaliação"
            onClick={removeRating}
            disabled={isMutating}
            className={`text-gray-400 hover:text-gray-300 transition-colors disabled:opacity-50 ${focusRing} rounded-sm`}
          >
            <X size={15} />
          </button>
        )}
      </div>
      {!isForGamePage && (
        <p className="text-xs">
          <span className="text-gray-400">Sua nota: </span>
          <span className="text-gray-300 font-medium">
            {userRating?.toLocaleString('pt-BR') ?? '—'}
          </span>
          <span className="mx-1.5 text-gray-400">·</span>
          <span className="text-gray-400">Média: </span>
          <span className="text-gray-300 font-medium">
            {formatted ?? (isUnrated ? 'Sem avaliações' : '—')}
          </span>
        </p>
      )}
    </div>
  )
}
