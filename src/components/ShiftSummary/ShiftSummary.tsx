import { useAtomValue } from 'jotai'
import { useQuery } from '@tanstack/react-query'
import Skeleton from '@mui/material/Skeleton'
import { dailyControl } from '../../services/entries'
import { sheetKeyAtom, sheetShiftFilterAtom } from '../../store'
import { formatCents } from '../../utils/masks'

type TileProps = {
  label: string
  value: string
  /** Bolinha colorida da forma de pagamento. */
  dotClassName?: string
  loading: boolean
  highlight?: boolean
}

function Tile({ label, value, dotClassName, loading, highlight }: TileProps) {
  return (
    <div
      className={`flex min-w-0 flex-col gap-1 rounded-2xl border px-3.5 py-3 sm:gap-1.5 sm:p-4 ${
        highlight
          ? 'border-riviera-blue bg-riviera-blue text-white'
          : 'border-line bg-surface shadow-[0_1px_2px_rgba(20,23,26,0.04)]'
      }`}
    >
      <span
        className={`flex items-center gap-2 text-[12.5px] font-medium ${
          highlight ? 'text-white/75' : 'text-content-muted'
        }`}
      >
        {dotClassName && (
          <span aria-hidden="true" className={`size-2 rounded-full ${dotClassName}`} />
        )}
        {label}
      </span>
      {loading ? (
        <Skeleton
          width="70%"
          height={32}
          sx={highlight ? { bgcolor: 'rgba(255,255,255,.2)' } : {}}
        />
      ) : (
        <span
          className={`truncate font-semibold tracking-tight tabular-nums ${
            highlight ? 'text-2xl sm:text-[22px]' : 'text-lg sm:text-[22px]'
          }`}
        >
          {value}
        </span>
      )}
    </div>
  )
}

/**
 * Rodapé da ficha em destaque: total recebido e quanto entrou em dinheiro,
 * pix, débito e crédito, como o GET /controle-diario devolve.
 */
function ShiftSummary() {
  const key = useAtomValue(sheetKeyAtom)
  const shift = useAtomValue(sheetShiftFilterAtom)
  const query = useQuery({
    queryKey: ['controle-diario', key.data, shift],
    queryFn: () => dailyControl({ data: key.data, turno: shift }),
  })

  // Totais calculados pela API (totalRecebido e totaisPorFormaPagamento): o front só exibe.
  const total = query.data?.totalRecebido ?? 0
  const totals = query.data?.totaisPorFormaPagamento ?? {
    DINHEIRO: 0,
    PIX: 0,
    DEBITO: 0,
    CREDITO: 0,
  }
  const loading = query.isPending

  return (
    <section
      aria-label="Resumo do dia"
      className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-5"
    >
      <div className="col-span-2 xl:col-span-1">
        <Tile label="Total recebido" value={formatCents(total)} loading={loading} highlight />
      </div>
      <Tile
        label="Dinheiro"
        value={formatCents(totals.DINHEIRO)}
        dotClassName="bg-cash"
        loading={loading}
      />
      <Tile label="Pix" value={formatCents(totals.PIX)} dotClassName="bg-pix" loading={loading} />
      <Tile
        label="Débito"
        value={formatCents(totals.DEBITO)}
        dotClassName="bg-debit"
        loading={loading}
      />
      <Tile
        label="Crédito"
        value={formatCents(totals.CREDITO)}
        dotClassName="bg-credit"
        loading={loading}
      />
    </section>
  )
}

export default ShiftSummary
