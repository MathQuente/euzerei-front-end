import { Download, Flag, Gamepad2, Sparkles, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { focusRing } from '../../styles/focus'
import type { NotificationItem } from '../../types/notification'
import { formatWhen } from '../../utils/formatWhen'
import type { NotificationText } from '../../utils/notificationText'
import AvatarImage from '../avatarImage'

interface NotificationRowProps {
  item: NotificationItem
  text: NotificationText
  onOpen: () => void
}

function Thumb({ item, cover }: { item: NotificationItem; cover?: string }) {
  const [failed, setFailed] = useState(false)
  if (cover && !failed) {
    return (
      <img
        src={cover}
        alt=""
        onError={() => setFailed(true)}
        className="h-[52px] w-10 rounded object-cover"
      />
    )
  }
  if (item.actor) {
    return (
      <AvatarImage
        src={item.actor.profilePicture}
        className="size-10 rounded-full object-cover"
      />
    )
  }
  const Icon = /^(REVIEW|LIST)_/.test(item.type)
    ? Flag
    : item.type === 'IMPORT_FAILED'
      ? TriangleAlert
      : item.type === 'WISHLIST_RELEASED'
        ? Gamepad2
        : item.type === 'WRAPPED_READY'
          ? Sparkles
          : Download
  return (
    <span className="grid size-10 place-items-center rounded-lg bg-dark-bg-lighter text-primary-link">
      <Icon className="size-5" aria-hidden="true" />
    </span>
  )
}

export function NotificationRow({ item, text, onOpen }: NotificationRowProps) {
  return (
    <li className="border-b border-dark-border last:border-b-0">
      <Link
        to={text.to}
        onClick={onOpen}
        className={`grid grid-cols-[2.5rem_1fr_0.5rem] items-center gap-3 px-4 py-3 transition-colors hover:bg-dark-bg-lighter ${focusRing} focus-visible:-outline-offset-2`}
      >
        <Thumb item={item} cover={text.cover} />
        <span className="min-w-0">
          <span
            className={`block break-words text-corpo-s leading-snug ${
              item.read ? 'text-gray-400' : 'font-semibold text-white'
            }`}
          >
            {text.title}
          </span>
          <span className="mt-0.5 block text-xs text-gray-400">
            {text.detail && `${text.detail} · `}
            {formatWhen(Date.parse(item.createdAt))}
          </span>
        </span>
        {item.read ? (
          <span />
        ) : (
          <span className="size-2 rounded-full bg-primary-light">
            <span className="sr-only">Não lida</span>
          </span>
        )}
      </Link>
    </li>
  )
}
