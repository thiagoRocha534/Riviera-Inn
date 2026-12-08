import Chip from '@mui/material/Chip'
import TextField from '@mui/material/TextField'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import { CONSUMPTION_CATALOG } from '../../constants/hotel'
import { formatCents, maskCurrency, toCents } from '../../utils/masks'

type ConsumptionFieldProps = {
  /** Consumo em centavos (texto, como os demais campos de moeda). */
  value: string
  onChange: (value: string) => void
  error?: string
  disabled: boolean
}

/**
 * Consumo do quarto. A API guarda um valor só; os itens comuns entram com
 * um clique e somam ao valor, e o campo aceita qualquer ajuste manual.
 */
function ConsumptionField({ value, onChange, error, disabled }: ConsumptionFieldProps) {
  function add(cents: number) {
    onChange(String(Number(value || 0) + cents))
  }

  return (
    <div className="col-span-2 flex flex-col gap-4 sm:col-span-6">
      <div className="flex flex-wrap gap-2">
        {CONSUMPTION_CATALOG.map((product) => (
          <Chip
            key={product.descricao}
            icon={<AddRoundedIcon />}
            label={`${product.descricao} · ${formatCents(product.valorUnitario)}`}
            onClick={() => add(product.valorUnitario)}
            disabled={disabled}
            variant="outlined"
            sx={{ fontWeight: 500, borderColor: 'divider' }}
          />
        ))}
      </div>

      <TextField
        label="Consumo"
        value={maskCurrency(value)}
        onChange={(event) => onChange(toCents(event.target.value))}
        error={!!error}
        helperText={error ?? 'Vazio = sem consumo. Entra no total.'}
        placeholder="R$ 0,00"
        disabled={disabled}
        slotProps={{ htmlInput: { inputMode: 'numeric' } }}
        className="sm:max-w-60"
      />
    </div>
  )
}

export default ConsumptionField
