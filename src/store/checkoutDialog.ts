import { atom } from 'jotai'
import type { Entry } from '../services/entries'

type CheckoutDialogState = {
  open: boolean
  /** Entrada a fechar. Guardada inteira para a modal mostrar apto, entrada e valor. */
  entry: Entry | null
}

/** Estado global da modal de "Registrar saída". O grid abre. */
export const checkoutDialogAtom = atom<CheckoutDialogState>({ open: false, entry: null })

export const openCheckoutDialogAtom = atom(null, (_get, set, entry: Entry) => {
  set(checkoutDialogAtom, { open: true, entry })
})

/** Fechar mantém a `entry`, para o texto não sumir durante a animação de saída. */
export const closeCheckoutDialogAtom = atom(null, (_get, set) => {
  set(checkoutDialogAtom, (current) => ({ ...current, open: false }))
})
