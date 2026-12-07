import { atom } from 'jotai'

type EntryModalState = {
  open: boolean
  /** null = nova entrada; número = edição da entrada com esse id. */
  entryId: number | null
  /** Apartamento já escolhido. */
  apartamento: string | null
}

/**
 * Estado global do painel de entrada. O cabeçalho e a sidebar abrem
 * para cadastro, o grid abre para edição e o próprio painel fecha.
 */
export const entryModalAtom = atom<EntryModalState>({
  open: false,
  entryId: null,
  apartamento: null,
})

export const openNewEntryModalAtom = atom(null, (_get, set, apartamento?: string) => {
  set(entryModalAtom, { open: true, entryId: null, apartamento: apartamento ?? null })
})

export const openEditEntryModalAtom = atom(null, (_get, set, entryId: number) => {
  set(entryModalAtom, { open: true, entryId, apartamento: null })
})

/**
 * Fechar mantém o `entryId`: durante a animação de saída o painel continua
 * mostrando o mesmo título e conteúdo, sem piscar "Nova entrada".
 */
export const closeEntryModalAtom = atom(null, (_get, set) => {
  set(entryModalAtom, (current) => ({ ...current, open: false }))
})
