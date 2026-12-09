import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineRounded'
import { CONSUMPTION_CATALOG } from '../../constants/hotel'
import { formatCents, maskCurrency, onlyDigits, toCents } from '../../utils/masks'
import { consumptionTotal, newConsumptionItem } from './entryFormValues'
import type { ConsumptionFormItem } from './entryFormValues'

type ConsumptionFieldProps = {
  items: ConsumptionFormItem[]
  onChange: (items: ConsumptionFormItem[]) => void
  error?: string
  disabled: boolean
}

/**
 * Itens consumidos no quarto (vão em `itensConsumo`). Os comuns entram com
 * um clique; somar de novo o mesmo item aumenta a quantidade.
 */
function ConsumptionField({ items, onChange, error, disabled }: ConsumptionFieldProps) {
  function update(key: string, patch: Partial<ConsumptionFormItem>) {
    onChange(items.map((item) => (item.key === key ? { ...item, ...patch } : item)))
  }

  function addFromCatalog(descricao: string, valorUnitario: number) {
    const existing = items.find((item) => item.descricao === descricao)
    if (existing) {
      update(existing.key, { quantidade: String(Number(existing.quantidade || 0) + 1) })
      return
    }
    onChange([...items, newConsumptionItem(descricao, String(valorUnitario))])
  }

  const total = consumptionTotal(items)

  return (
    <div className="col-span-2 flex flex-col gap-4 sm:col-span-6">
      <div className="flex flex-wrap gap-2">
        {CONSUMPTION_CATALOG.map((product) => (
          <Chip
            key={product.descricao}
            icon={<AddRoundedIcon />}
            label={`${product.descricao} · ${formatCents(product.valorUnitario)}`}
            onClick={() => addFromCatalog(product.descricao, product.valorUnitario)}
            disabled={disabled}
            variant="outlined"
            sx={{ fontWeight: 500, borderColor: 'divider' }}
          />
        ))}
      </div>

      {items.length > 0 && (
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <li
              key={item.key}
              className="grid grid-cols-[72px_1fr_auto] gap-2 sm:grid-cols-[72px_1fr_130px_auto]"
            >
              <TextField
                label="Qtd."
                size="small"
                value={item.quantidade}
                onChange={(event) =>
                  update(item.key, { quantidade: onlyDigits(event.target.value).slice(0, 3) })
                }
                disabled={disabled}
                slotProps={{ htmlInput: { inputMode: 'numeric' } }}
              />
              <TextField
                label="Item"
                size="small"
                value={item.descricao}
                onChange={(event) => update(item.key, { descricao: event.target.value })}
                placeholder="Ex.: Cerveja lata"
                disabled={disabled}
              />
              <TextField
                label="Valor un."
                size="small"
                value={maskCurrency(item.valorUnitario)}
                onChange={(event) =>
                  update(item.key, { valorUnitario: toCents(event.target.value) || '0' })
                }
                placeholder="R$ 0,00"
                disabled={disabled}
                slotProps={{ htmlInput: { inputMode: 'numeric' } }}
                className="col-span-2 sm:col-span-1"
              />
              <Tooltip title="Remover item">
                <IconButton
                  onClick={() => onChange(items.filter((other) => other.key !== item.key))}
                  aria-label={`Remover ${item.descricao || 'item'}`}
                  disabled={disabled}
                  sx={{
                    color: 'text.secondary',
                    alignSelf: 'center',
                    gridColumn: { xs: 3, sm: 'auto' },
                    gridRow: { xs: 1, sm: 'auto' },
                    '&:hover': { color: 'error.main', bgcolor: 'error.light' },
                  }}
                >
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}

      <div className="flex items-center justify-between gap-3">
        <Button
          variant="outlined"
          onClick={() => onChange([...items, newConsumptionItem()])}
          disabled={disabled}
          startIcon={<AddRoundedIcon />}
        >
          Outro item
        </Button>
        {items.length > 0 && (
          <span className="text-sm text-content-muted tabular-nums">
            Consumo: <strong className="text-content">{formatCents(total)}</strong>
          </span>
        )}
      </div>
    </div>
  )
}

export default ConsumptionField
