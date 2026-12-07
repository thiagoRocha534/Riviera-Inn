import type { PaymentMethod } from '../services/entries'

/** Rótulo e cores de cada forma de pagamento (chip e bolinha). */
export const PAYMENT_METHODS: Record<
  PaymentMethod,
  { label: string; className: string; dotClassName: string }
> = {
  dinheiro: {
    label: 'Dinheiro',
    className: 'bg-cash-light text-cash',
    dotClassName: 'bg-cash',
  },
  pix: { label: 'Pix', className: 'bg-pix-light text-pix', dotClassName: 'bg-pix' },
  debito: {
    label: 'Débito',
    className: 'bg-debit-light text-debit',
    dotClassName: 'bg-debit',
  },
  credito: {
    label: 'Crédito',
    className: 'bg-credit-light text-credit',
    dotClassName: 'bg-credit',
  },
}

/**
 * Botões de forma de pagamento em grade: 2×2 no celular (cada um largo o
 * bastante para o dedo), 4 numa linha a partir do `sm`. Cada botão ganha
 * borda própria, em vez da barra única colada do ToggleButtonGroup.
 */
export const PAYMENT_GRID_SX = {
  display: 'grid',
  gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' },
  gap: 1,
  '& .MuiToggleButtonGroup-grouped': {
    m: 0,
    minHeight: 48,
    gap: 1,
    px: 1,
    border: '1px solid #dfe4ea !important',
    borderRadius: '10px !important',
  },
  '& .MuiToggleButtonGroup-grouped.Mui-selected': {
    borderColor: '#0d4f7c !important',
  },
} as const

export const PAYMENT_OPTIONS = Object.entries(PAYMENT_METHODS) as [
  PaymentMethod,
  (typeof PAYMENT_METHODS)[PaymentMethod],
][]
