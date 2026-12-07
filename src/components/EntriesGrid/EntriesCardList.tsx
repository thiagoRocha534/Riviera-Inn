import { useSetAtom } from 'jotai'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Skeleton from '@mui/material/Skeleton'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineRounded'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import { consumptionTotal, entryTotal } from '../../services/entries'
import type { Entry } from '../../services/entries'
import {
  openCheckoutDialogAtom,
  openDeleteEntryDialogAtom,
  openEditEntryModalAtom,
} from '../../store'
import { formatCents } from '../../utils/masks'
import PaymentChip from '../PaymentChip/PaymentChip'
import ShiftChip from '../ShiftChip/ShiftChip'
import ApartmentBadge from './ApartmentBadge'
import EntriesEmptyState from './EntriesEmptyState'
import { consumptionSummary } from './entrySummary'

type EntriesCardListProps = {
  rows: Entry[]
  loading: boolean
}

/**
 * Versão celular da ficha: um card por entrada no lugar das colunas do
 * DataGrid. Tocar no card edita; quem ainda está no quarto ganha um botão
 * largo de "Registrar saída", a ação mais comum na recepção.
 */
function EntriesCardList({ rows, loading }: EntriesCardListProps) {
  const openEdit = useSetAtom(openEditEntryModalAtom)
  const openCheckout = useSetAtom(openCheckoutDialogAtom)
  const openDelete = useSetAtom(openDeleteEntryDialogAtom)

  if (loading) {
    return (
      <ul aria-busy="true" aria-label="Carregando entradas" className="divide-y divide-line">
        {Array.from({ length: 4 }, (_, index) => (
          <li key={index} className="flex items-center gap-3 px-4 py-4">
            <Skeleton variant="rounded" width={40} height={32} />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton width="55%" height={22} />
              <Skeleton width="40%" />
            </div>
          </li>
        ))}
      </ul>
    )
  }

  if (rows.length === 0) return <EntriesEmptyState />

  return (
    <ul className="divide-y divide-line">
      {rows.map((row) => {
        const consumo = consumptionSummary(row)
        const open = row.saida === null

        return (
          <li key={row.id} className={open ? 'bg-[#fbfdff] shadow-[inset_3px_0_0_#0d4f7c]' : ''}>
            <div className="relative">
              <button
                type="button"
                onClick={() => openEdit(row.id)}
                className="flex w-full items-start gap-3 py-3.5 pr-14 pl-4 text-left active:bg-[#f0f5fa]"
              >
                <ApartmentBadge value={row.apartamento} active={open} />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate font-semibold">
                      {row.hospede ?? <span className="text-content-subtle">—</span>}
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums">
                      {formatCents(entryTotal(row))}
                    </span>
                  </div>
                  <span className="flex items-center gap-2 text-sm text-content-muted tabular-nums">
                    <ShiftChip value={row.turno} />
                    {row.saida ? `${row.entrada} → ${row.saida}` : `Entrou às ${row.entrada}`}
                  </span>
                  {row.responsavel && (
                    <span className="truncate text-[13px] text-content-subtle">
                      Resp.: {row.responsavel}
                    </span>
                  )}
                  {consumo && (
                    <>
                      {/* Cada parte fica inteira; se não couber, a segunda desce de linha. */}
                      <span className="flex flex-wrap gap-x-2 text-[13px] text-content-muted tabular-nums">
                        <span className="whitespace-nowrap">Quarto {formatCents(row.valor)}</span>
                        <span className="whitespace-nowrap">
                          Consumo {formatCents(consumptionTotal(row))}
                        </span>
                      </span>
                      <span className="truncate text-[13px] text-content-subtle">{consumo}</span>
                    </>
                  )}
                  {open ? (
                    <span className="mt-0.5 inline-flex h-6 w-fit items-center gap-1.5 rounded-full bg-light-blue px-2.5 text-xs font-semibold text-riviera-blue">
                      <span
                        aria-hidden="true"
                        className="size-1.5 animate-pulse rounded-full bg-riviera-blue"
                      />
                      Em uso
                    </span>
                  ) : (
                    row.pagamento && (
                      <span className="mt-0.5">
                        <PaymentChip value={row.pagamento} />
                      </span>
                    )
                  )}
                </div>
              </button>

              <IconButton
                onClick={() => openDelete(row)}
                aria-label={`Excluir entrada do apartamento ${row.apartamento}`}
                sx={{
                  position: 'absolute',
                  top: 6,
                  right: 6,
                  width: 44,
                  height: 44,
                  color: 'text.secondary',
                  '&:hover, &:active': { color: 'error.main', bgcolor: 'error.light' },
                }}
              >
                <DeleteOutlineIcon fontSize="small" />
              </IconButton>
            </div>

            {open && (
              <div className="px-4 pb-3.5">
                <Button
                  variant="contained"
                  fullWidth
                  onClick={() => openCheckout(row)}
                  startIcon={<LogoutRoundedIcon />}
                  sx={{ minHeight: 44 }}
                >
                  Registrar saída
                </Button>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export default EntriesCardList
