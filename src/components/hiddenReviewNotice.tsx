import { EyeOff } from 'lucide-react'

export function HiddenReviewNotice() {
  return (
    <p className="flex items-start gap-2 rounded-lg bg-amber-400/10 px-3 py-2.5 text-corpo-s text-amber-100/90">
      <EyeOff
        className="mt-0.5 size-4 shrink-0 text-amber-400"
        aria-hidden="true"
      />
      Oculta pela moderação. Só você está vendo; editar não a publica de novo.
    </p>
  )
}
