import { api } from '@/services/api'
import type { UpdateProfileRequest, User } from '@/types/api'

/**
 * Perfil do usuário autenticado. A API expõe o perfil em /auth/me; o e-mail não é alterável
 * porque é a identidade de login.
 */
export const userService = {
  /** GET /auth/me — dados atuais, lidos do banco pela API. */
  async getProfile(): Promise<User> {
    const { data } = await api.get<User>('/auth/me')
    return data
  },

  /** PUT /auth/me — hoje só o nome. */
  async updateProfile(request: UpdateProfileRequest): Promise<User> {
    const { data } = await api.put<User>('/auth/me', request)
    return data
  },
}
