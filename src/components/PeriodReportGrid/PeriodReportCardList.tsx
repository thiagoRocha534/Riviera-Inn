import type { ReactNode } from 'react'
import Skeleton from '@mui/material/Skeleton'
import { consumptionTotal, entryTotal } from '../../services/entries'
import type { Entry } from '../../services/entries'
import { formatDate } from '../../utils/formatDate'
import { formatCents } from '../../utils/masks'
import ApartmentBadge from '../EntriesGrid/ApartmentBadge'
import PaymentChip from '../PaymentChip/PaymentChip'
import ShiftChip from '../ShiftChip/ShiftChip'

type PeriodReportCardListProps = {
  rows: Entry[]
  loading: boolean
  onOpen: (row: Entry) => void
  empty: ReactNode
}

/**
 * Versão celular do fechamento: um card por hóspede, com a data, o turno,
 * os horários e o total — no lugar da tabela, que no celular obrigaria a
 * rolar para o lado. Tocar no card abre a entrada.
 */
function PeriodReportCardList({ rows, loading, onOpen, empty }: PeriodReportCardListProps) {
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

  if (rows.length === 0) return <>{empty}</>

  return (
    <ul className="divide-y divide-line">
      {rows.map((row) => {
        const consumo = consumptionTotal(row)
        return (
          <li key={row.id}>
            <button
              type="button"
              onClick={() => onOpen(row)}
              className="flex w-full items-start gap-3 px-4 py-3.5 text-left active:bg-[#f0f5fa]"
            >
              <ApartmentBadge value={row.apartamento} active={row.saida === null} />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate font-semibold">
                    {row.hospede ?? <span className="text-content-subtle">—</span>}
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums">
                    {formatCents(entryTotal(row))}
                  </span>
                </div>
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-content-muted tabular-nums">
                  <span className="font-medium text-content">{formatDate(row.data)}</span>
                  <ShiftChip value={row.turno} />
                  {row.entrada} → {row.saida ?? 'em uso'}
                </span>
                {row.responsavel && (
                  <span className="truncate text-[13px] text-content-subtle">
                    Resp.: {row.responsavel}
                  </span>
                )}
                {consumo > 0 && (
                  <span className="flex flex-wrap gap-x-2 text-[13px] text-content-muted tabular-nums">
                    <span className="whitespace-nowrap">Quarto {formatCents(row.valor)}</span>
                    <span className="whitespace-nowrap">Consumo {formatCents(consumo)}</span>
                  </span>
                )}
                {row.pagamento && (
                  <span className="mt-0.5">
                    <PaymentChip value={row.pagamento} />
                  </span>
                )}
              </div>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export default PeriodReportCardList
