import { authService } from '@/modules/auth/services/authService'
import { api } from '@/services/api'
import type { UpdateProfileRequest, User } from '@/types/api'

/**
 * Perfil do usuário autenticado. A API expõe o perfil em /auth/me; o e-mail não é alterável
 * porque é a identidade de login.
 */
export const userService = {
  /** GET /auth/me — o mesmo endpoint que confirma a sessão; não há outro para o perfil. */
  getProfile: (): Promise<User> => authService.me(),

  /** PUT /auth/me — hoje só o nome. */
  async updateProfile(request: UpdateProfileRequest): Promise<User> {
    const { data } = await api.put<User>('/auth/me', request)
    return data
  },
}
