import { atom } from 'jotai'
import type { ShiftFilterValue } from '../services/entries'

/**
 * Filtros do fechamento. Estado global: o PeriodReportFilters escreve, o
 * PeriodReportGrid lê e filtra. Datas vazias = sem limite.
 */
export const periodReportFromAtom = atom('')
export const periodReportToAtom = atom('')
export const periodReportShiftAtom = atom<ShiftFilterValue>('todos')
