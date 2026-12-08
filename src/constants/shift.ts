import type { Shift } from '../services/entries'

/** Rótulo e cores de cada turno (chip e filtros). */
export const SHIFTS: Record<Shift, { label: string; className: string }> = {
  MANHA: { label: 'Manhã', className: 'bg-pending-light text-pending' },
  TARDE: { label: 'Tarde', className: 'bg-sand/30 text-deep-navy' },
  NOITE: { label: 'Noite', className: 'bg-light-blue text-riviera-blue' },
}

export const SHIFT_OPTIONS = Object.entries(SHIFTS) as [Shift, (typeof SHIFTS)[Shift]][]
