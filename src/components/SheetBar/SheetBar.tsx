import { useAtom } from 'jotai'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import { sheetDateAtom, sheetShiftFilterAtom } from '../../store'
import ShiftFilter from '../ShiftFilter/ShiftFilter'

/** "2026-11-16" + 1 dia -> "2026-11-17", sem passar por UTC. */
function shiftDate(value: string, days: number) {
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day + days)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

/**
 * Filtros da ficha: o dia e o turno. Trocar a data abre a ficha daquele dia;
 * o turno mostra dia e noite juntos ou só um deles (grid e resumo seguem).
 */
function SheetBar() {
  const [date, setDate] = useAtom(sheetDateAtom)
  const [shift, setShift] = useAtom(sheetShiftFilterAtom)

  return (
    <section
      aria-label="Dia da ficha"
      className="rounded-2xl border border-line bg-surface p-3 shadow-[0_1px_2px_rgba(20,23,26,0.04)] sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        {/* Celular: setas largas nas pontas, fáceis de acertar com o dedo. */}
        <div className="flex items-center gap-1 sm:w-80">
          <Tooltip title="Dia anterior">
            <IconButton
              aria-label="Dia anterior"
              onClick={() => setDate(shiftDate(date, -1))}
              sx={{ width: 44, height: 44, flexShrink: 0 }}
            >
              <ChevronLeftRoundedIcon />
            </IconButton>
          </Tooltip>
          <TextField
            label="Data"
            type="date"
            size="small"
            value={date}
            onChange={(event) => event.target.value && setDate(event.target.value)}
            slotProps={{
              inputLabel: { shrink: true },
              input: { sx: { height: 44 } },
            }}
            sx={{ flex: 1, minWidth: 0 }}
          />
          <Tooltip title="Próximo dia">
            <IconButton
              aria-label="Próximo dia"
              onClick={() => setDate(shiftDate(date, 1))}
              sx={{ width: 44, height: 44, flexShrink: 0 }}
            >
              <ChevronRightRoundedIcon />
            </IconButton>
          </Tooltip>
        </div>

        <ShiftFilter value={shift} onChange={setShift} className="sm:w-48" />
      </div>
    </section>
  )
}

export default SheetBar
