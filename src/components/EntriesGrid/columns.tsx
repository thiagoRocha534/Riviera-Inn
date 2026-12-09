import type { GridColDef } from '@mui/x-data-grid'
import type { Entry } from '../../services/entries'
import { formatCents } from '../../utils/masks'
import PaymentChip from '../PaymentChip/PaymentChip'
import ShiftChip from '../ShiftChip/ShiftChip'
import ApartmentBadge from './ApartmentBadge'
import RowActions from './RowActions'
import { consumptionSummary } from './entrySummary'

/**
 * Colunas na ordem da ficha: Quarto, Turno, Entrada, Hóspede, Saída, Valor quarto,
 * Consumo, Total e Pagamento.
 */
export const columns: GridColDef<Entry>[] = [
  {
    field: 'apartamento',
    headerName: 'Quarto',
    width: 70,
    renderCell: ({ row }) => <ApartmentBadge value={row.apartamento} active={row.saida === null} />,
  },
  {
    field: 'turno',
    headerName: 'Turno',
    width: 82,
    renderCell: ({ row }) => <ShiftChip value={row.turno} />,
  },
  {
    field: 'entrada',
    headerName: 'Entrada',
    width: 72,
    cellClassName: 'cell-strong',
  },
  {
    field: 'hospede',
    headerName: 'Hóspede',
    flex: 1,
    minWidth: 100,
    renderCell: ({ value }) =>
      value ? (
        <span className="truncate font-medium" title={value}>
          {value}
        </span>
      ) : (
        <span className="truncate text-content-subtle">—</span>
      ),
  },
  {
    field: 'responsavel',
    headerName: 'Responsável',
    // Um pouco mais largo: os nomes da dupla ("João e Mariana") são compridos.
    flex: 1.3,
    minWidth: 120,
    renderCell: ({ value }) =>
      value ? (
        <span className="truncate text-[13px] text-content-muted" title={value}>
          {value}
        </span>
      ) : (
        <span className="text-content-subtle">—</span>
      ),
  },
  {
    field: 'saida',
    headerName: 'Saída',
    width: 92,
    renderCell: ({ row }) =>
      row.saida ? (
        <span className="font-semibold tabular-nums">{row.saida}</span>
      ) : (
        <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-light-blue px-2.5 text-xs font-semibold text-riviera-blue">
          <span
            aria-hidden="true"
            className="size-1.5 animate-pulse rounded-full bg-riviera-blue"
          />
          Em uso
        </span>
      ),
  },
  {
    field: 'valor',
    headerName: 'Valor quarto',
    width: 102,
    align: 'right',
    headerAlign: 'right',
    cellClassName: 'cell-muted',
    valueFormatter: (value: number) => formatCents(value),
  },
  {
    field: 'consumoTotal',
    headerName: 'Consumo',
    width: 82,
    align: 'right',
    headerAlign: 'right',
    cellClassName: 'cell-muted',
    valueGetter: (_value, row) => row.consumo,
    renderCell: ({ value, row }) =>
      value > 0 ? (
        <span title={consumptionSummary(row)}>{formatCents(value)}</span>
      ) : (
        <span className="text-content-subtle">—</span>
      ),
  },
  {
    field: 'total',
    headerName: 'Total',
    width: 88,
    align: 'right',
    headerAlign: 'right',
    cellClassName: 'cell-strong',
    valueGetter: (_value, row) => row.total,
    valueFormatter: (value: number) => formatCents(value),
  },
  {
    field: 'pagamento',
    headerName: 'Pagamento',
    width: 104,
    renderCell: ({ value }) => <PaymentChip value={value} />,
  },
  {
    field: 'actions',
    headerName: 'Ações',
    renderHeader: () => <span className="sr-only">Ações</span>,
    width: 104,
    sortable: false,
    align: 'right',
    renderCell: ({ row }) => (
      <div className="row-actions flex h-full items-center justify-end gap-0.5">
        <RowActions entry={row} />
      </div>
    ),
  },
]
