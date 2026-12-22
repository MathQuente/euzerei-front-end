import { describe, expect, it } from 'vitest'
import { genreLabel } from './genreLabel'

describe('genreLabel', () => {
  it('traduz o gênero da IGDB', () => {
    expect(genreLabel('Role-playing (RPG)')).toBe('RPG')
    expect(genreLabel('Adventure')).toBe('Aventura')
    expect(genreLabel("Hack and slash/Beat 'em up")).toBe('Ação e combate')
  })

  it('deixa como veio o que já é igual ou desconhecido', () => {
    expect(genreLabel('Indie')).toBe('Indie')
    expect(genreLabel('Gênero novo')).toBe('Gênero novo')
  })
})
