import { STAY_PRICING } from '../constants/hotel'

/** "08:00" -> 480. */
function toMinutes(time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

/** Data (AAAA-MM-DD) + hora (HH:mm) no fuso local. */
function toDate(data: string, time: string) {
  const [year, month, day] = data.split('-').map(Number)
  const minutes = toMinutes(time)
  return new Date(year, month - 1, day, Math.floor(minutes / 60), minutes % 60)
}

/**
 * Minutos de permanência.
 * - Com `saida`: da entrada até a saída; saída antes da entrada = virou a meia-noite.
 * - Sem `saida`: da entrada (data + hora) até `now`, para o quarto ainda aberto.
 */
export function stayMinutes(data: string, entrada: string, saida: string | null, now = new Date()) {
  if (!data || !entrada) return 0
  if (saida) {
    let diff = toMinutes(saida) - toMinutes(entrada)
    if (diff < 0) diff += 24 * 60
    return diff
  }
  const diff = Math.floor((now.getTime() - toDate(data, entrada).getTime()) / 60000)
  return Math.max(0, diff)
}

/**
 * Valor do quarto pelo tempo, em centavos (regra em STAY_PRICING):
 * - até 30 min (+ tolerância) = 1º período (R$ 60,00);
 * - passou disso = 1 hora (R$ 120,00);
 * - cada hora seguinte soma R$ 60,00, também com a tolerância.
 *
 * Ex.: 35 min = R$ 60 · 36 min = R$ 120 · 1h05 = R$ 120 · 1h06 = R$ 180 · 2h05 = R$ 180.
 */
export function stayPrice(minutes: number) {
  const { firstPeriodMinutes, firstPeriodPrice, toleranceMinutes, firstHourPrice, extraHourPrice } =
    STAY_PRICING
  if (minutes <= firstPeriodMinutes + toleranceMinutes) return firstPeriodPrice
  const hours = Math.max(1, Math.ceil((minutes - toleranceMinutes) / 60))
  return firstHourPrice + (hours - 1) * extraHourPrice
}

/** Valor do quarto pelo tempo de uma permanência, em centavos. */
export function stayPriceFor(
  data: string,
  entrada: string,
  saida: string | null,
  now = new Date(),
) {
  return stayPrice(stayMinutes(data, entrada, saida, now))
}
