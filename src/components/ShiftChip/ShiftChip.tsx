import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined'
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined'
import WbTwilightOutlinedIcon from '@mui/icons-material/WbTwilightOutlined'
import { SHIFTS } from '../../constants/shift'
import type { Shift } from '../../services/entries'

type ShiftChipProps = {
  value: Shift
}

const ICONS = {
  MANHA: LightModeOutlinedIcon,
  TARDE: WbTwilightOutlinedIcon,
  NOITE: DarkModeOutlinedIcon,
} as const

/** Turno da entrada: manhã, tarde ou noite, cada um com ícone e cor próprios. */
function ShiftChip({ value }: ShiftChipProps) {
  const { label, className } = SHIFTS[value]
  const Icon = ICONS[value]
  return (
    <span
      className={`inline-flex h-6 items-center gap-1 rounded-full px-2 text-xs font-semibold ${className}`}
    >
      <Icon sx={{ fontSize: 14 }} aria-hidden="true" />
      {label}
    </span>
  )
}

export default ShiftChip
