import { ApiError, mockDelay } from '../utils/api'
import { shiftForTime } from '../utils/time'
import { today } from '../utils/today'

/** Forma de pagamento. Na ficha de papel era D, P e M; a máquina virou débito e crédito. */
export type PaymentMethod = 'dinheiro' | 'pix' | 'debito' | 'credito'

/** Turno da ficha. Cada data tem uma ficha de dia e uma de noite. */
export type Shift = 'dia' | 'noite'

/** Filtro de turno das telas: os dois juntos ou só um deles. */
export type ShiftFilterValue = 'todos' | Shift

/** A entrada passa no filtro de turno? */
export function matchesShift(entry: Pick<Entry, 'turno'>, filter: ShiftFilterValue) {
  return filter === 'todos' || entry.turno === filter
}

/** Item consumido no quarto (coluna "Observação" da ficha: "1 coca 5,00"). */
export type ConsumptionItem = {
  id: number
  descricao: string
  quantidade: number
  /** Valor unitário em centavos. */
  valorUnitario: number
}

/** Uma linha da ficha: uma permanência num apartamento. */
export type Entry = {
  id: number
  /** Data da ficha (AAAA-MM-DD). */
  data: string
  turno: Shift
  apartamento: string
  /** Hora de entrada (HH:MM). */
  entrada: string
  /** Hora de saída (HH:MM). null = hóspede ainda no quarto. */
  saida: string | null
  /** Na ficha o nome às vezes fica em branco. */
  hospede: string | null
  /** Quem da recepção registrou a entrada. */
  responsavel: string | null
  /** Valor da permanência, em centavos. */
  valor: number
  /** null = ainda não pagou (nenhuma caixinha marcada). */
  pagamento: PaymentMethod | null
  consumo: ConsumptionItem[]
  observacao: string | null
}

/** A ficha é o dia: dia e noite juntos, com turno e responsável anotados em cada entrada. */
export type SheetKey = { data: string }

export type ConsumptionInput = Omit<ConsumptionItem, 'id'> & { id?: number }

export type EntryInput = {
  data: string
  turno: Shift
  apartamento: string
  entrada: string
  saida: string | null
  hospede: string | null
  responsavel: string | null
  valor: number
  pagamento: PaymentMethod | null
  consumo: ConsumptionInput[]
  observacao: string | null
}

export type CheckoutInput = {
  saida: string
  pagamento: PaymentMethod
}

/** Totais de uma ficha por forma de pagamento, como no rodapé do papel. */
export type SheetTotals = {
  entradas: number
  emUso: number
  dinheiro: number
  pix: number
  debito: number
  credito: number
  consumo: number
  total: number
}

export type PeriodReportParams = {
  /** Data inicial (AAAA-MM-DD), inclusive. Vazia = sem limite inferior. */
  from?: string
  /** Data final (AAAA-MM-DD), inclusive. Vazia = sem limite superior. */
  to?: string
  /** Só as entradas de um turno. Vazio ou "todos" = dia e noite. */
  turno?: ShiftFilterValue
}

/** Soma do consumo de uma entrada, em centavos. */
export function consumptionTotal(entry: Pick<Entry, 'consumo'>) {
  return entry.consumo.reduce((sum, item) => sum + item.quantidade * item.valorUnitario, 0)
}

/** Valor da permanência + consumo, em centavos. */
export function entryTotal(entry: Pick<Entry, 'valor' | 'consumo'>) {
  return entry.valor + consumptionTotal(entry)
}

/** Totais de um conjunto de entradas. Só o que já foi pago entra nas formas de pagamento. */
export function computeTotals(entries: Entry[]): SheetTotals {
  const totals: SheetTotals = {
    entradas: entries.length,
    emUso: 0,
    dinheiro: 0,
    pix: 0,
    debito: 0,
    credito: 0,
    consumo: 0,
    total: 0,
  }

  for (const entry of entries) {
    const value = entryTotal(entry)
    totals.consumo += consumptionTotal(entry)
    if (entry.saida === null) totals.emUso++
    if (entry.pagamento === null) continue
    totals[entry.pagamento] += value
    totals.total += value
  }

  return totals
}

/* ------------------------------------------------------------------ */
/* "Banco" em memória — reinicia a cada carga da página                */
/* ------------------------------------------------------------------ */

let nextEntryId = 1
let nextConsumptionId = 1

type SeedRow = [
  apartamento: string,
  entrada: string,
  hospede: string | null,
  saida: string | null,
  valor: number,
  pagamento: PaymentMethod | null,
  consumo?: [descricao: string, quantidade: number, valorUnitario: number][],
]

