import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  clearSignupReturn,
  readSignupReturn,
  rememberSignupReturn,
} from './signupReturn'

function memoryStorage() {
  const items = new Map<string, string>()
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => items.set(key, value),
    removeItem: (key: string) => items.delete(key),
  }
}

const DAY = 24 * 60 * 60 * 1000

describe('retorno depois do cadastro', () => {
  beforeEach(() => {
    vi.stubGlobal('sessionStorage', memoryStorage())
    vi.stubGlobal('localStorage', memoryStorage())
  })

  const signUpFrom = (path: string) => {
    sessionStorage.setItem('redirectAfterLogin', path)
    rememberSignupReturn(0)
    sessionStorage.removeItem('redirectAfterLogin')
  }

  it('volta ao jogo em outra aba até ser consumido', () => {
    signUpFrom('/games/x')
    expect(readSignupReturn(DAY - 1)).toBe('/games/x')
    clearSignupReturn()
    expect(readSignupReturn(DAY - 1)).toBe('/')
  })

  it('esquece depois que o link de confirmação vence', () => {
    signUpFrom('/games/x')
    expect(readSignupReturn(DAY)).toBe('/')
  })

  it('um cadastro sem destino apaga o anterior', () => {
    signUpFrom('/games/x')
    rememberSignupReturn(0)
    expect(readSignupReturn(1)).toBe('/')
  })

  it('o destino desta aba vale mais que o guardado', () => {
    signUpFrom('/games/x')
    sessionStorage.setItem('redirectAfterLogin', '/games/y')
    expect(readSignupReturn(1)).toBe('/games/y')
  })

  it('não segue destino de fora nem valor estragado', () => {
    signUpFrom('//evil.example')
    expect(readSignupReturn(1)).toBe('/')
    localStorage.setItem('redirectAfterSignup', 'nada')
    expect(readSignupReturn(1)).toBe('/')
  })
})
