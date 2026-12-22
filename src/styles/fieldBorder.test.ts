import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
// @ts-expect-error a configuração do Tailwind é JS, sem tipos
import config from '../../tailwind.config.js'
import { buttonClasses } from '../components/button'
import { fieldTrigger } from './focus'

const colors = config.theme?.extend?.colors as {
  dark: Record<string, string>
}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map(start => {
    const channel = Number.parseInt(hex.slice(start, start + 2), 16) / 255
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

const source = (path: string) =>
  readFileSync(new URL(`../components/${path}`, import.meta.url), 'utf8')

const FIELDS: Array<[file: string, fields: number]> = [
  ['authInput.tsx', 1],
  ['searchBar.tsx', 1],
  ['listToolbar.tsx', 2],
  ['dateField.tsx', 1],
  ['hoursField.tsx', 1],
  ['reviewEditor.tsx', 1],
  ['userListModal.tsx', 1],
  ['gamePlatformsSection.tsx', 1],
  ['libraryComponents/favoriteGamePicker.tsx', 1],
  ['userGamesComponents/providerSection.tsx', 1],
  ['userGamesComponents/deleteAccountDialog.tsx', 1],
  ['userGamesComponents/platformImportSection.tsx', 1],
  ['userGamesComponents/userProfileForm.tsx', 1],
]

describe('borda dos campos', () => {
  it.each(['bg', 'bg-light', 'bg-lighter', 'bg-darker'])(
    'tem pelo menos 3:1 sobre dark-%s',
    background => {
      expect(
        contrast(colors.dark['field-border'], colors.dark[background])
      ).toBeGreaterThanOrEqual(3)
    }
  )

  it.each(FIELDS)('está nos campos de %s', (file, fields) => {
    expect(source(file).match(/border-dark-field-border/g)).toHaveLength(fields)
  })

  it('não escurece nos seletores ao passar o mouse nem ao abrir', () => {
    expect(fieldTrigger).toContain('hover:border-gray-400')
    expect(fieldTrigger).toContain('data-[state=open]:border-primary-light ')
  })

  it('não escurece no campo de data ao passar o mouse nem ao focar', () => {
    const dateField = source('dateField.tsx')
    expect(dateField).toContain('hover:border-gray-400')
    expect(dateField).not.toContain('border-primary-light/')
  })
})

describe('raio dos botões', () => {
  it.each(['sm', 'md', 'lg'] as const)('é de 6px no tamanho %s', size => {
    const classes = buttonClasses({ size }).split(' ')
    expect(classes.filter(name => name.startsWith('rounded'))).toEqual([
      'rounded-md',
    ])
  })
})
