import { atomWithStorage } from 'jotai/utils'

/**
 * Último responsável usado num cadastro. A nova entrada já vem com ele
 * preenchido, porque a mesma dupla da recepção registra várias entradas
 * seguidas. Fica no localStorage para sobreviver a um refresh.
 */
export const lastResponsibleAtom = atomWithStorage('riviera:last-responsible', '', undefined, {
  getOnInit: true,
})
