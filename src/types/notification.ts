export interface NotificationActor {
  id: string
  userName: string | null
  profilePicture: string | null
}

export interface NotificationItem {
  id: string
  /** O backend pode mandar tipos que esta versão ainda não conhece. */
  type: string
  createdAt: string
  read: boolean
  data: Record<string, unknown>
  actor: NotificationActor | null
}

export interface NotificationPage {
  items: NotificationItem[]
  nextCursor: string | null
}

export interface UnreadCountResponse {
  count: number
}

export type MarkReadPayload = { ids: string[] } | { before: string }
