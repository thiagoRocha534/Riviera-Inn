import { apiRequest, fromCents, toCentsNumber } from '../utils/api'
import { stayPriceFor } from '../utils/stayPrice'

/** Forma de pagamento (enum FormaPagamento da API). */
export type PaymentMethod = 'DINHEIRO' | 'PIX' | 'DEBITO' | 'CREDITO'

export const PAYMENT_METHOD_KEYS: PaymentMethod[] = ['DINHEIRO', 'PIX', 'DEBITO', 'CREDITO']

/** Turno do controle diário (enum Turno da API). */
export type Shift = 'MANHA' | 'TARDE' | 'NOITE'

export const SHIFT_KEYS: Shift[] = ['MANHA', 'TARDE', 'NOITE']

/** Filtro de turno das telas: todos juntos ou só um deles. */
export type ShiftFilterValue = 'todos' | Shift

/** A entrada passa no filtro de turno? */
export function matchesShift(entry: Pick<Entry, 'turno'>, filter: ShiftFilterValue) {
  return filter === 'todos' || entry.turno === filter
}

/** Item consumido no quarto ("2 Cerveja lata a R$ 10,00"). Valores em centavos. */
export type ConsumptionItem = {
  id: number
  descricao: string
  quantidade: number
  /** Valor unitário, em centavos. */
  valorUnitario: number
  /** quantidade × valorUnitario, calculado pela API. Em centavos. */
  subtotal: number
}

/** Item no corpo de criação/atualização. Sem `id` = item novo. Valores em centavos. */
export type ConsumptionItemInput = {
  id?: number
  descricao: string
  quantidade: number
  valorUnitario: number
}

/**
 * Uma hospedagem, no formato usado pelas telas. Valores em centavos (as
 * máscaras trabalham em centavos); a conversão de/para decimal fica aqui.
 */
export type Entry = {
  id: number
  /** Data do controle diário (AAAA-MM-DD). */
  data: string
  turno: Shift
  quartoId: number
  /** Número do quarto, para exibição ("15"). */
  apartamento: string
  /** Hora de entrada (HH:mm). */
  entrada: string
  /** Hora de saída (HH:mm). null = hóspede ainda no quarto. */
  saida: string | null
  hospede: string
  /** Quem da recepção registrou a entrada. */
  responsavel: string
  /** Valor do quarto, em centavos. */
  valor: number
  /** Itens consumidos no quarto. */
  itensConsumo: ConsumptionItem[]
  /** Soma dos subtotais dos itens, calculada pela API. Em centavos. */
  consumo: number
  /** valor + consumo, calculado pela API. Em centavos. */
  total: number
  /** null = pagamento pendente (só é obrigatório na saída). */
  pagamento: PaymentMethod | null
  /** Calculado pela API: true enquanto não houver hora de saída. */
  emAndamento: boolean
}

/** Corpo de criação/atualização, no formato das telas (centavos). */
export type EntryInput = {
  data: string
  turno: Shift
  quartoId: number
  hospede: string
  responsavel: string
  entrada: string
  saida: string | null
  valor: number
  /** Só os itens: subtotais, consumo e total são calculados pela API. */
  itensConsumo: ConsumptionItemInput[]
  /** null = pagamento pendente. Com `saida` preenchida a API exige a forma de pagamento. */
  pagamento: PaymentMethod | null
}

export type CheckoutInput = {
  saida: string
  pagamento: PaymentMethod
  /** Valor do quarto fechado na saída (pelo tempo), em centavos. */
  valor: number
}

/** Totais por forma de pagamento, em centavos. */
export type PaymentTotals = Record<PaymentMethod, number>

/** Resumo do GET /controle-diario. */
export type DailyControl = {
  data: string
  turno: Shift | null
  /** Soma de valorQuarto + consumo dos registros, em centavos. */
  totalRecebido: number
  totaisPorFormaPagamento: PaymentTotals
  registros: Entry[]
}

