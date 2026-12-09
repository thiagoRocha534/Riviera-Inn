import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { SHIFT_OPTIONS } from '../../constants/shift'
import type { ShiftFilterValue } from '../../services/entries'

type ShiftFilterProps = {
  value: ShiftFilterValue
  onChange: (value: ShiftFilterValue) => void
  className?: string
}

/** Filtro de turno usado no controle diário e no fechamento: todos ou um só turno. */
function ShiftFilter({ value, onChange, className }: ShiftFilterProps) {
  return (
    <TextField
      select
      label="Turno"
      size="small"
      value={value}
      onChange={(event) => onChange(event.target.value as ShiftFilterValue)}
      slotProps={{ input: { sx: { height: 44 } } }}
      className={className}
    >
      <MenuItem value="todos">Todos os turnos</MenuItem>
      {SHIFT_OPTIONS.map(([key, option]) => (
        <MenuItem key={key} value={key}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  )
}

export default ShiftFilter
