import { FolderKanban, LayoutDashboard, ListTodo } from '@lucide/vue'
import type { Component } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

export interface NavItem {
  label: string
  to: RouteLocationRaw
  icon: Component
}

/**
 * Itens do menu lateral, na ordem em que aparecem. O perfil não entra aqui: fica no menu do
 * usuário, na topbar ("Meu perfil").
 */
export const mainNavigation: NavItem[] = [
  { label: 'Dashboard', to: { name: 'dashboard' }, icon: LayoutDashboard },
  { label: 'Projetos', to: { name: 'projects' }, icon: FolderKanban },
  { label: 'Tarefas', to: { name: 'tasks' }, icon: ListTodo },
]
