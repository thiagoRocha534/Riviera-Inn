/** Dados fixos do hotel, como aparecem no cabeçalho da ficha de papel. */
export const HOTEL = {
  tradeName: 'Riviera Inn',
  sheetTitle: 'Controle diário de entradas e saídas',
} as const

/**
 * Tabela de preço por tempo de permanência (valores em centavos).
 * Até 30 min = R$ 60,00; passou de 30 min (com tolerância) = 1 hora, R$ 120,00;
 * cada hora a mais soma R$ 60,00. A tolerância vale para cada virada.
 */
export const STAY_PRICING = {
  firstPeriodMinutes: 30,
  firstPeriodPrice: 6000,
  firstHourPrice: 12000,
  extraHourPrice: 6000,
  /** 30/35: até 35 min ainda conta como 30 min. */
  toleranceMinutes: 5,
} as const

/** Valor inicial da permanência, em centavos (1º período, R$ 60,00). */
export const DEFAULT_STAY_PRICE = STAY_PRICING.firstPeriodPrice

/** Itens de consumo mais comuns, para somar ao consumo com um clique. Valores em centavos. */
export const CONSUMPTION_CATALOG = [
  { descricao: 'Água', valorUnitario: 500 },
  { descricao: 'Refrigerante lata', valorUnitario: 500 },
  { descricao: 'Cerveja lata', valorUnitario: 1000 },
] as const
