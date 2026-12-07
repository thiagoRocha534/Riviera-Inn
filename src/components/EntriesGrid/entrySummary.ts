import type { Entry } from '../../services/entries'

/** Consumo em uma linha, como se anota na ficha: "1 Refrigerante lata, 2 Cerveja lata". */
export function consumptionSummary(entry: Entry) {
  return entry.consumo.map((item) => `${item.quantidade} ${item.descricao}`).join(', ')
}

/** Busca por apto, hóspede, responsável, consumo ou observação. */
export function matchesEntrySearch(entry: Entry, search: string) {
  const haystack = [
    entry.apartamento,
    entry.hospede,
    entry.responsavel,
    entry.observacao,
    consumptionSummary(entry),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return haystack.includes(search.toLowerCase())
}
