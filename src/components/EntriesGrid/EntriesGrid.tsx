import { useAtomValue, useSetAtom } from 'jotai'
import { useQuery } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import useMediaQuery from '@mui/material/useMediaQuery'
import type { Theme } from '@mui/material/styles'
import { DataGrid } from '@mui/x-data-grid'
import { ptBR } from '@mui/x-data-grid/locales'
import { dailyControl, withLiveValue } from '../../services/entries'
import {
  entriesSearchAtom,
  openEditEntryModalAtom,
  sheetKeyAtom,
  sheetShiftFilterAtom,
} from '../../store'
import { ApiError } from '../../utils/api'
import { formatDate } from '../../utils/formatDate'
import { useNow } from '../../utils/useNow'
import EntriesFilters from '../EntriesFilters/EntriesFilters'
import { columns } from './columns'
import { FOOTER_HEIGHT, HEADER_HEIGHT, PAGE_SIZE, ROW_HEIGHT } from './constants'
import EntriesCardList from './EntriesCardList'
import EntriesEmptyState from './EntriesEmptyState'
import { matchesEntrySearch } from './entrySummary'

/** Borda entre linhas: mais clara que a do card, para separar sem pesar. */
const ROW_BORDER = '#eef1f5'

/** Altura de até uma página cheia; acima disso o grid ganha rolagem própria. */
const MAX_GRID_HEIGHT = HEADER_HEIGHT + ROW_HEIGHT * PAGE_SIZE + FOOTER_HEIGHT
/** Altura mínima, para o estado vazio caber sem rolagem. */
const MIN_GRID_HEIGHT = HEADER_HEIGHT + ROW_HEIGHT * 5 + FOOTER_HEIGHT

/**
 * As hospedagens do dia (GET /controle-diario) dentro de um card, com a busca no
 * topo. A ficha inteira vem de uma vez: busca e paginação acontecem no navegador.
 *
 * Desktop (md+): DataGrid. Mobile: lista de cards (EntriesCardList).
 */
function EntriesGrid() {
  const key = useAtomValue(sheetKeyAtom)
  const search = useAtomValue(entriesSearchAtom)
  const openEdit = useSetAtom(openEditEntryModalAtom)
  const isMobile = useMediaQuery((theme: Theme) => theme.breakpoints.down('md'), { noSsr: true })

  const shift = useAtomValue(sheetShiftFilterAtom)
  // Mesma query do ShiftSummary: o React Query faz uma requisição só para os dois.
  const query = useQuery({
    queryKey: ['controle-diario', key.data, shift],
    queryFn: () => dailyControl({ data: key.data, turno: shift }),
  })

  const errorMessage =
    query.error instanceof ApiError
      ? query.error.message
      : query.error
        ? 'Não foi possível carregar a ficha. Tente novamente.'
        : null

  // Quarto aberto: valor e total correm com o tempo (atualiza a cada 30 s).
  const now = useNow()
  const all = (query.data?.registros ?? []).map((entry) => withLiveValue(entry, now))
  const rows = search ? all.filter((entry) => matchesEntrySearch(entry, search)) : all

  const gridHeight = Math.min(
    MAX_GRID_HEIGHT,
    Math.max(MIN_GRID_HEIGHT, HEADER_HEIGHT + ROW_HEIGHT * rows.length + FOOTER_HEIGHT + 2),
  )

  return (
    <div className="flex flex-col gap-4">
      {errorMessage && (
        <Alert severity="error" role="alert">
          {errorMessage}
        </Alert>
      )}

      <section
        aria-label="Entradas da ficha"
        className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_1px_2px_rgba(20,23,26,0.04)]"
      >
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <h2 className="text-[15px] font-semibold">Ficha de {formatDate(key.data)}</h2>
          <EntriesFilters />
        </div>

        {isMobile ? (
          <div className="border-t border-line">
            <EntriesCardList rows={rows} loading={query.isPending} />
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
            slots={{ noRowsOverlay: EntriesEmptyState, noResultsOverlay: EntriesEmptyState }}
            slotProps={{
              loadingOverlay: { variant: 'skeleton', noRowsVariant: 'skeleton' },
            }}
            onRowClick={({ row }) => openEdit(row.id)}
            getRowClassName={({ row }) => (row.saida === null ? 'row-open' : '')}
            disableRowSelectionOnClick
            disableColumnMenu
            disableColumnResize
            localeText={ptBR.components.MuiDataGrid.defaultProps.localeText}
            sx={{
              height: gridHeight,
              border: 0,
              borderTop: `1px solid ${ROW_BORDER}`,
              borderRadius: 0,
              bgcolor: 'background.paper',
              fontSize: 14,
              '& .MuiDataGrid-columnHeader, & .MuiDataGrid-filler, & .MuiDataGrid-scrollbarFiller':
                { bgcolor: '#fafbfc' },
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
              // Hóspede ainda no quarto: faixa azul à esquerda, como um marca-texto na ficha.
              '& .row-open': { boxShadow: 'inset 3px 0 0 #0d4f7c', bgcolor: '#fbfdff' },
              '& .MuiDataGrid-footerContainer': { borderColor: ROW_BORDER, minHeight: 52 },
              '& .MuiTablePagination-selectLabel, & .MuiTablePagination-input': { display: 'none' },
              '@media (hover: hover)': {
                '& .row-actions': { opacity: 0, transition: 'opacity .15s' },
                '& .MuiDataGrid-row:hover .row-actions, & .MuiDataGrid-row:focus-within .row-actions, & .row-open .row-actions':
                  { opacity: 1 },
              },
            }}
          />
        )}
      </section>
    </div>
  )
}

export default EntriesGrid
