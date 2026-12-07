/**
 * Máscaras de input. Cada campo guarda no estado só o valor cru (dígitos) e usa
 * estas funções para exibir; assim o payload sai sem conversão.
 */

const currencyFormatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

/** Remove tudo que não for dígito. */
export function onlyDigits(value: string) {
  return value.replace(/\D/g, '')
}

/**
 * Centavos em texto para moeda: "6000" -> "R$ 60,00". Quem digita preenche
 * da direita para a esquerda, como em caixa eletrônico.
 */
export function maskCurrency(cents: string) {
  return cents ? currencyFormatter.format(Number(cents) / 100) : ''
}

/** Centavos (número) para moeda, mostrando R$ 0,00 em vez de vazio. */
export function formatCents(cents: number) {
  return currencyFormatter.format(cents / 100)
}

/** Moeda digitada da direita para a esquerda: só dígitos, em centavos. */
export function toCents(value: string) {
  return String(Number(onlyDigits(value).slice(0, 9)) || '')
}
