import { atom } from 'jotai'
import type { Entry } from '../services/entries'

type DeleteEntryDialogState = {
  open: boolean
  /** Entrada a excluir. Guardada inteira para a modal citar apto e horário. */
  entry: Entry | null
}

/** Estado global da modal de confirmação de exclusão. O grid abre, a modal fecha. */
export const deleteEntryDialogAtom = atom<DeleteEntryDialogState>({ open: false, entry: null })

export const openDeleteEntryDialogAtom = atom(null, (_get, set, entry: Entry) => {
  set(deleteEntryDialogAtom, { open: true, entry })
})

/** Fechar mantém a `entry`, para o texto não sumir durante a animação de saída. */
export const closeDeleteEntryDialogAtom = atom(null, (_get, set) => {
  set(deleteEntryDialogAtom, (current) => ({ ...current, open: false }))
})
