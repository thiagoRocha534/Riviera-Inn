import { useSetAtom } from 'jotai'
import { useQuery } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Skeleton from '@mui/material/Skeleton'
import Tooltip from '@mui/material/Tooltip'
import { roomList } from '../../services/rooms'
import type { Room } from '../../services/rooms'
import { openNewEntryModalAtom } from '../../store'

/** De quanto em quanto tempo a ocupação é atualizada sozinha (outro recepcionista pode ter mexido). */
const REFRESH_MS = 30_000

function RoomTile({ room, onFree }: { room: Room; onFree: (room: Room) => void }) {
  if (room.ocupado) {
    return (
      <Tooltip
        title={`Ocupado${room.hospedeAtual ? ` por ${room.hospedeAtual}` : ''}${
          room.horaEntradaAtual ? ` desde ${room.horaEntradaAtual}` : ''
        }`}
      >
        <div className="flex min-w-0 flex-col items-center gap-0.5 rounded-xl bg-riviera-blue px-2 py-2 text-white">
          <span className="text-base font-semibold tabular-nums">{room.numero}</span>
          <span className="max-w-full truncate text-[11px] text-white/80">
            {room.horaEntradaAtual ?? 'Ocupado'}
          </span>
        </div>
      </Tooltip>
    )
  }

  return (
    <Tooltip title="Livre · clique para registrar entrada">
      <button
        type="button"
        onClick={() => onFree(room)}
        aria-label={`Quarto ${room.numero} livre. Registrar entrada`}
        className="flex min-w-0 flex-col items-center gap-0.5 rounded-xl border border-line bg-surface px-2 py-2 transition-colors hover:border-riviera-blue hover:bg-light-blue"
      >
        <span className="text-base font-semibold text-riviera-blue tabular-nums">
          {room.numero}
        </span>
        <span className="text-[11px] text-cash">Livre</span>
      </button>
    </Tooltip>
  )
}

/**
 * Ocupação atual dos quartos (GET /quartos). Ocupado = existe hospedagem sem
 * hora de saída. Clicar num quarto livre abre a nova entrada já com ele.
 */
function RoomsBoard() {
  const openNewEntry = useSetAtom(openNewEntryModalAtom)
  const query = useQuery({
    queryKey: ['rooms'],
    queryFn: roomList,
    staleTime: 0,
    refetchInterval: REFRESH_MS,
  })

  const rooms = query.data ?? []
  const occupied = rooms.filter((room) => room.ocupado).length

  return (
    <section
      aria-label="Quartos"
      className="rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(20,23,26,0.04)] sm:p-5"
    >
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-[15px] font-semibold">Quartos</h2>
        {query.data && (
          <span className="text-[13px] text-content-muted tabular-nums" aria-live="polite">
            {rooms.length - occupied} livres · {occupied} ocupados
          </span>
        )}
      </div>

      {query.isError ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void query.refetch()}>
              Tentar novamente
            </Button>
          }
        >
          Não foi possível carregar os quartos.
        </Alert>
      ) : query.isPending ? (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-11">
          {Array.from({ length: 11 }, (_, index) => (
            <Skeleton key={index} variant="rounded" height={52} />
          ))}
        </div>
      ) : rooms.length === 0 ? (
        <p className="text-sm text-content-muted">
          Nenhum quarto cadastrado. Rode o script <code>db/quartos.sql</code> no banco.
        </p>
      ) : (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-11">
          {rooms.map((room) => (
            <RoomTile key={room.id} room={room} onFree={(free) => openNewEntry(free.id)} />
          ))}
        </div>
      )}
    </section>
  )
}

export default RoomsBoard
