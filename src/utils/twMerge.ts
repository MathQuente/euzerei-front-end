import { extendTailwindMerge } from 'tailwind-merge'

/** Os `fontSize` próprios do tailwind.config.js. */
export const TEXT_SIZES = ['selo', 'corpo-s', 'corpo', 'titulo-pagina']

// Sem registrar os nomes, `text-selo` seria lido como cor e apagado por `text-white`.
export const twMerge = extendTailwindMerge({
  extend: { classGroups: { 'font-size': [{ text: TEXT_SIZES }] } },
})
