import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined'
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined'
import type { Shift } from '../../services/entries'

type ShiftChipProps = {
  value: Shift
}

/** Turno da entrada: sol âmbar para dia, lua azul para noite. */
function ShiftChip({ value }: ShiftChipProps) {
  const isDay = value === 'dia'
  return (
    <span
      className={`inline-flex h-6 items-center gap-1 rounded-full px-2 text-xs font-semibold ${
        isDay ? 'bg-pending-light text-pending' : 'bg-light-blue text-riviera-blue'
      }`}
    >
      {isDay ? (
        <LightModeOutlinedIcon sx={{ fontSize: 14 }} aria-hidden="true" />
      ) : (
        <DarkModeOutlinedIcon sx={{ fontSize: 14 }} aria-hidden="true" />
      )}
      {isDay ? 'Dia' : 'Noite'}
    </span>
  )
}

export default ShiftChip
