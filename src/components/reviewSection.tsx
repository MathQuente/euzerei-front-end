import { Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useReview } from '../hooks/useReview'
import { useReviewPermission } from '../hooks/useReviewPermission'
import type { GameCardData } from '../types/games'
import { ConfirmDialog } from './confirmDialog'
import { HiddenReviewNotice } from './hiddenReviewNotice'
import { IconButton } from './iconButton'
import { ReviewEditor } from './reviewEditor'
import { ReviewMarkdown } from './reviewMarkdown'
import { ReviewRequirement } from './reviewRequirement'
import { SectionHeading } from './sectionHeading'

export function ReviewSection({ game }: { game: GameCardData }) {
  const igdbId = game.igdbId.toString()
  const {
    blockedReason,
    inLibrary,
    inBacklog,
    isLoading: isPermissionLoading,
  } = useReviewPermission(igdbId, game.releaseDate)
  const { review, saveReview, deleteReview, isSaving, isDeleting } =
    useReview(igdbId)

  const [isEditing, setIsEditing] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)

  if (isPermissionLoading) {
    return (
      <div className="h-24 rounded-lg border border-dark-border bg-dark-bg-light animate-pulse" />
    )
  }

  if (blockedReason) {
    return (
      <div className="season-panel bg-dark-bg-light border border-dark-border rounded-lg p-5">
        <SectionHeading>Sua análise</SectionHeading>
        <ReviewRequirement
          reason={blockedReason}
          variant="link"
          igdbId={igdbId}
          slug={game.slug}
          inLibrary={inLibrary}
          inBacklog={inBacklog}
        />
      </div>
    )
  }

  async function handleSave(text: string) {
    try {
      await saveReview(text)
      setIsEditing(false)
    } catch {
      return
    }
  }

  async function handleDelete() {
    try {
      await deleteReview()
      setConfirmOpen(false)
      setIsEditing(false)
    } catch {
      return
    }
  }

  const showEditor = isEditing || !review

  return (
    <div className="season-panel bg-dark-bg-light border border-dark-border rounded-lg p-5">
      <div className="flex items-center justify-between">
        <SectionHeading>Sua análise</SectionHeading>
        {!showEditor && (
          <div className="flex items-center gap-1 -mt-4">
            <IconButton
              variant="bare"
              onClick={() => setIsEditing(true)}
              title="Editar análise"
              aria-label="Editar análise"
            >
              <Pencil className="size-3.5" />
            </IconButton>
            <IconButton
              variant="bare"
              tone="danger"
              onClick={() => setConfirmOpen(true)}
              title="Excluir análise"
              aria-label="Excluir análise"
            >
              <Trash2 className="size-3.5" />
            </IconButton>
          </div>
        )}
      </div>

      {review?.hidden && (
        <div className="mb-3">
          <HiddenReviewNotice />
        </div>
      )}

      {showEditor ? (
        <ReviewEditor
          initialText={review?.text ?? ''}
          onSave={handleSave}
          onCancel={isEditing ? () => setIsEditing(false) : undefined}
          isSaving={isSaving}
        />
      ) : (
        <div className="text-sm text-gray-300">
          <ReviewMarkdown text={review.text} />
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Excluir análise?"
        description="Essa ação não pode ser desfeita. Sua análise será removida permanentemente."
        confirmLabel="Excluir"
        onConfirm={handleDelete}
        isLoading={isDeleting}
      />
    </div>
  )
}
