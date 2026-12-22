import { describe, expect, it } from 'vitest'
import { type ProfileCardInput, buildProfileCard } from './model'

const favorite = (i: number, isMain = false) => ({
  igdbId: i,
  name: `Jogo ${i}`,
  coverUrl: `https://images.igdb.com/igdb/image/upload/t_cover_big/c${i}.jpg`,
  isMain,
})

const input = (over: Partial<ProfileCardInput> = {}): ProfileCardInput => ({
  userName: 'ana_joga',
  profilePicture: 'https://res.cloudinary.com/x/a.png',
  gamesAmount: 214,
  totalHoursPlayed: 1532.4,
  played: 87,
  favorites: [],
  ...over,
})

describe('buildProfileCard', () => {
  it('mostra os três números com milhar e hora arredondada', () => {
    expect(buildProfileCard(input()).stats).toEqual([
      { value: '214', label: 'JOGOS' },
      { value: '87', label: 'JOGADOS', gold: true },
      { value: '1.532\u00a0h', label: 'JOGADAS' },
    ])
  })

  it('tira jogados zerado e menos de uma hora', () => {
    const card = buildProfileCard(
      input({ played: 0, totalHoursPlayed: 0.4, gamesAmount: 7 })
    )
    expect(card.stats).toEqual([{ value: '7', label: 'JOGOS' }])
  })

  it('não mostra número nenhum com a biblioteca vazia', () => {
    const card = buildProfileCard(input({ gamesAmount: 0 }))
    expect(card.stats).toEqual([])
  })

  it('põe o favorito principal primeiro, sem mudar a ordem dos outros', () => {
    const card = buildProfileCard(
      input({ favorites: [favorite(1), favorite(2), favorite(3, true)] })
    )
    expect(card.covers.map(c => c.name)).toEqual(['Jogo 3', 'Jogo 1', 'Jogo 2'])
  })

  it('sem principal marcado, o primeiro ganha o destaque', () => {
    const card = buildProfileCard(
      input({ favorites: [favorite(1), favorite(2)] })
    )
    expect(card.covers.map(c => c.name)).toEqual(['Jogo 1', 'Jogo 2'])
  })

  it('pede a capa em alta resolução e aceita jogo sem capa', () => {
    const card = buildProfileCard(
      input({
        favorites: [favorite(1), { ...favorite(2), coverUrl: null }],
      })
    )
    expect(card.covers[0].url).toContain('/t_cover_big_2x/')
    expect(card.covers[1].url).toBeNull()
  })

  it('usa o @ e a inicial; sem nome de usuário, não inventa um', () => {
    expect(buildProfileCard(input())).toMatchObject({
      handle: '@ana_joga',
      initial: 'A',
    })
    expect(
      buildProfileCard(input({ userName: null, profilePicture: '' }))
    ).toMatchObject({ handle: null, initial: 'E', avatarUrl: null })
  })
})
