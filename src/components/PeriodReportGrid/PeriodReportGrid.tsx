import { useAtomValue, useSetAtom } from 'jotai'
import { useQuery } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import useMediaQuery from '@mui/material/useMediaQuery'
import type { Theme } from '@mui/material/styles'
import EventBusyOutlinedIcon from '@mui/icons-material/EventBusyOutlined'
import { DataGrid } from '@mui/x-data-grid'
import { ptBR } from '@mui/x-data-grid/locales'
import { computeTotals, periodReport } from '../../services/entries'
import {
  openEditEntryModalAtom,
  periodReportFromAtom,
  periodReportShiftAtom,
  periodReportToAtom,
} from '../../store'
import { ApiError } from '../../utils/api'
import { formatCents } from '../../utils/masks'
import { columns } from './columns'
import PeriodReportCardList from './PeriodReportCardList'

const ROW_BORDER = '#eef1f5'
const ROW_HEIGHT = 56
const HEADER_HEIGHT = 44
const PAGE_SIZE = 10

/** Mensagem de lista vazia: muda conforme há ou não filtro aplicado. */
function EmptyState({ hasFilter }: { hasFilter: boolean }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2.5 px-5 py-14 text-center">
      <div className="mb-1 flex size-13 items-center justify-center rounded-[14px] bg-light-blue text-riviera-blue">
        <EventBusyOutlinedIcon aria-hidden="true" />
      </div>
      <span className="text-[15px] font-semibold">Nenhuma entrada encontrada</span>
      <span className="text-sm text-content-muted">
        {hasFilter
          ? 'Não há entradas registradas nesse período.'
          : 'Ainda não há entradas registradas.'}
      </span>
    </div>
  )
}

type TotalProps = { label: string; value: number; dotClassName?: string; strong?: boolean }

function Total({ label, value, dotClassName, strong }: TotalProps) {
  return (
    <div
      className={`flex min-w-0 gap-0.5 rounded-lg px-3 py-2 lg:flex-row lg:items-baseline lg:gap-2 lg:py-1.5 ${
        strong
          ? 'col-span-2 flex-row items-baseline justify-between bg-light-blue'
          : 'flex-col bg-canvas'
      }`}
    >
      <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-content-muted uppercase lg:text-xs">
        {dotClassName && (
          <span aria-hidden="true" className={`size-2 rounded-full ${dotClassName}`} />
        )}
        {label}
      </span>
      <span
        className={`font-semibold tabular-nums ${strong ? 'text-base text-riviera-blue' : 'text-sm text-deep-navy'}`}
      >
        {formatCents(value)}
      </span>
    </div>
  )
}

/**
 * Todos os hóspedes (entradas) do período e turno escolhidos em
 * PeriodReportFilters, com os totais por forma de pagamento no topo.
 * Clicar numa linha abre a entrada para edição.
 */
