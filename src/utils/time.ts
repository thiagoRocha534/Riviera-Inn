/** Hora atual em HH:MM no fuso local. */
export function nowTime() {
  const now = new Date()
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
}

/** "08:00" -> 480. */
function toMinutes(time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

/**
 * Tempo de permanência entre entrada e saída: "08:00" e "09:07" -> "1h07".
 * Saída antes da entrada = virou a meia-noite.
 */
export function stayDuration(entrada: string, saida: string) {
  let diff = toMinutes(saida) - toMinutes(entrada)
  if (diff < 0) diff += 24 * 60
  const hours = Math.floor(diff / 60)
  const minutes = diff % 60
  if (hours === 0) return `${minutes} min`
  return `${hours}h${String(minutes).padStart(2, '0')}`
}

/** Turno sugerido pela hora: manhã 06:00–11:59, tarde 12:00–17:59, noite no resto. */
export function shiftForTime(time: string): 'MANHA' | 'TARDE' | 'NOITE' {
  const minutes = toMinutes(time)
  if (minutes >= 6 * 60 && minutes < 12 * 60) return 'MANHA'
  if (minutes >= 12 * 60 && minutes < 18 * 60) return 'TARDE'
  return 'NOITE'
}
