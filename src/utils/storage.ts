import type { Task, TaskPriority, TaskStatus } from '../types/task'

export const TASKS_STORAGE_KEY = 'vibe-coding-runoob-tasks'

export type TaskStorageError = 'unavailable' | 'invalid'

export interface TaskStorageState {
  tasks: Task[]
  hasStoredData: boolean
  error: TaskStorageError | null
}

function isTaskStatus(value: unknown): value is TaskStatus {
  return value === 'todo' || value === 'in-progress' || value === 'done'
}

function isTaskPriority(value: unknown): value is TaskPriority {
  return value === 'low' || value === 'medium' || value === 'high'
}

function isValidDate(value: unknown): value is string {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value))
}

function isTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const task = value as Record<string, unknown>
  return (
    typeof task.id === 'string' &&
    task.id.length > 0 &&
    typeof task.title === 'string' &&
    task.title.trim().length > 0 &&
    typeof task.description === 'string' &&
    isTaskStatus(task.status) &&
    isTaskPriority(task.priority) &&
    isValidDate(task.dueDate) &&
    isValidDate(task.createdAt)
  )
}

export function saveTasks(tasks: Task[]) {
  localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks))
}

export function readTaskStorage(): TaskStorageState {
  let storedTasks: string | null
  try {
    storedTasks = localStorage.getItem(TASKS_STORAGE_KEY)
  } catch (error) {
    console.error('Failed to read tasks from localStorage.', error)
    return { tasks: [], hasStoredData: false, error: 'unavailable' }
  }

  if (storedTasks === null) {
    return { tasks: [], hasStoredData: false, error: null }
  }

  try {
    const parsed: unknown = JSON.parse(storedTasks)
    if (!Array.isArray(parsed)) {
      throw new TypeError('Stored task data is not a valid task list.')
    }

    const tasks: Task[] = []
    for (const task of parsed) {
      if (!isTask(task)) {
        throw new TypeError('Stored task data contains an invalid task.')
      }
      tasks.push(task)
    }

    return { tasks, hasStoredData: true, error: null }
  } catch (error) {
    console.error('Failed to parse tasks from localStorage.', error)
    return { tasks: [], hasStoredData: true, error: 'invalid' }
  }
}

export function loadTasks(): Task[] {
  return readTaskStorage().tasks
}
