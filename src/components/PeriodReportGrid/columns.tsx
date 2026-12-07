import type { GridColDef } from '@mui/x-data-grid'
import { consumptionTotal, entryTotal } from '../../services/entries'
import type { Entry } from '../../services/entries'
import { formatDate } from '../../utils/formatDate'
import { formatCents } from '../../utils/masks'
import ApartmentBadge from '../EntriesGrid/ApartmentBadge'
import PaymentChip from '../PaymentChip/PaymentChip'
import ShiftChip from '../ShiftChip/ShiftChip'

/** Texto apagado para célula vazia. */
const empty = <span className="text-content-subtle">—</span>

/** Coluna de valor: alinhada à direita, em reais. */
function money(
  field: string,
  headerName: string,
  getValue: (row: Entry) => number,
  width: number,
  cellClassName = 'cell-muted',
): GridColDef<Entry> {
  return {
    field,
    headerName,
    width,
    align: 'right',
    headerAlign: 'right',
    cellClassName,
    valueGetter: (_value, row) => getValue(row),
    renderCell: ({ value }) => (value > 0 ? formatCents(value) : empty),
  }
}

/** Uma linha por hóspede (entrada) do período, com a data na frente. */
export const columns: GridColDef<Entry>[] = [
  {
    field: 'data',
    headerName: 'Data',
    width: 100,
    cellClassName: 'cell-strong',
    valueFormatter: (value: string) => formatDate(value),
  },
  {
    field: 'turno',
    headerName: 'Turno',
    width: 82,
    renderCell: ({ row }) => <ShiftChip value={row.turno} />,
  },
  {
    field: 'apartamento',
    headerName: 'Apto',
    width: 62,
    renderCell: ({ row }) => <ApartmentBadge value={row.apartamento} active={row.saida === null} />,
  },
  {
    field: 'entrada',
    headerName: 'Entrada',
    width: 72,
    cellClassName: 'cell-muted',
  },
  {
    field: 'saida',
    headerName: 'Saída',
    width: 72,
    cellClassName: 'cell-muted',
    renderCell: ({ value }) => value ?? empty,
  },
  {
    field: 'hospede',
    headerName: 'Hóspede',
    flex: 1,
    minWidth: 110,
    renderCell: ({ value }) =>
      value ? (
        <span className="truncate font-medium" title={value}>
          {value}
        </span>
      ) : (
        empty
      ),
  },
  {
    field: 'responsavel',
    headerName: 'Responsável',
    flex: 1.2,
    minWidth: 120,
    renderCell: ({ value }) =>
      value ? (
        <span className="truncate text-[13px] text-content-muted" title={value}>
          {value}
        </span>
      ) : (
        empty
      ),
  },
  money('valor', 'Valor quarto', (row) => row.valor, 102),
  money('consumoTotal', 'Consumo', consumptionTotal, 82),
  money('total', 'Total', entryTotal, 88, 'cell-strong'),
  {
    field: 'pagamento',
    headerName: 'Pagamento',
    width: 104,
    renderCell: ({ value }) => <PaymentChip value={value} />,
  },
]
