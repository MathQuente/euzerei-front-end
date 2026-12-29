/** Para busca sem diferenciar acento nem maiúscula. */
export function normalizeText(text: string) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}
