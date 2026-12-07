import { atom } from 'jotai'
import type { ShiftFilterValue } from '../services/entries'
import { today } from '../utils/today'

/**
 * Dia aberto na tela de controle diário. A ficha não se divide mais em
 * dia/noite: mostra todas as entradas da data, e o turno de cada uma vem
 * da própria entrada. Estado global: a barra da ficha escreve; o grid, o
 * resumo e o painel de entrada leem. Começa em hoje.
 */
export const sheetDateAtom = atom(today())

/** Filtro de turno da ficha aberta: o grid e o resumo mostram só as entradas dele. */
export const sheetShiftFilterAtom = atom<ShiftFilterValue>('todos')

/** A data num objeto, para usar direto como chave de query e de ficha. */
export const sheetKeyAtom = atom((get) => ({ data: get(sheetDateAtom) }))

/** Busca por hóspede ou apartamento dentro da ficha aberta. Vazio = sem filtro. */
export const entriesSearchAtom = atom('')

export const applyEntriesSearchAtom = atom(null, (_get, set, search: string) => {
  set(entriesSearchAtom, search.trim())
})

export const clearEntriesSearchAtom = atom(null, (_get, set) => {
  set(entriesSearchAtom, '')
})
