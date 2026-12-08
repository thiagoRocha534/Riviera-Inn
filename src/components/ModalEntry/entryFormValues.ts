import { DEFAULT_STAY_PRICE } from '../../constants/hotel'
import type { Entry, EntryInput, PaymentMethod, Shift } from '../../services/entries'
import type { FieldError } from '../../utils/api'
import { shiftForTime } from '../../utils/time'

/** Estado do formulário de entrada. Valores em centavos, para a máscara ficar só na exibição. */
export type EntryFormValues = {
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
  /** Consumo em centavos. Vazio = 0. */
  consumo: string
  pagamento: PaymentMethod | ''
}

export type EntryFormField =
  'quartoId' | 'entrada' | 'saida' | 'hospede' | 'responsavel' | 'valor' | 'consumo' | 'pagamento'

export type EntryFormErrors = Partial<Record<EntryFormField, string>>

/** Limite de `hospede` e `responsavel` na API. */
export const NAME_MAX_LENGTH = 160

export function initialValues(
  entrada: string,
  quartoId: number | null,
  responsavel: string,
): EntryFormValues {
  return {
    turno: shiftForTime(entrada),
    quartoId: quartoId ? String(quartoId) : '',
    entrada,
    saida: '',
    hospede: '',
    responsavel,
    valor: String(DEFAULT_STAY_PRICE),
    consumo: '',
    pagamento: '',
  }
}

export function valuesFromEntry(entry: Entry): EntryFormValues {
  return {
    turno: entry.turno,
    quartoId: String(entry.quartoId),
    entrada: entry.entrada,
    saida: entry.saida ?? '',
    hospede: entry.hospede,
    responsavel: entry.responsavel,
    valor: String(entry.valor),
    consumo: entry.consumo ? String(entry.consumo) : '',
    pagamento: entry.pagamento,
  }
}

/** Prévia do total (valor do quarto + consumo), em centavos. O valor oficial vem da API. */
export function formTotal(values: EntryFormValues) {
  return Number(values.valor || 0) + Number(values.consumo || 0)
}

/** Mesmas regras do HospedagemDTO, para o erro aparecer antes do round-trip. */
export function validate(values: EntryFormValues): EntryFormErrors {
  const errors: EntryFormErrors = {}

  if (!values.quartoId) errors.quartoId = 'Escolha o quarto.'
  if (!values.entrada) errors.entrada = 'Informe a hora de entrada.'
  if (!values.hospede.trim()) errors.hospede = 'Informe o hóspede.'
  else if (values.hospede.trim().length > NAME_MAX_LENGTH)
    errors.hospede = `Máximo de ${NAME_MAX_LENGTH} caracteres.`
  if (!values.responsavel.trim()) errors.responsavel = 'Informe o responsável.'
  else if (values.responsavel.trim().length > NAME_MAX_LENGTH)
    errors.responsavel = `Máximo de ${NAME_MAX_LENGTH} caracteres.`
  if (values.valor === '') errors.valor = 'Informe o valor do quarto.'
  if (!values.pagamento) errors.pagamento = 'Escolha a forma de pagamento.'

  return errors
}

/** Campo da API -> campo do formulário, para mostrar os erros do 400 no lugar certo. */
const API_FIELD_MAP: Record<string, EntryFormField> = {
  quartoId: 'quartoId',
  horaEntrada: 'entrada',
  horaSaida: 'saida',
  hospede: 'hospede',
  responsavel: 'responsavel',
  valorQuarto: 'valor',
  consumo: 'consumo',
  formaPagamento: 'pagamento',
}

export function errorsFromApi(fields: FieldError[]): EntryFormErrors {
  const errors: EntryFormErrors = {}
  for (const { campo, mensagem } of fields) {
    const field = API_FIELD_MAP[campo]
    if (field) errors[field] = mensagem
  }
  return errors
}

export function toPayload(values: EntryFormValues, data: string): EntryInput {
  return {
    data,
    turno: values.turno,
    quartoId: Number(values.quartoId),
    hospede: values.hospede.trim(),
    responsavel: values.responsavel.trim(),
    entrada: values.entrada,
    saida: values.saida || null,
    valor: Number(values.valor || 0),
    consumo: Number(values.consumo || 0),
    pagamento: values.pagamento as PaymentMethod,
  }
}
