import { atom } from 'jotai'

/** A modal de cadastro de usuário está aberta? A Sidebar abre, a modal fecha. */
export const registerUserDialogAtom = atom(false)

export const openRegisterUserDialogAtom = atom(null, (_get, set) => {
  set(registerUserDialogAtom, true)
})

export const closeRegisterUserDialogAtom = atom(null, (_get, set) => {
  set(registerUserDialogAtom, false)
})
