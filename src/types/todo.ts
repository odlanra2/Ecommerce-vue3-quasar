// src/types/todo.ts

export interface Todo {
  id: number
  title: string
  completed: boolean
  createdAt: string // Usaremos una fecha para practicar con el Helper posterior
  priority: 'baja' | 'media' | 'alta' // Tipado estricto para las prioridades
}
