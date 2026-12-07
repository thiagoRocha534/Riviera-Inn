import { DEFAULT_STAY_PRICE } from '../../constants/hotel'
import type { Entry, EntryInput, PaymentMethod, SheetKey, Shift } from '../../services/entries'
import { shiftForTime } from '../../utils/time'

/** Item de consumo no formulário. `key` identifica a linha na tela, `id` no "banco". */
export type ConsumptionFormItem = {
  key: string
  id?: number
  descricao: string
  quantidade: string
  /** Valor unitário em centavos. */
  valorUnitario: string
}

/** Estado do formulário de entrada. Valores em centavos, para a máscara ficar só na exibição. */
export type EntryFormValues = {
  /** Turno da entrada. Vem sugerido pela hora, a recepção confirma ou troca. */
  turno: Shift
  apartamento: string
  entrada: string
  /** Vazio = hóspede ainda no quarto. */
  saida: string
  hospede: string
  /** Quem da recepção está registrando. */
  responsavel: string
  /** Valor da permanência em centavos. */
  valor: string
  /** Vazio = ainda não pagou. */
  pagamento: PaymentMethod | ''
  consumo: ConsumptionFormItem[]
  observacao: string
}

export type EntryFormErrors = Partial<
  Record<
    'apartamento' | 'entrada' | 'saida' | 'responsavel' | 'valor' | 'pagamento' | 'consumo',
    string
  >
>

let nextKey = 1

export function newConsumptionItem(descricao = '', valorUnitario = ''): ConsumptionFormItem {
  return { key: `new-${nextKey++}`, descricao, quantidade: '1', valorUnitario }
}

export function initialValues(
  entrada: string,
  apartamento: string | null,
  responsavel: string,
): EntryFormValues {
  return {
    turno: shiftForTime(entrada),
    apartamento: apartamento ?? '',
    entrada,
    saida: '',
    hospede: '',
    responsavel,
    valor: String(DEFAULT_STAY_PRICE),
    pagamento: '',
    consumo: [],
    observacao: '',
  }
}

export function valuesFromEntry(entry: Entry): EntryFormValues {
  return {
    turno: entry.turno,
    apartamento: entry.apartamento,
    entrada: entry.entrada,
    saida: entry.saida ?? '',
    hospede: entry.hospede ?? '',
    responsavel: entry.responsavel ?? '',
    valor: String(entry.valor),
    pagamento: entry.pagamento ?? '',
    consumo: entry.consumo.map((item) => ({
      key: `id-${item.id}`,
      id: item.id,
      descricao: item.descricao,
      quantidade: String(item.quantidade),
      valorUnitario: String(item.valorUnitario),
    })),
    observacao: entry.observacao ?? '',
  }
}

/** Valor da permanência + consumo, em centavos. */
export function formTotal(values: EntryFormValues) {
  const consumo = values.consumo.reduce(
    (sum, item) => sum + Number(item.quantidade || 0) * Number(item.valorUnitario || 0),
    0,
  )
  return Number(values.valor || 0) + consumo
}

export function validate(values: EntryFormValues): EntryFormErrors {
  const errors: EntryFormErrors = {}

  if (!values.apartamento) errors.apartamento = 'Escolha o apartamento.'
  if (!values.entrada) errors.entrada = 'Informe a hora de entrada.'
  if (!values.responsavel.trim()) errors.responsavel = 'Informe o responsável.'
  if (!values.valor) errors.valor = 'Informe o valor.'
  if (values.pagamento && !values.saida) {
    errors.saida = 'Informe a saída para marcar como pago.'
  }
  if (values.consumo.some((item) => !item.descricao.trim() || !item.valorUnitario)) {
    errors.consumo = 'Preencha a descrição e o valor de cada item, ou remova o item.'
  }

  return errors
}

export function toPayload(values: EntryFormValues, sheet: SheetKey): EntryInput {
  return {
    data: sheet.data,
    turno: values.turno,
    apartamento: values.apartamento,
    entrada: values.entrada,
    saida: values.saida || null,
    hospede: values.hospede.trim() || null,
    responsavel: values.responsavel.trim() || null,
    valor: Number(values.valor || 0),
    pagamento: values.pagamento || null,
    consumo: values.consumo.map((item) => ({
      id: item.id,
      descricao: item.descricao.trim(),
      quantidade: Math.max(1, Number(item.quantidade || 1)),
      valorUnitario: Number(item.valorUnitario || 0),
    })),
    observacao: values.observacao.trim() || null,
  }
}
