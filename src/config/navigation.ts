import { FolderKanban, LayoutDashboard, ListTodo, UserRound } from '@lucide/vue'
import type { Component } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

export interface NavItem {
  label: string
  to: RouteLocationRaw
  icon: Component
}

/** Itens do menu lateral, na ordem em que aparecem. */
export const mainNavigation: NavItem[] = [
  { label: 'Dashboard', to: { name: 'dashboard' }, icon: LayoutDashboard },
  { label: 'Projetos', to: { name: 'projects' }, icon: FolderKanban },
  { label: 'Tarefas', to: { name: 'tasks' }, icon: ListTodo },
  { label: 'Perfil', to: { name: 'profile' }, icon: UserRound },
]
