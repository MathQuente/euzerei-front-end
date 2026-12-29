import { USER_NAME_REGEX } from '../schemas/userNameSchema.js'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const CLOUDINARY_HOST = 'res.cloudinary.com'
const DISCORD_HOST = 'cdn.discordapp.com'

/** Aceita só handle ou UUID (devolvidos em minúsculas): o resto nunca chega à API nem ao HTML. */
export function parseProfileRef(raw: string | null | undefined): string | null {
  if (!raw) return null
  const ref = raw.toLowerCase()
  return USER_NAME_REGEX.test(ref) || UUID.test(ref) ? ref : null
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export interface ProfileStats {
  games: number
  zerados: number | null
  hours: number
  hundred: number
  followers: number
}

export function formatCount(value: number): string {
  return Math.round(value).toLocaleString('pt-BR')
}

/** 999 vira "999"; 1.234 vira "1,2 mil"; 12.000 vira "12 mil". */
export function formatFollowers(value: number): string {
  if (value < 1000) return String(value)
  return `${(Math.floor(value / 100) / 10).toLocaleString('pt-BR')} mil`
}

function plural(count: number, one: string, many: string): string {
  return `${formatCount(count)} ${count === 1 ? one : many}`
}

function joinPt(parts: string[]): string {
  if (parts.length <= 1) return parts.join('')
  return `${parts.slice(0, -1).join(', ')} e ${parts[parts.length - 1]}`
}

/** "395 jogos, 46 jogados e 3.886 h de jogo." ou o texto fixo sem números. */
export function profileText(
  handle: string,
  stats?: Pick<ProfileStats, 'games' | 'zerados' | 'hours'> | null
) {
  const fixed = `Veja a biblioteca de jogos de @${handle} no EuZerei.`
  const parts: string[] = []
  if (stats && stats.games > 0) {
    parts.push(plural(stats.games, 'jogo', 'jogos'))
    if (stats.zerados && stats.zerados > 0)
      parts.push(plural(stats.zerados, 'jogado', 'jogados'))
    if (stats.hours >= 1) parts.push(`${formatCount(stats.hours)} h de jogo`)
  }
  return {
    title: `@${handle} no EuZerei`,
    description: parts.length > 0 ? `${joinPt(parts)}.` : fixed,
  }
}

/** Avatar só do Cloudinary do app ou do CDN de avatares do Discord (login); o resto é ignorado. */
export function safeAvatarUrl(url: string | null | undefined): string | null {
  if (!url) return null
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password)
      return null
    const known =
      parsed.hostname === CLOUDINARY_HOST ||
      (parsed.hostname === DISCORD_HOST &&
        parsed.pathname.startsWith('/avatars/'))
    return known ? parsed.href : null
  } catch {
    return null
  }
}

/** Capas só do host de imagens da IGDB, caminho de upload, sempre HTTPS. */
export function safeCoverUrl(url: string | null | undefined): string | null {
  if (!url) return null
  try {
    const parsed = new URL(url)
    const ok =
      parsed.protocol === 'https:' &&
      parsed.hostname === 'images.igdb.com' &&
      !parsed.username &&
      !parsed.password &&
      parsed.pathname.startsWith('/igdb/image/upload/')
    return ok ? parsed.href : null
  } catch {
    return null
  }
}

/** Marcador curto na URL do cartão: muda quando o avatar ou os números mudam. */
export function cardVersion(
  parts: ReadonlyArray<string | number | null | undefined>
): string {
  const text = parts.map(p => p ?? '').join('|')
  if (text.replace(/\|/g, '') === '') return '0'
  let hash = 5381
  for (let i = 0; i < text.length; i++) {
    hash = ((hash << 5) + hash + text.charCodeAt(i)) >>> 0
  }
  return hash.toString(36)
}

interface MetaInput {
  handle: string
  stats?: Pick<ProfileStats, 'games' | 'zerados' | 'hours'> | null
  origin: string
  imageUrl: string
}

function setMeta(
  html: string,
  attr: 'name' | 'property',
  key: string,
  content: string
) {
  const tag = `<meta ${attr}="${key}" content="${escapeHtml(content)}" />`
  const existing = new RegExp(`<meta\\s[^>]*?${attr}="${key}"[^>]*>`)
  if (existing.test(html)) return html.replace(existing, () => tag)
  return html.replace('</head>', () => `${tag}\n  </head>`)
}

interface ShareMeta {
  title: string
  description: string
  url: string
  imageUrl: string
}

/** Troca o título, o canônico e as tags de compartilhamento do `index.html`. */
export function applyShareMeta(html: string, meta: ShareMeta): string {
  const { title, description, url, imageUrl } = meta
  let out = html.replace(
    /<title>[\s\S]*?<\/title>/,
    () => `<title>${escapeHtml(title)}</title>`
  )
  out = out.replace(
    /<link\s[^>]*?rel="canonical"[^>]*>/,
    () => `<link rel="canonical" href="${escapeHtml(url)}" />`
  )
  out = setMeta(out, 'name', 'description', description)
  out = setMeta(out, 'property', 'og:title', title)
  out = setMeta(out, 'property', 'og:description', description)
  out = setMeta(out, 'property', 'og:url', url)
  out = setMeta(out, 'property', 'og:image', imageUrl)
  out = setMeta(out, 'name', 'twitter:title', title)
  out = setMeta(out, 'name', 'twitter:description', description)
  out = setMeta(out, 'name', 'twitter:image', imageUrl)
  return out
}

export function applyProfileMeta(html: string, input: MetaInput): string {
  return applyShareMeta(html, {
    ...profileText(input.handle, input.stats),
    url: `${input.origin}/users/${encodeURIComponent(input.handle)}`,
    imageUrl: input.imageUrl,
  })
}
