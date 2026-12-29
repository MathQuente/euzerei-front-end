import { describe, expect, it } from 'vitest'
import type { NotificationItem } from '../types/notification'
import { notificationText, unreadLabel } from './notificationText'

const item = (
  type: string,
  data: Record<string, unknown> = {},
  actor: NotificationItem['actor'] = null
): NotificationItem => ({
  id: '1',
  type,
  createdAt: '2026-12-10T12:00:00.000Z',
  read: false,
  data,
  actor,
})

const imported = (data: Record<string, unknown>) =>
  notificationText(
    item('IMPORT_FINISHED', { store: 'steam', warning: false, ...data })
  )?.title

describe('notificationText', () => {
  it('WRAPPED_READY leva à retrospectiva do ano', () => {
    expect(notificationText(item('WRAPPED_READY', { year: 2026 }))).toEqual({
      title: 'Sua retrospectiva de 2026 está pronta',
      detail: 'Veja os jogos que você zerou',
      to: '/retrospectiva/2026',
    })
  })

  it.each([
    ['sem ano', {}],
    ['ano como texto', { year: '2026' }],
    ['ano antes de 2026', { year: 2025 }],
    ['ano com decimal', { year: 2026.5 }],
    ['ano absurdo', { year: 99999 }],
  ])('WRAPPED_READY %s é escondido', (_label, data) => {
    expect(notificationText(item('WRAPPED_READY', data))).toBeNull()
  })

  it.each([
    [
      { added: 12, updated: 30 },
      'Importação da Steam concluída: 12 jogos novos, 30 atualizados',
    ],
    [
      { added: 1, updated: 1 },
      'Importação da Steam concluída: 1 jogo novo, 1 atualizado',
    ],
    [{ added: 2, updated: 0 }, 'Importação da Steam concluída: 2 jogos novos'],
    [
      { added: 0, updated: 3 },
      'Importação da Steam concluída: 3 jogos atualizados',
    ],
    [
      { added: 0, updated: 0, warning: true },
      'Importação da Steam concluída com avisos',
    ],
    [
      { added: 2, updated: 0, warning: true },
      'Importação da Steam concluída com avisos: 2 jogos novos',
    ],
  ])('describes a finished import %o', (data, title) => {
    expect(imported(data)).toBe(title)
  })

  it.each([
    ['steam', 'A importação da Steam falhou', 'plataforma-steam'],
    ['xbox', 'A importação do Xbox falhou', 'plataforma-xbox'],
    ['psn', 'A importação da PlayStation falhou', 'plataforma-playstation'],
  ])(
    'names the %s store in a failure and points to its card',
    (store, title, card) => {
      expect(notificationText(item('IMPORT_FAILED', { store }))).toEqual({
        title,
        to: `/configuracoes/importar#${card}`,
      })
    }
  )

  it('names the follower by handle and links to the profile', () => {
    const actor = { id: 'abc', userName: 'ana', profilePicture: null }

    expect(notificationText(item('NEW_FOLLOWER', {}, actor))).toEqual({
      title: '@ana começou a seguir você',
      to: '/users/ana',
    })
  })

  it('names a released wishlist game and links to its page', () => {
    const cover =
      'https://images.igdb.com/igdb/image/upload/t_cover_big/co1.jpg'

    expect(
      notificationText(
        item('WISHLIST_RELEASED', {
          igdbId: 42,
          name: 'Hollow Knight: Silksong',
          slug: 'hollow-knight-silksong',
          coverUrl: cover,
        })
      )
    ).toEqual({
      title: 'Hollow Knight: Silksong já saiu',
      detail: 'Da sua lista de desejos',
      cover,
      to: '/games/hollow-knight-silksong',
    })
  })

  it.each([
    ['no cover', null],
    ['a cover from another host', 'https://example.test/x.jpg'],
    ['a look-alike host', 'https://images.igdb.com.example.test/x.jpg'],
  ])('uses the id when there is no slug and ignores %s', (_label, coverUrl) => {
    const text = notificationText(
      item('WISHLIST_RELEASED', {
        igdbId: 42,
        name: 'Jogo',
        slug: null,
        coverUrl,
      })
    )

    expect(text?.to).toBe('/games/42')
    expect(text?.cover).toBeUndefined()
  })

  const review = {
    igdbId: 42,
    name: 'Elden Ring',
    slug: 'elden-ring',
    coverUrl: null,
  }
  const to = '/games/elden-ring/reviews#sua-analise'

  it.each([
    ['REVIEW_HIDDEN', 'Sua análise de Elden Ring foi ocultada'],
    ['REVIEW_REMOVED', 'Sua análise de Elden Ring foi removida'],
  ])('explains %s with the reason', (type, title) => {
    expect(
      notificationText(item(type, { ...review, reason: 'SPOILER' }))
    ).toEqual({ title, detail: 'Motivo: spoiler', to })
  })

  it.each([
    ['OFFENSE', 'Motivo: ofensa'],
    ['SPAM', 'Motivo: spam'],
    ['OTHER', 'Motivo: outro'],
    ['NEW_REASON', undefined],
    [undefined, undefined],
  ])('describes the reason %s as %s', (reason, detail) => {
    expect(
      notificationText(item('REVIEW_HIDDEN', { ...review, reason }))?.detail
    ).toBe(detail)
  })

  it('says a review is back, without a reason', () => {
    expect(
      notificationText(item('REVIEW_RESTORED', { ...review, reason: 'SPAM' }))
    ).toEqual({
      title: 'Sua análise de Elden Ring voltou a aparecer',
      to,
    })
  })

  it.each([
    ['an unknown type', item('SOMETHING_NEW')],
    ['a moderation notice without a game', item('REVIEW_HIDDEN')],
    ['a release without a game', item('WISHLIST_RELEASED', { name: 'X' })],
    ['a release without a name', item('WISHLIST_RELEASED', { igdbId: 1 })],
    ['an unknown store', item('IMPORT_FAILED', { store: 'gog' })],
    ['a follower without actor', item('NEW_FOLLOWER')],
  ])('ignores %s', (_label, notification) => {
    expect(notificationText(notification)).toBeNull()
  })
})

describe('avisos de lista', () => {
  const data = { listId: 'l1', title: 'Melhores' }
  const fan = { id: 'u1', userName: 'ana', profilePicture: null }

  it('diz quem curtiu e leva à lista', () => {
    expect(notificationText(item('LIST_LIKED', data, fan))).toEqual({
      title: '@ana curtiu sua lista Melhores',
      to: '/listas/l1',
    })
    expect(notificationText(item('LIST_LIKED', data))).toBeNull()
  })

  it.each([
    [
      'LIST_HIDDEN',
      'Sua lista Melhores foi ocultada',
      'Motivo: spam',
      '/listas/l1',
    ],
    [
      'LIST_REMOVED',
      'Sua lista Melhores foi removida',
      'Motivo: spam',
      '/userLibrary',
    ],
    [
      'LIST_RESTORED',
      'Sua lista Melhores voltou a aparecer',
      undefined,
      '/listas/l1',
    ],
  ])('%s', (type, title, detail, to) => {
    expect(
      notificationText(item(type, { ...data, reason: 'SPAM' }))
    ).toStrictEqual({ title, ...(detail && { detail }), to })
  })
})

describe('unreadLabel', () => {
  it.each([
    [0, 'Notificações'],
    [1, 'Notificações, 1 não lida'],
    [12, 'Notificações, 12 não lidas'],
  ])('names the button for %i unread', (count, label) => {
    expect(unreadLabel(count)).toBe(label)
  })
})
