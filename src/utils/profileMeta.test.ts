import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  applyProfileMeta,
  cardVersion,
  escapeHtml,
  formatCount,
  formatFollowers,
  parseProfileRef,
  profileText,
  safeAvatarUrl,
  safeCoverUrl,
} from './profileMeta'

const BASE_HTML = `<!DOCTYPE html>
<html lang="pt-BR">
  <head>
    <title>EuZerei</title>
    <link rel="canonical" href="https://euzereiapp.vercel.app/" />
    <meta
      name="description"
      content="Descrição genérica."
    />
    <meta property="og:title" content="EuZerei" />
    <meta
      property="og:description"
      content="Descrição genérica."
    />
    <meta property="og:url" content="https://euzereiapp.vercel.app/" />
    <meta
      property="og:image"
      content="https://euzereiapp.vercel.app/og-image.jpg"
    />
    <meta name="twitter:card" content="summary_large_image" />
    <meta
      name="twitter:image"
      content="https://euzereiapp.vercel.app/og-image.jpg"
    />
  </head>
  <body></body>
</html>`

const input = {
  handle: 'ana-zerou',
  origin: 'https://euzereiapp.vercel.app',
  imageUrl: 'https://euzereiapp.vercel.app/_share/og?ref=ana-zerou&v=abc',
}

describe('parseProfileRef', () => {
  it('aceita handle válido', () => {
    expect(parseProfileRef('ana-zerou')).toBe('ana-zerou')
    expect(parseProfileRef('a_b')).toBe('a_b')
    expect(parseProfileRef('x'.repeat(30))).toBe('x'.repeat(30))
  })

  it('aceita UUID', () => {
    const id = '5e6f1caf-622a-4014-bc29-8e60a18ced9c'
    expect(parseProfileRef(id)).toBe(id)
  })

  it('normaliza a caixa', () => {
    expect(parseProfileRef('Ana-Zerou')).toBe('ana-zerou')
  })

  it('rejeita tamanho fora do limite', () => {
    expect(parseProfileRef('ab')).toBeNull()
    expect(parseProfileRef('x'.repeat(31))).toBeNull()
  })

  it('rejeita caracteres perigosos e vazios', () => {
    for (const bad of [
      '',
      undefined,
      null,
      'a/b',
      '../etc',
      'ana zerou',
      'ana"onload=1',
      '<script>',
      'ana?x=1',
      '-ana',
      'ana-',
    ]) {
      expect(parseProfileRef(bad as string)).toBeNull()
    }
  })
})

describe('escapeHtml', () => {
  it('escapa os cinco caracteres perigosos', () => {
    expect(escapeHtml(`<a href="x" y='z'>&`)).toBe(
      '&lt;a href=&quot;x&quot; y=&#39;z&#39;&gt;&amp;'
    )
  })
})

describe('profileText', () => {
  it('usa texto fixo sem números', () => {
    const t = profileText('ana-zerou')
    expect(t.title).toBe('@ana-zerou no EuZerei')
    expect(t.description).toBe(
      'Veja a biblioteca de jogos de @ana-zerou no EuZerei.'
    )
    expect(`${t.title}${t.description}`).not.toMatch(/\d/)
  })
})

describe('safeAvatarUrl', () => {
  it('só aceita https do Cloudinary', () => {
    const ok = 'https://res.cloudinary.com/demo/image/upload/v1/a.webp'
    expect(safeAvatarUrl(ok)).toBe(ok)
  })

  it('aceita avatar do CDN de avatares do Discord', () => {
    const ok = 'https://cdn.discordapp.com/avatars/335975273335881729/abc.png'
    expect(safeAvatarUrl(ok)).toBe(ok)
  })

  it('recusa outros caminhos do CDN do Discord', () => {
    expect(
      safeAvatarUrl('https://cdn.discordapp.com/attachments/1/2/x.png')
    ).toBeNull()
  })

  it('recusa outros hosts, http, host disfarçado e lixo', () => {
    for (const bad of [
      'http://res.cloudinary.com/a.png',
      'https://evil.com/a.png',
      'https://res.cloudinary.com.evil.com/a.png',
      'https://evil.com/res.cloudinary.com/a.png',
      'https://user@res.cloudinary.com@evil.com/a.png',
      'https://user:senha@res.cloudinary.com/a.png',
      'https://user@res.cloudinary.com/a.png',
      'javascript:alert(1)',
      'nao-e-url',
      '',
      null,
      undefined,
    ]) {
      expect(safeAvatarUrl(bad as string)).toBeNull()
    }
  })
})

describe('cardVersion', () => {
  it('muda quando qualquer parte muda e é estável', () => {
    expect(cardVersion(['a', 1])).toBe(cardVersion(['a', 1]))
    expect(cardVersion(['a', 1])).not.toBe(cardVersion(['a', 2]))
    expect(cardVersion(['a', 1])).not.toBe(cardVersion(['b', 1]))
  })

  it('sem nada vale 0', () => {
    expect(cardVersion([null, undefined])).toBe('0')
  })
})