function PeriodReportGrid() {
  const from = useAtomValue(periodReportFromAtom)
  const to = useAtomValue(periodReportToAtom)
  const shift = useAtomValue(periodReportShiftAtom)
  const openEdit = useSetAtom(openEditEntryModalAtom)
  const isMobile = useMediaQuery((theme: Theme) => theme.breakpoints.down('md'), { noSsr: true })

  const query = useQuery({
    queryKey: ['period-report', from, to, shift],
    queryFn: () => periodReport({ from: from || undefined, to: to || undefined, turno: shift }),
  })

  const errorMessage =
    query.error instanceof ApiError
      ? query.error.message
      : query.error
        ? 'Não foi possível carregar o fechamento. Tente novamente.'
        : null

  const rows = query.data ?? []
  const totals = computeTotals(rows)
  const hasFilter = from !== '' || to !== '' || shift !== 'todos'

  return (
    <div className="flex flex-col gap-4">
      {errorMessage && (
        <Alert severity="error" role="alert">
          {errorMessage}
        </Alert>
      )}

      <section
        aria-label="Entradas do período"
        className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_1px_2px_rgba(20,23,26,0.04)]"
      >
        <div className="flex flex-col gap-3 p-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
          <span className="text-[13px] text-content-muted tabular-nums" aria-live="polite">
            {query.data ? `${rows.length} ${rows.length === 1 ? 'entrada' : 'entradas'}` : null}
          </span>
          {query.data && rows.length > 0 && (
            // Celular: grade 2×2 com o total numa linha inteira embaixo.
            <div className="grid grid-cols-2 gap-2 lg:flex lg:flex-wrap">
              <Total label="Dinheiro" value={totals.porPagamento.DINHEIRO} dotClassName="bg-cash" />
              <Total label="Pix" value={totals.porPagamento.PIX} dotClassName="bg-pix" />
              <Total label="Débito" value={totals.porPagamento.DEBITO} dotClassName="bg-debit" />
              <Total label="Crédito" value={totals.porPagamento.CREDITO} dotClassName="bg-credit" />
              <Total label="Total" value={totals.total} strong />
            </div>
          )}
        </div>

        {isMobile ? (
          <div className="border-t border-line">
            <PeriodReportCardList
              rows={rows}
              loading={query.isPending}
              onOpen={(row) => openEdit(row.id)}
              empty={<EmptyState hasFilter={hasFilter} />}
            />
          </div>
        ) : (
          <DataGrid
            rows={rows}
            columns={columns}
            loading={query.isPending}
            initialState={{ pagination: { paginationModel: { pageSize: PAGE_SIZE, page: 0 } } }}
            pageSizeOptions={[PAGE_SIZE]}
            rowHeight={ROW_HEIGHT}
            columnHeaderHeight={HEADER_HEIGHT}
            slots={{
              noRowsOverlay: () => <EmptyState hasFilter={hasFilter} />,
              noResultsOverlay: () => <EmptyState hasFilter={hasFilter} />,
            }}
            slotProps={{
              loadingOverlay: { variant: 'skeleton', noRowsVariant: 'skeleton' },
            }}
            onRowClick={({ row }) => openEdit(row.id)}
            disableRowSelectionOnClick
            disableColumnMenu
            disableColumnResize
            localeText={ptBR.components.MuiDataGrid.defaultProps.localeText}
            sx={{
              minHeight: 360,
              border: 0,
              borderRadius: 0,
              bgcolor: 'background.paper',
              fontSize: 14,
              borderTop: '1px solid',
              borderTopColor: ROW_BORDER,
              '& .MuiDataGrid-columnHeader, & .MuiDataGrid-filler, & .MuiDataGrid-scrollbarFiller':
                {
                  bgcolor: '#fafbfc',
                },
              '& .MuiDataGrid-columnHeaderTitle': {
                fontSize: 12,
                fontWeight: 500,
                color: 'text.secondary',
                letterSpacing: '0.02em',
              },
              '& .MuiDataGrid-columnSeparator': { display: 'none' },
              '& .MuiDataGrid-columnHeaders, & .MuiDataGrid-columnHeader': {
                borderColor: ROW_BORDER,
              },
              '& .MuiDataGrid-cell': {
                borderColor: ROW_BORDER,
                display: 'flex',
                alignItems: 'center',
              },
              '& .MuiDataGrid-cell--textRight': { justifyContent: 'flex-end' },
              '& .cell-muted': { color: 'text.secondary', fontVariantNumeric: 'tabular-nums' },
              '& .cell-strong': { fontWeight: 600, fontVariantNumeric: 'tabular-nums' },
              '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within, & .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within':
                { outline: 'none' },
              '& .MuiDataGrid-row': { cursor: 'pointer', transition: 'background-color .15s' },
              '& .MuiDataGrid-row:hover': { bgcolor: '#f6f9fc' },
              '& .MuiDataGrid-footerContainer': { borderColor: ROW_BORDER, minHeight: 52 },
              '& .MuiTablePagination-selectLabel, & .MuiTablePagination-input': { display: 'none' },
            }}
          />
        )}
      </section>
    </div>
  )
}

export default PeriodReportGrid
