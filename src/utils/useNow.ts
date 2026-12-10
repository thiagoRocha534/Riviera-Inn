import { useEffect, useState } from 'react'

/** Hora atual que se atualiza sozinha (padrão: a cada 30 s), para valores que correm com o tempo. */
export function useNow(intervalMs = 30_000) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs)
    return () => window.clearInterval(id)
  }, [intervalMs])

  return now
}
