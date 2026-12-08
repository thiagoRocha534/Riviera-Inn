import { apiRequest } from '../utils/api'

/** Corpo do POST /auth/login. */
export type LoginCredentials = {
  email: string
  senha: string
}

/** Resposta do login. `tipo` é sempre "Bearer". */
export type LoginResponse = {
  token: string
  tipo: string
}

/** Corpo do POST /auth/register. */
export type RegisterUserInput = {
  nome: string
  email: string
  senha: string
}

/** Usuário criado pelo /auth/register. */
export type RegisteredUser = {
  id: number
  nome: string
  email: string
}

/** POST /auth/login — rota pública; devolve o JWT. 401 = credenciais erradas, 429 = muitas tentativas. */
export function login(credentials: LoginCredentials) {
  return apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: credentials,
    anonymous: true,
  })
}

/** POST /auth/register — cadastra um usuário (requer token). 409 = e-mail já cadastrado. */
export function registerUser(input: RegisterUserInput) {
  return apiRequest<RegisteredUser>('/auth/register', { method: 'POST', body: input })
}

/** GET /teste — confirma que o token salvo ainda é aceito pela API. */
export function checkToken() {
  return apiRequest<string>('/teste')
}
