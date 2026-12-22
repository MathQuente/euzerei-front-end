import { twMerge } from '../../utils/twMerge'

export function GameSummary({
  summary,
  className,
}: {
  summary: string
  className?: string
}) {
  return (
    <div className="flex flex-col gap-2">
      <p
        lang="en"
        className={twMerge('text-sm leading-relaxed text-gray-300', className)}
      >
        {summary}
      </p>
      <p className="text-xs text-gray-400">
        Descrição em inglês, fornecida pela IGDB.
      </p>
    </div>
  )
}
