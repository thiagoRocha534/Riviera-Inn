/**
 * Cliente HTTP da API do Riviera Inn (Spring Boot + JWT).
 *
 * Todas as chamadas passam por `apiRequest`, que coloca o Bearer token, converte
 * o JSON e normaliza qualquer falha em `ApiError` — a UI trata erro de rede,
 * 4xx e 5xx do mesmo jeito em todo lugar.
 */

/**
 * Base da API. Sem VITE_API_URL, "/api" no mesmo domínio: o proxy do Vite (dev)
 * e o nginx do container (produção) repassam para o backend.
 * `||` e não `??`: no build Docker a variável chega como string vazia quando o
 * --build-arg não é informado, e aí o front precisa cair em "/api".
 */
export const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '')

/** Tempo máximo de uma requisição antes de virar erro de TIMEOUT. */
const REQUEST_TIMEOUT_MS = 15_000

/** Erro de um campo, como vem no `campos` do 400 da API. */
export type FieldError = { campo: string; mensagem: string }

/** Corpo padrão de erro da API (ErroResponseDTO). */
type ApiErrorBody = {
  timestamp?: string
  status?: number
  erro?: string
  mensagem?: string
  caminho?: string
  campos?: FieldError[]
}

/** Erro normalizado da camada de dados. */
export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details: unknown

  constructor(message: string, status: number, code: string, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }

  /** Erro de rede, DNS, CORS ou servidor fora do ar — nenhuma resposta chegou. */
  get isNetworkError() {
    return this.code === 'NETWORK' || this.code === 'TIMEOUT'
  }

  /** Requisição abortada de propósito; normalmente não deve virar mensagem na tela. */
  get isCanceled() {
    return this.code === 'CANCELED'
  }

  /** 401/403: sessão expirada ou sem permissão. */
  get isAuthError() {
    return this.status === 401 || this.status === 403
  }

  /** Erros por campo do 400 de validação (vazio nos demais). */
  get fieldErrors(): FieldError[] {
    const campos = (this.details as ApiErrorBody | undefined)?.campos
    return Array.isArray(campos) ? campos : []
  }
}

/* ------------------------------------------------------------------ */
/* Token e sessão                                                      */
/* ------------------------------------------------------------------ */

let authToken: string | null = null

/** O store/auth.ts mantém este token sincronizado com a sessão. */
export function setAuthToken(token: string | null) {
  authToken = token
}

type UnauthorizedHandler = (rejectedToken: string) => void

let unauthorizedHandler: UnauthorizedHandler | null = null

/** Chamado quando a API recusa o token (401) — o store encerra a sessão. */
export function onUnauthorized(handler: UnauthorizedHandler | null) {
  unauthorizedHandler = handler
}

/* ------------------------------------------------------------------ */
/* Requisição                                                          */
/* ------------------------------------------------------------------ */

type QueryValue = string | number | boolean | null | undefined

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  query?: Record<string, QueryValue>
  signal?: AbortSignal
  /** Login e afins: não manda token e um 401 não derruba a sessão. */
  anonymous?: boolean
}

function buildUrl(path: string, query?: Record<string, QueryValue>) {
  // Base relativa ("/api") precisa da origem da página para virar URL absoluta.
  const url = new URL(`${API_URL}${path}`, window.location.origin)
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value === null || value === undefined || value === '') continue
    url.searchParams.set(key, String(value))
  }
  return url.toString()
}

/** Mensagem padrão por status, quando a API não manda `mensagem`. */
function defaultMessage(status: number) {
  if (status === 401) return 'Sessão expirada. Entre novamente.'
  if (status === 403) return 'Acesso negado.'
  if (status === 404) return 'Registro não encontrado.'
  if (status === 409) return 'Conflito de dados.'
  if (status === 429) return 'Muitas tentativas. Aguarde um pouco e tente novamente.'
  if (status >= 500) return 'Erro inesperado no servidor. Tente novamente.'
  return 'Não foi possível concluir a operação.'
}

async function readBody(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined
  const text = await response.text()
  if (!text) return undefined
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query, signal, anonymous = false } = options

  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, REQUEST_TIMEOUT_MS)
  const onExternalAbort = () => controller.abort()
  signal?.addEventListener('abort', onExternalAbort)

  const token = anonymous ? null : authToken
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    })
  } catch (error) {
    if (timedOut) throw new ApiError('A API demorou para responder.', 0, 'TIMEOUT', error)
    if (signal?.aborted) throw new ApiError('Requisição cancelada.', 0, 'CANCELED', error)
    throw new ApiError('Não foi possível conectar à API.', 0, 'NETWORK', error)
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', onExternalAbort)
  }

  const data = await readBody(response)

  if (!response.ok) {
    const errorBody = (typeof data === 'object' && data !== null ? data : {}) as ApiErrorBody
    if (response.status === 401 && token && unauthorizedHandler) unauthorizedHandler(token)
    throw new ApiError(
      errorBody.mensagem || defaultMessage(response.status),
      response.status,
      `HTTP_${response.status}`,
      errorBody,
    )
  }

  return data as T
}

/* ------------------------------------------------------------------ */
/* Conversões                                                          */
/* ------------------------------------------------------------------ */

/** Decimal da API (100.5) para centavos (10050). */
export function toCentsNumber(value: number | string | null | undefined) {
  return Math.round(Number(value ?? 0) * 100)
}

/** Centavos (10050) para o decimal que a API espera (100.5). */
export function fromCents(cents: number) {
  return Math.round(cents) / 100
}
