import type { Entry } from '../../services/entries'

/** Busca por quarto, hóspede ou responsável dentro da ficha já carregada. */
export function matchesEntrySearch(entry: Entry, search: string) {
  const haystack = [entry.apartamento, entry.hospede, entry.responsavel].join(' ').toLowerCase()
  return haystack.includes(search.toLowerCase())
}