/** Dupla da recepção em cada turno, como no papel. */
const SEED_RESPONSIBLE: Record<Shift, string> = {
  dia: 'João e Mariana',
  noite: 'Geovana e Aline',
}

function seedSheet(data: string, turno: Shift, rows: SeedRow[]): Entry[] {
  return rows.map(([apartamento, entrada, hospede, saida, valor, pagamento, consumo = []]) => ({
    id: nextEntryId++,
    data,
    turno,
    apartamento,
    entrada,
    saida,
    hospede,
    responsavel: SEED_RESPONSIBLE[turno],
    valor,
    pagamento,
    consumo: consumo.map(([descricao, quantidade, valorUnitario]) => ({
      id: nextConsumptionId++,
      descricao,
      quantidade,
      valorUnitario,
    })),
    observacao: null,
  }))
}

/** AAAA-MM-DD de `days` dias antes de hoje, no fuso local. */
function daysAgo(days: number) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

/** HH:MM de `minutes` minutos atrás (pode virar o dia; o cálculo de permanência trata). */
function minutesAgo(minutes: number) {
  const date = new Date(Date.now() - minutes * 60_000)
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

const TODAY = today()
const YESTERDAY = daysAgo(1)

/**
 * A ficha fotografada (16/11, turno dia, responsáveis João e Mariana) entra
 * do jeito que foi preenchida à mão, inclusive com as linhas sem nome do
 * hóspede.
 */
const PAPER_SHEET_DATE = '2026-11-16'

let entries: Entry[] = [
  ...seedSheet(PAPER_SHEET_DATE, 'dia', [
    ['15', '08:00', 'Luciana', '08:10', 6000, 'dinheiro'],
    ['27', '08:20', 'Paola', '08:50', 6000, 'pix'],
    ['15', '08:50', 'Luciana', '09:07', 6000, 'dinheiro'],
    ['15', '09:42', 'Luciana', '10:05', 6000, 'dinheiro', [['Refrigerante lata', 1, 500]]],
    ['27', '10:10', 'Íris', '10:17', 6000, 'dinheiro', [['Cerveja lata', 1, 1000]]],
    ['27', '11:00', 'Flávia', '11:24', 6000, 'dinheiro'],
    ['17', '11:36', 'Bruna', '11:39', 6000, 'dinheiro'],
    ['15', '11:37', 'Luciana', '11:48', 6000, 'dinheiro'],
    ['15', '12:19', 'Luciana', '12:40', 6000, 'dinheiro'],
    ['27', '12:43', 'Tânia', '13:06', 6000, 'pix'],
    ['15', '12:52', 'Luciana', '13:30', 6000, 'dinheiro'],
    ['25', '13:48', null, '14:01', 6000, 'debito'],
    ['15', '14:32', null, '14:48', 6000, 'dinheiro'],
    ['25', '15:49', 'Carol', '16:10', 6000, 'pix'],
  ]),
  ...seedSheet(PAPER_SHEET_DATE, 'noite', [
    ['21', '18:40', 'Renata', '20:05', 7000, 'credito', [['Cerveja lata', 2, 1000]]],
    ['15', '19:15', 'Luciana', '19:58', 6000, 'dinheiro'],
    ['24', '21:02', null, '23:40', 9000, 'pix', [['Refrigerante lata', 2, 500]]],
    ['27', '22:30', 'Paola', '23:10', 6000, 'pix'],
  ]),
  ...seedSheet(YESTERDAY, 'dia', [
    ['15', '08:12', 'Luciana', '08:41', 6000, 'dinheiro'],
    ['20', '09:30', 'Marta', '10:15', 6000, 'debito', [['Água', 2, 500]]],
    ['27', '10:05', 'Paola', '10:40', 6000, 'pix'],
    ['17', '11:50', 'Bruna', '12:20', 6000, 'dinheiro', [['Refrigerante lata', 1, 500]]],
    ['25', '14:00', null, '15:10', 6000, 'credito'],
  ]),
  ...seedSheet(YESTERDAY, 'noite', [
    ['21', '19:00', 'Renata', '21:30', 9000, 'pix', [['Cerveja lata', 3, 1000]]],
    ['18', '22:15', null, '23:50', 6000, 'dinheiro'],
  ]),
  // Horários relativos ao relógio: o turno de cada uma segue a hora de entrada.
  ...seedSheet(TODAY, 'dia', [
    ['15', minutesAgo(170), 'Luciana', minutesAgo(143), 6000, 'dinheiro'],
    ['27', minutesAgo(135), 'Paola', minutesAgo(100), 6000, 'pix', [['Refrigerante lata', 1, 500]]],
    ['17', minutesAgo(95), 'Bruna', minutesAgo(57), 6000, 'credito'],
    ['25', minutesAgo(42), null, null, 6000, null],
    ['15', minutesAgo(18), 'Luciana', null, 6000, null, [['Cerveja lata', 1, 1000]]],
  ]).map((entry) => {
    const turno = shiftForTime(entry.entrada)
    return { ...entry, turno, responsavel: SEED_RESPONSIBLE[turno] }
  }),
]

/* ------------------------------------------------------------------ */
/* "Endpoints"                                                         */
/* ------------------------------------------------------------------ */

function sameSheet(a: SheetKey, b: SheetKey) {
  return a.data === b.data
}

function byEntryTime(a: Entry, b: Entry) {
  return a.entrada.localeCompare(b.entrada) || a.id - b.id
}

function buildConsumption(items: ConsumptionInput[]): ConsumptionItem[] {
  return items.map((item) => ({ ...item, id: item.id ?? nextConsumptionId++ }))
}

/** Lista as entradas da ficha de um dia (dia e noite juntos), na ordem em que foram anotadas. */
export async function entryList(key: SheetKey): Promise<Entry[]> {
  await mockDelay()
  return entries.filter((entry) => sameSheet(entry, key)).sort(byEntryTime)
}

/** Busca uma entrada pelo id. */
export async function entryGet(id: number): Promise<Entry> {
  await mockDelay()
  const entry = entries.find((e) => e.id === id)
  if (!entry) throw new ApiError('Entrada não encontrada.', 404, 'HTTP_404')
  return entry
}

/** Um apartamento não pode ter duas entradas em aberto ao mesmo tempo. */
function assertApartmentFree(apartamento: string, ignoreId?: number) {
  const busy = entries.find(
    (e) => e.apartamento === apartamento && e.saida === null && e.id !== ignoreId,
  )
  if (busy) {
    throw new ApiError(
      `O apartamento ${apartamento} ainda está em uso (entrada às ${busy.entrada}).`,
      409,
      'HTTP_409',
    )
  }
}

/** Registra uma nova entrada na ficha. */
export async function entryCreate(input: EntryInput): Promise<Entry> {
  await mockDelay()
  if (input.saida === null) assertApartmentFree(input.apartamento)

  const entry: Entry = { ...input, id: nextEntryId++, consumo: buildConsumption(input.consumo) }
  entries = [...entries, entry]
  return entry
}

/** Atualiza uma entrada. */
export async function entryUpdate(id: number, input: EntryInput): Promise<Entry> {
  await mockDelay()
  const current = entries.find((e) => e.id === id)
  if (!current) throw new ApiError('Entrada não encontrada.', 404, 'HTTP_404')
  if (input.saida === null) assertApartmentFree(input.apartamento, id)

  const updated: Entry = { ...current, ...input, consumo: buildConsumption(input.consumo) }
  entries = entries.map((e) => (e.id === id ? updated : e))
  return updated
}

/** Fecha a permanência: hora de saída e forma de pagamento. */
export async function entryCheckout(id: number, input: CheckoutInput): Promise<Entry> {
  await mockDelay()
  const current = entries.find((e) => e.id === id)
  if (!current) throw new ApiError('Entrada não encontrada.', 404, 'HTTP_404')

  const updated: Entry = { ...current, saida: input.saida, pagamento: input.pagamento }
  entries = entries.map((e) => (e.id === id ? updated : e))
  return updated
}

/** Exclui uma entrada. */
export async function entryDelete(id: number): Promise<void> {
  await mockDelay()
  entries = entries.filter((e) => e.id !== id)
}

/**
 * Fechamento por período: todas as entradas (hóspedes) entre as datas e no
 * turno escolhidos, do dia mais recente para o mais antigo e, dentro do dia,
 * pela hora de entrada.
 */
export async function periodReport(params: PeriodReportParams = {}): Promise<Entry[]> {
  await mockDelay()

  return entries
    .filter((entry) => {
      if (params.from && entry.data < params.from) return false
      if (params.to && entry.data > params.to) return false
      return matchesShift(entry, params.turno ?? 'todos')
    })
    .sort((a, b) => b.data.localeCompare(a.data) || byEntryTime(a, b))
}
