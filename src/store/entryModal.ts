import { atom } from 'jotai'

type EntryModalState = {
  open: boolean
  /** null = nova entrada; número = edição da entrada com esse id. */
  entryId: number | null
  /** Quarto já escolhido (id da tabela quarto), ao abrir pelo mapa de quartos. */
  quartoId: number | null
}

/**
 * Estado global do painel de entrada. O cabeçalho e o mapa de quartos abrem
 * para cadastro, o grid abre para edição e o próprio painel fecha.
 */
export const entryModalAtom = atom<EntryModalState>({
  open: false,
  entryId: null,
  quartoId: null,
})

export const openNewEntryModalAtom = atom(null, (_get, set, quartoId?: number) => {
  set(entryModalAtom, { open: true, entryId: null, quartoId: quartoId ?? null })
})

export const openEditEntryModalAtom = atom(null, (_get, set, entryId: number) => {
  set(entryModalAtom, { open: true, entryId, quartoId: null })
})

/**
 * Fechar mantém o `entryId`: durante a animação de saída o painel continua
 * mostrando o mesmo título e conteúdo, sem piscar "Nova entrada".
 */
export const closeEntryModalAtom = atom(null, (_get, set) => {
  set(entryModalAtom, (current) => ({ ...current, open: false }))
})
