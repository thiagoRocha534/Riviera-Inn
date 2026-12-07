import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import type { ShiftFilterValue } from '../../services/entries'

type ShiftFilterProps = {
  value: ShiftFilterValue
  onChange: (value: ShiftFilterValue) => void
  className?: string
}

/** Filtro de turno usado no controle diário e no fechamento: todos, só dia ou só noite. */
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
      <MenuItem value="todos">Dia e noite</MenuItem>
      <MenuItem value="dia">Dia</MenuItem>
      <MenuItem value="noite">Noite</MenuItem>
    </TextField>
  )
}

export default ShiftFilter
