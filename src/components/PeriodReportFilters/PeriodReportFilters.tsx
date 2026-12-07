import { useAtom } from 'jotai'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import { periodReportFromAtom, periodReportShiftAtom, periodReportToAtom } from '../../store'
import ShiftFilter from '../ShiftFilter/ShiftFilter'

/**
 * Filtros do fechamento: data inicial e final (inclusive) e o turno. Sem
 * datas, mostra todos os dias; com turno, soma só as entradas dele.
 */
function PeriodReportFilters() {
  const [from, setFrom] = useAtom(periodReportFromAtom)
  const [to, setTo] = useAtom(periodReportToAtom)
  const [shift, setShift] = useAtom(periodReportShiftAtom)

  const hasFilter = from !== '' || to !== '' || shift !== 'todos'

  function clear() {
    setFrom('')
    setTo('')
    setShift('todos')
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center">
      <TextField
        label="De"
        type="date"
        value={from}
        onChange={(event) => setFrom(event.target.value)}
        slotProps={{ inputLabel: { shrink: true }, input: { sx: { height: 44 } } }}
        size="small"
        className="sm:w-48"
      />
      <TextField
        label="Até"
        type="date"
        value={to}
        onChange={(event) => setTo(event.target.value)}
        slotProps={{ inputLabel: { shrink: true }, input: { sx: { height: 44 } } }}
        size="small"
        className="sm:w-48"
      />
      <ShiftFilter value={shift} onChange={setShift} className="col-span-2 sm:w-48" />
      {hasFilter && (
        <Button
          variant="text"
          onClick={clear}
          sx={{ gridColumn: { xs: 'span 2', sm: 'auto' }, justifySelf: 'start' }}
        >
          Limpar filtros
        </Button>
      )}
    </div>
  )
}

export default PeriodReportFilters
