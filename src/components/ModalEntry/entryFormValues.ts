import { DEFAULT_STAY_PRICE } from '../../constants/hotel'
import type { Entry, EntryInput, PaymentMethod, Shift } from '../../services/entries'
import type { FieldError } from '../../utils/api'
import { shiftForTime } from '../../utils/time'

/** Item de consumo no formulário. `key` identifica a linha na tela, `id` no banco. */
export type ConsumptionFormItem = {
  key: string
  /** Id do item já gravado. Sem id = item novo. */
  id?: number
  descricao: string
  quantidade: string
  /** Valor unitário em centavos. */
  valorUnitario: string
}

/** Estado do formulário de entrada. Valores em centavos, para a máscara ficar só na exibição. */
export type EntryFormValues = {
  /** Data do controle diário (AAAA-MM-DD). Começa no dia aberto na tela; o usuário pode trocar. */
  data: string
  /** Turno da entrada. Vem sugerido pela hora, a recepção confirma ou troca. */
  turno: Shift
  /** Id do quarto (tabela quarto). Vazio = não escolhido. */
  quartoId: string
  entrada: string
  /** Vazio = hóspede ainda no quarto. */
  saida: string
  hospede: string
  /** Quem da recepção está registrando. */
  responsavel: string
  /** Valor do quarto em centavos. */
  valor: string
  /** Itens consumidos no quarto. */
  itensConsumo: ConsumptionFormItem[]
  /** Vazio = pagamento pendente. Só é obrigatório com a saída preenchida. */
  pagamento: PaymentMethod | ''
}

export type EntryFormField =
  | 'data'
  | 'quartoId'
  | 'entrada'
  | 'saida'
  | 'hospede'
  | 'responsavel'
  | 'valor'
  | 'itensConsumo'
  | 'pagamento'

export type EntryFormErrors = Partial<Record<EntryFormField, string>>

/** Limite de `hospede` e `responsavel` na API. */
export const NAME_MAX_LENGTH = 160

let nextKey = 1

export function newConsumptionItem(descricao = '', valorUnitario = ''): ConsumptionFormItem {
  return { key: `new-${nextKey++}`, descricao, quantidade: '1', valorUnitario }
}

export function initialValues(
  data: string,
  entrada: string,
  quartoId: number | null,
  responsavel: string,
): EntryFormValues {
  return {
    data,
    turno: shiftForTime(entrada),
    quartoId: quartoId ? String(quartoId) : '',
    entrada,
    saida: '',
    hospede: '',
    responsavel,
    valor: String(DEFAULT_STAY_PRICE),
    itensConsumo: [],
    pagamento: '',
  }
}

export function valuesFromEntry(entry: Entry): EntryFormValues {
  return {
    data: entry.data,
    turno: entry.turno,
    quartoId: String(entry.quartoId),
    entrada: entry.entrada,
    saida: entry.saida ?? '',
    hospede: entry.hospede,
    responsavel: entry.responsavel,
    valor: String(entry.valor),
    itensConsumo: entry.itensConsumo.map((item) => ({
      key: `id-${item.id}`,
      id: item.id,
      descricao: item.descricao,
      quantidade: String(item.quantidade),
      valorUnitario: String(item.valorUnitario),
    })),
    pagamento: entry.pagamento ?? '',
  }
}

/** Soma dos itens (quantidade × valor unitário), em centavos. Prévia: o oficial vem da API. */
export function consumptionTotal(items: ConsumptionFormItem[]) {
  return items.reduce(
    (sum, item) => sum + Number(item.quantidade || 0) * Number(item.valorUnitario || 0),
    0,
  )
}

/** Prévia do total (valor do quarto + consumo), em centavos. O valor oficial vem da API. */
export function formTotal(values: EntryFormValues) {
  return Number(values.valor || 0) + consumptionTotal(values.itensConsumo)
}

/** Mesmas regras do HospedagemDTO, para o erro aparecer antes do round-trip. */
export function validate(values: EntryFormValues): EntryFormErrors {
  const errors: EntryFormErrors = {}

  if (!values.data) errors.data = 'Informe a data.'
  if (!values.quartoId) errors.quartoId = 'Escolha o quarto.'
  if (!values.entrada) errors.entrada = 'Informe a hora de entrada.'
  if (!values.hospede.trim()) errors.hospede = 'Informe o hóspede.'
  else if (values.hospede.trim().length > NAME_MAX_LENGTH)
    errors.hospede = `Máximo de ${NAME_MAX_LENGTH} caracteres.`
  if (!values.responsavel.trim()) errors.responsavel = 'Informe o responsável.'
  else if (values.responsavel.trim().length > NAME_MAX_LENGTH)
    errors.responsavel = `Máximo de ${NAME_MAX_LENGTH} caracteres.`
  if (values.valor === '') errors.valor = 'Informe o valor do quarto.'
  // Cadastro aceita pagamento pendente; com a saída, a API exige a forma de pagamento.
  if (values.saida && !values.pagamento)
    errors.pagamento = 'Com a saída preenchida, escolha a forma de pagamento.'
  if (
    values.itensConsumo.some(
      (item) =>
        !item.descricao.trim() || Number(item.quantidade || 0) < 1 || item.valorUnitario === '',
    )
  ) {
    errors.itensConsumo =
      'Preencha a descrição, a quantidade (1 ou mais) e o valor de cada item, ou remova o item.'
  }

  return errors
}

/** Campo da API -> campo do formulário, para mostrar os erros do 400 no lugar certo. */
const API_FIELD_MAP: Record<string, EntryFormField> = {
  data: 'data',
  quartoId: 'quartoId',
  horaEntrada: 'entrada',
  horaSaida: 'saida',
  hospede: 'hospede',
  responsavel: 'responsavel',
  valorQuarto: 'valor',
  formaPagamento: 'pagamento',
}

export function errorsFromApi(fields: FieldError[]): EntryFormErrors {
  const errors: EntryFormErrors = {}
  for (const { campo, mensagem } of fields) {
    // "itensConsumo[0].descricao" e afins caem no bloco de consumo.
    if (campo.startsWith('itensConsumo')) {
      errors.itensConsumo = mensagem
      continue
    }
    const field = API_FIELD_MAP[campo]
    if (field) errors[field] = mensagem
  }
  return errors
}

export function toPayload(values: EntryFormValues): EntryInput {
  return {
    data: values.data,
    turno: values.turno,
    quartoId: Number(values.quartoId),
    hospede: values.hospede.trim(),
    responsavel: values.responsavel.trim(),
    entrada: values.entrada,
    saida: values.saida || null,
    valor: Number(values.valor || 0),
    itensConsumo: values.itensConsumo.map((item) => ({
      id: item.id,
      descricao: item.descricao.trim(),
      quantidade: Number(item.quantidade),
      valorUnitario: Number(item.valorUnitario || 0),
    })),
    pagamento: values.pagamento || null,
  }
}