export type Page<T> = {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

export type EntryListParams = {
  data?: string
  turno?: ShiftFilterValue
  quartoId?: number
  /** Procura em hóspede e responsável. */
  busca?: string
  page?: number
  size?: number
}

export type PeriodReportParams = {
  /** Data inicial (AAAA-MM-DD), inclusive. Vazia = sem limite inferior. */
  from?: string
  /** Data final (AAAA-MM-DD), inclusive. Vazia = sem limite superior. */
  to?: string
  /** Só as entradas de um turno. Vazio ou "todos" = todos os turnos. */
  turno?: ShiftFilterValue
}

/* ------------------------------------------------------------------ */
/* Formato da API                                                      */
/* ------------------------------------------------------------------ */

type ApiConsumptionItem = {
  id: number
  descricao: string
  quantidade: number
  valorUnitario: number
  subtotal: number
}

type ApiConsumptionItemInput = {
  id?: number
  descricao: string
  quantidade: number
  valorUnitario: number
}

type ApiEntry = {
  id: number
  data: string
  turno: Shift
  quartoId: number
  numeroQuarto: number
  hospede: string
  responsavel: string
  horaEntrada: string
  horaSaida: string | null
  valorQuarto: number
  itensConsumo?: ApiConsumptionItem[] | null
  consumo: number | null
  total: number
  formaPagamento: PaymentMethod | null
  emAndamento: boolean
}

type ApiEntryInput = {
  data: string
  turno: Shift
  quartoId: number
  hospede: string
  responsavel: string
  horaEntrada: string
  horaSaida: string | null
  valorQuarto: number
  itensConsumo: ApiConsumptionItemInput[]
  formaPagamento: PaymentMethod | null
}

type ApiDailyControl = {
  data: string
  turno: Shift | null
  totalRecebido: number
  totaisPorFormaPagamento: Partial<Record<PaymentMethod, number>>
  registros: ApiEntry[]
}

function fromApi(entry: ApiEntry): Entry {
  return {
    id: entry.id,
    data: entry.data,
    turno: entry.turno,
    quartoId: entry.quartoId,
    apartamento: String(entry.numeroQuarto),
    entrada: entry.horaEntrada,
    saida: entry.horaSaida,
    hospede: entry.hospede,
    responsavel: entry.responsavel,
    valor: toCentsNumber(entry.valorQuarto),
    itensConsumo: (entry.itensConsumo ?? []).map((item) => ({
      id: item.id,
      descricao: item.descricao,
      quantidade: item.quantidade,
      valorUnitario: toCentsNumber(item.valorUnitario),
      subtotal: toCentsNumber(item.subtotal),
    })),
    consumo: toCentsNumber(entry.consumo),
    total: toCentsNumber(entry.total),
    pagamento: entry.formaPagamento,
    emAndamento: entry.emAndamento,
  }
}

function toApi(input: EntryInput): ApiEntryInput {
  return {
    data: input.data,
    turno: input.turno,
    quartoId: input.quartoId,
    hospede: input.hospede.trim(),
    responsavel: input.responsavel.trim(),
    horaEntrada: input.entrada,
    horaSaida: input.saida || null,
    valorQuarto: fromCents(input.valor),
    itensConsumo: input.itensConsumo.map((item) => ({
      ...(item.id !== undefined ? { id: item.id } : {}),
      descricao: item.descricao.trim(),
      quantidade: item.quantidade,
      valorUnitario: fromCents(item.valorUnitario),
    })),
    formaPagamento: input.pagamento ?? null,
  }
}

function emptyPaymentTotals(): PaymentTotals {
  return { DINHEIRO: 0, PIX: 0, DEBITO: 0, CREDITO: 0 }
}

/* ------------------------------------------------------------------ */
/* Totais no front (só para o fechamento por período)                  */
/* ------------------------------------------------------------------ */

export type PeriodTotals = {
  entradas: number
  emUso: number
  consumo: number
  total: number
  porPagamento: PaymentTotals
}

/**
 * Soma os totais já calculados pela API em cada registro. Como no
 * /controle-diario, entrada sem forma de pagamento (pendente) não entra no
 * total recebido nem nos totais por forma de pagamento.
 */
export function computeTotals(entries: Entry[]): PeriodTotals {
  const totals: PeriodTotals = {
    entradas: entries.length,
    emUso: 0,
    consumo: 0,
    total: 0,
    porPagamento: emptyPaymentTotals(),
  }

  for (const entry of entries) {
    if (entry.emAndamento) totals.emUso++
    totals.consumo += entry.consumo
    if (!entry.pagamento) continue
    totals.total += entry.total
    totals.porPagamento[entry.pagamento] += entry.total
  }

  return totals
}

/* ------------------------------------------------------------------ */
/* Endpoints                                                           */
/* ------------------------------------------------------------------ */

function shiftParam(turno?: ShiftFilterValue) {
  return turno && turno !== 'todos' ? turno : undefined
}

/**
 * GET /controle-diario — registros e totais do dia (e do turno, se escolhido).
 * Os totais vêm calculados pela API; a tela só exibe.
 */
export async function dailyControl(params: {
  data: string
  turno?: ShiftFilterValue
}): Promise<DailyControl> {
  const response = await apiRequest<ApiDailyControl>('/controle-diario', {
    query: { data: params.data, turno: shiftParam(params.turno) },
  })

  return {
    data: response.data,
    turno: response.turno,
    totalRecebido: toCentsNumber(response.totalRecebido),
    totaisPorFormaPagamento: {
      ...emptyPaymentTotals(),
      ...Object.fromEntries(
        Object.entries(response.totaisPorFormaPagamento ?? {}).map(([key, value]) => [
          key,
          toCentsNumber(value),
        ]),
      ),
    },
    registros: response.registros.map(fromApi),
  }
}

/** GET /hospedagens — listagem paginada com filtros opcionais. */
export async function entryList(params: EntryListParams = {}): Promise<Page<Entry>> {
  const response = await apiRequest<Page<ApiEntry>>('/hospedagens', {
    query: {
      data: params.data,
      turno: shiftParam(params.turno),
      quartoId: params.quartoId,
      busca: params.busca?.trim(),
      page: params.page ?? 0,
      size: params.size ?? 20,
    },
  })
  return { ...response, content: response.content.map(fromApi) }
}

/** GET /hospedagens/{id}. */
export async function entryGet(id: number): Promise<Entry> {
  return fromApi(await apiRequest<ApiEntry>(`/hospedagens/${id}`))
}

/** POST /hospedagens. 409 se o quarto já estiver ocupado e a entrada estiver em andamento. */
export async function entryCreate(input: EntryInput): Promise<Entry> {
  return fromApi(await apiRequest<ApiEntry>('/hospedagens', { method: 'POST', body: toApi(input) }))
}

/** PUT /hospedagens/{id}. Preencher a saída libera o quarto. */
export async function entryUpdate(id: number, input: EntryInput): Promise<Entry> {
  return fromApi(
    await apiRequest<ApiEntry>(`/hospedagens/${id}`, { method: 'PUT', body: toApi(input) }),
  )
}

/**
 * Checkout: a API não tem rota própria, então reenvia o corpo completo da
 * hospedagem com a hora de saída (e a forma de pagamento confirmada).
 */
export function entryCheckout(entry: Entry, input: CheckoutInput): Promise<Entry> {
  return entryUpdate(entry.id, {
    data: entry.data,
    turno: entry.turno,
    quartoId: entry.quartoId,
    hospede: entry.hospede,
    responsavel: entry.responsavel,
    entrada: entry.entrada,
    saida: input.saida,
    valor: input.valor,
    itensConsumo: entry.itensConsumo.map(({ id, descricao, quantidade, valorUnitario }) => ({
      id,
      descricao,
      quantidade,
      valorUnitario,
    })),
    pagamento: input.pagamento,
  })
}

/**
 * Entrada com o valor do quarto ao vivo: enquanto o quarto estiver aberto, o
 * valor gravado é só o inicial, então a tela mostra o valor pelo tempo até agora.
 */
export function withLiveValue(entry: Entry, now = new Date()): Entry {
  if (!entry.emAndamento) return entry
  const valor = stayPriceFor(entry.data, entry.entrada, null, now)
  return { ...entry, valor, total: valor + entry.consumo }
}

/** DELETE /hospedagens/{id} — 204. A exclusão também libera o quarto. */
export async function entryDelete(id: number): Promise<void> {
  await apiRequest<void>(`/hospedagens/${id}`, { method: 'DELETE' })
}

/** Tamanho de página usado para varrer o período. */
const REPORT_PAGE_SIZE = 200

/**
 * Fechamento por período. A API filtra por um único dia, então: período de um
 * dia usa o filtro `data`; intervalo maior percorre as páginas de
 * /hospedagens (ordenadas da data mais recente para a mais antiga) e para
 * assim que passar da data inicial.
 */
export async function periodReport(params: PeriodReportParams = {}): Promise<Entry[]> {
  const { from, to, turno } = params
  const singleDay = from && to && from === to ? from : undefined

  const result: Entry[] = []
  for (let page = 0; ; page++) {
    const response = await entryList({ data: singleDay, turno, page, size: REPORT_PAGE_SIZE })

    let passedStart = false
    for (const entry of response.content) {
      if (to && entry.data > to) continue
      if (from && entry.data < from) {
        passedStart = true
        continue
      }
      result.push(entry)
    }

    if (passedStart || page + 1 >= response.totalPages) break
  }

  return result
}

/** Queries que mudam quando uma hospedagem é gravada, alterada ou excluída. */
export const ENTRY_QUERY_KEYS = [['controle-diario'], ['period-report'], ['rooms'], ['entries']]
