/** Dados fixos do hotel, como aparecem no cabeçalho da ficha de papel. */
export const HOTEL = {
  tradeName: 'Riviera Inn',
  sheetTitle: 'Controle diário de entradas e saídas',
} as const

/** Apartamentos do hotel, na ordem em que aparecem nos selects. */
export const APARTMENTS = [
  '15',
  '16',
  '17',
  '18',
  '19',
  '20',
  '21',
  '24',
  '25',
  '26',
  '27',
] as const

/** Valor padrão da permanência, em centavos (R$ 60,00 na ficha). */
export const DEFAULT_STAY_PRICE = 6000

/** Itens de consumo mais comuns, para lançar com um clique. Valores em centavos. */
export const CONSUMPTION_CATALOG = [
  { descricao: 'Água', valorUnitario: 500 },
  { descricao: 'Refrigerante lata', valorUnitario: 500 },
  { descricao: 'Cerveja lata', valorUnitario: 1000 },
] as const
