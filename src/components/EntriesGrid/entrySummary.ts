import type { Entry } from '../../services/entries'

/** Consumo em uma linha, como se anota na ficha: "2 Cerveja lata, 1 Água". */
export function consumptionSummary(entry: Pick<Entry, 'itensConsumo'>) {
  return entry.itensConsumo.map((item) => `${item.quantidade} ${item.descricao}`).join(', ')
}

/** Busca por quarto, hóspede, responsável ou item consumido dentro da ficha já carregada. */
export function matchesEntrySearch(entry: Entry, search: string) {
  const haystack = [entry.apartamento, entry.hospede, entry.responsavel, consumptionSummary(entry)]
    .join(' ')
    .toLowerCase()
  return haystack.includes(search.toLowerCase())
}
