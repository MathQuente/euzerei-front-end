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

export function profileText(handle: string) {
  return {
    title: `@${handle} no EuZerei`,
    description: `Veja a biblioteca de jogos de @${handle} no EuZerei.`,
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

/** Marcador curto na URL do cartão: muda quando o avatar muda. */
export function avatarVersion(url: string | null | undefined): string {
  if (!url) return '0'
  let hash = 5381
  for (let i = 0; i < url.length; i++) {
    hash = ((hash << 5) + hash + url.charCodeAt(i)) >>> 0
  }
  return hash.toString(36)
}

interface MetaInput {
  handle: string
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

/** Troca as tags de compartilhamento do `index.html` pelas do perfil. */
export function applyProfileMeta(html: string, input: MetaInput): string {
  const { title, description } = profileText(input.handle)
  const url = `${input.origin}/users/${encodeURIComponent(input.handle)}`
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
  out = setMeta(out, 'property', 'og:image', input.imageUrl)
  out = setMeta(out, 'name', 'twitter:title', title)
  out = setMeta(out, 'name', 'twitter:description', description)
  out = setMeta(out, 'name', 'twitter:image', input.imageUrl)
  return out
}
