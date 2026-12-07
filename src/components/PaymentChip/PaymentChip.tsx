import { PAYMENT_METHODS } from '../../constants/payment'
import type { PaymentMethod } from '../../services/entries'

type PaymentChipProps = {
  value: PaymentMethod | null
}

/**
 * Forma de pagamento da entrada: dinheiro, pix, débito ou crédito.
 * Sem pagamento marcado, mostra só um traço.
 */
function PaymentChip({ value }: PaymentChipProps) {
  if (!value) return <span className="text-content-subtle">—</span>

  const { label, className, dotClassName } = PAYMENT_METHODS[value]
  return (
    <span
      className={`inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold ${className}`}
    >
      <span aria-hidden="true" className={`size-1.5 rounded-full ${dotClassName}`} />
      {label}
    </span>
  )
}

export default PaymentChip
