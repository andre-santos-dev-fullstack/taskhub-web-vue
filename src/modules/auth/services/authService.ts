import { api } from '@/services/api'
import type { AuthResponse, LoginRequest, RegisterRequest, User } from '@/types/api'

/** Endpoints de /auth da TaskHub API. */
export const authService = {
  /** POST /auth/register — 201 com o usuário criado; não devolve token. */
  async register(request: RegisterRequest): Promise<User> {
    const { data } = await api.post<User>('/auth/register', request)
    return data
  },

  /** POST /auth/login — 401 auth.invalid_credentials para e-mail ou senha inválidos. */
  async login(request: LoginRequest): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/login', request)
    return data
  },

  /** GET /auth/me — usuário dono do token, lido do banco (não das claims). */
  async me(): Promise<User> {
    const { data } = await api.get<User>('/auth/me')
    return data
  },
}