describe('formatCount e formatFollowers', () => {
  it('usa ponto de milhar e arredonda', () => {
    expect(formatCount(3886.89)).toBe('3.887')
    expect(formatCount(395)).toBe('395')
    expect(formatCount(12450)).toBe('12.450')
  })

  it('seguidores: número até 999, "mil" depois', () => {
    expect(formatFollowers(0)).toBe('0')
    expect(formatFollowers(999)).toBe('999')
    expect(formatFollowers(1000)).toBe('1 mil')
    expect(formatFollowers(1234)).toBe('1,2 mil')
    expect(formatFollowers(12000)).toBe('12 mil')
  })
})

describe('profileText com números', () => {
  const t = (s: Parameters<typeof profileText>[1]) =>
    profileText('ana', s).description

  it('jogos, zerados e horas', () => {
    expect(t({ games: 395, zerados: 46, hours: 3886.4 })).toBe(
      '395 jogos, 46 jogados e 3.886 h de jogo.'
    )
  })

  it('sem zerados disponível', () => {
    expect(t({ games: 395, zerados: null, hours: 3886 })).toBe(
      '395 jogos e 3.886 h de jogo.'
    )
  })

  it('singular', () => {
    expect(t({ games: 1, zerados: 1, hours: 0 })).toBe('1 jogo e 1 jogado.')
  })

  it('biblioteca vazia ou sem dados: texto fixo', () => {
    const fixed = 'Veja a biblioteca de jogos de @ana no EuZerei.'
    expect(t({ games: 0, zerados: 0, hours: 0 })).toBe(fixed)
    expect(t(null)).toBe(fixed)
    expect(t(undefined)).toBe(fixed)
  })
})

describe('safeCoverUrl', () => {
  it('aceita só o host de imagens da IGDB', () => {
    const ok = 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1.jpg'
    expect(safeCoverUrl(ok)).toBe(ok)
  })

  it('recusa outros hosts, http, credenciais e caminhos', () => {
    for (const bad of [
      'http://images.igdb.com/igdb/image/upload/a.jpg',
      'https://images.igdb.com.evil.com/igdb/image/upload/a.jpg',
      'https://evil.com/igdb/image/upload/a.jpg',
      'https://u@images.igdb.com/igdb/image/upload/a.jpg',
      'https://images.igdb.com/other/a.jpg',
      '',
      null,
      undefined,
    ]) {
      expect(safeCoverUrl(bad as string)).toBeNull()
    }
  })
})

describe('applyProfileMeta', () => {
  const out = applyProfileMeta(BASE_HTML, input)

  it('troca título e descrição', () => {
    expect(out).toContain('<title>@ana-zerou no EuZerei</title>')
    expect(out).toContain(
      'content="Veja a biblioteca de jogos de @ana-zerou no EuZerei."'
    )
    expect(out).not.toContain('Descrição genérica')
  })

  it('aponta og:url e canonical para o perfil', () => {
    expect(out).toContain(
      '<meta property="og:url" content="https://euzereiapp.vercel.app/users/ana-zerou" />'
    )
    expect(out).toContain(
      '<link rel="canonical" href="https://euzereiapp.vercel.app/users/ana-zerou" />'
    )
  })

  it('usa a imagem do cartão em og e twitter', () => {
    expect(out).not.toContain('og-image.jpg')
    expect(out.match(/_share\/og\?ref=ana-zerou&amp;v=abc/g)).toHaveLength(2)
  })

  it('acrescenta twitter:title e description e og:image:alt quando faltam', () => {
    expect(out).toContain('name="twitter:title"')
    expect(out).toContain('name="twitter:description"')
  })

  it('mantém o resto do documento', () => {
    expect(out).toContain('<meta name="twitter:card"')
    expect(out).toContain('<body></body>')
  })

  it('escapa um handle hostil nas tags', () => {
    const hostile = applyProfileMeta(BASE_HTML, {
      ...input,
      handle: '"><script>x</script>',
    })
    expect(hostile).not.toContain('<script>')
  })

  it('descrição com números quando há stats', () => {
    const withStats = applyProfileMeta(BASE_HTML, {
      ...input,
      stats: { games: 395, zerados: 46, hours: 3886 },
    })
    expect(withStats).toContain(
      'content="395 jogos, 46 jogados e 3.886 h de jogo."'
    )
  })

  it('handle longo continua inteiro (o corte é do cartão)', () => {
    const h = 'x'.repeat(30)
    expect(applyProfileMeta(BASE_HTML, { ...input, handle: h })).toContain(
      `@${h} no EuZerei`
    )
  })

  it('não quebra em html sem as tags (insere)', () => {
    const bare = applyProfileMeta(
      '<html><head><title>x</title></head></html>',
      input
    )
    expect(bare).toContain('property="og:title"')
    expect(bare).toContain('property="og:image"')
  })
})

describe('applyProfileMeta no index.html real', () => {
  const real = readFileSync('index.html', 'utf8')
  const out = applyProfileMeta(real, input)
  const count = (needle: string) => out.split(needle).length - 1

  it('cada tag de compartilhamento aparece uma vez só, com o valor do perfil', () => {
    for (const key of [
      'property="og:title"',
      'property="og:description"',
      'property="og:url"',
      'property="og:image"',
      'name="twitter:title"',
      'name="twitter:description"',
      'name="twitter:image"',
      'name="description"',
    ]) {
      expect(count(key), key).toBe(1)
    }
    expect(count('rel="canonical"')).toBe(1)
    expect(count('<title>')).toBe(1)
    expect(out).not.toContain('og-image.jpg')
    expect(out).toContain('@ana-zerou no EuZerei')
  })
})
