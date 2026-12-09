import { apiRequest } from '../utils/api'

/** Quarto como vem do GET /quartos. */
export type Room = {
  id: number
  numero: number
  ativo: boolean
  /** true enquanto houver hospedagem sem hora de saída neste quarto. */
  ocupado: boolean
  hospedeAtual: string | null
  horaEntradaAtual: string | null
}

/** GET /quartos — todos os quartos ativos, com o status de ocupação. */
export function roomList() {
  return apiRequest<Room[]>('/quartos')
}

/** GET /quartos/disponiveis — só os quartos livres (seletor de nova hospedagem). */
export function availableRoomList() {
  return apiRequest<Room[]>('/quartos/disponiveis')
}
