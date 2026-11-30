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

  it.each([
    ['an unknown type', item('WISHLIST_RELEASED')],
    ['an unknown store', item('IMPORT_FAILED', { store: 'gog' })],
    ['a follower without actor', item('NEW_FOLLOWER')],
  ])('ignores %s', (_label, notification) => {
    expect(notificationText(notification)).toBeNull()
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
