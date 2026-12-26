import { reactive, watch } from 'vue'
import type { Task } from '../types/task'
import { readTaskStorage, saveTasks } from '../utils/storage'

const sampleTasks: Task[] = [
  {
    id: 'sample-task-1',
    title: '整理本周的待办事项',
    description: '列出本周需要完成的任务，并安排优先级。',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-12-29T18:00:00.000Z',
    createdAt: '2026-12-24T09:00:00.000Z',
  },
  {
    id: 'sample-task-2',
    title: '完成任务管理页面',
    description: '实现任务列表和状态筛选功能。',
    status: 'in-progress',
    priority: 'medium',
    dueDate: '2026-12-30T12:00:00.000Z',
    createdAt: '2026-12-25T09:00:00.000Z',
  },
  {
    id: 'sample-task-3',
    title: '检查项目构建流程',
    description: '确认开发版本和生产版本都能正常构建。',
    status: 'done',
    priority: 'low',
    dueDate: '2026-12-31T09:00:00.000Z',
    createdAt: '2026-12-26T09:00:00.000Z',
  },
]

const loadedStorage = readTaskStorage()
const isFirstUse = !loadedStorage.hasStoredData
const initialTasks = loadedStorage.tasks.length
  ? loadedStorage.tasks
  : isFirstUse
    ? [...sampleTasks]
    : []

export const taskStore = reactive({
  tasks: initialTasks,
  persistenceError:
    loadedStorage.error === 'invalid'
      ? '本地任务数据格式无效，旧数据未加载。'
      : loadedStorage.error === 'unavailable'
        ? '无法读取本地存储，任务在刷新后可能丢失。'
        : null as string | null,
})

let saveTimer: ReturnType<typeof setTimeout> | undefined

function persistTasks() {
  try {
    saveTasks(taskStore.tasks)
    taskStore.persistenceError = null
  } catch (error) {
    console.error('Failed to save tasks to localStorage.', error)
    taskStore.persistenceError = '保存任务失败，当前更改可能不会保留。'
  }
}

function queueTaskSave() {
  if (saveTimer) {
    clearTimeout(saveTimer)
  }

  saveTimer = setTimeout(() => {
    saveTimer = undefined
    persistTasks()
  }, 200)
}

function flushPendingSave() {
  if (!saveTimer) {
    return
  }

  clearTimeout(saveTimer)
  saveTimer = undefined
  persistTasks()
}

watch(
  () => taskStore.tasks,
  queueTaskSave,
  { deep: true },
)

if (isFirstUse && !loadedStorage.error) {
  persistTasks()
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', flushPendingSave)
}

export function addTask(task: Task) {
  taskStore.tasks.unshift(task)
}

export function updateTask(updatedTask: Task) {
  const taskIndex = taskStore.tasks.findIndex((task) => task.id === updatedTask.id)
  if (taskIndex !== -1) {
    taskStore.tasks[taskIndex] = updatedTask
  }
}

export function deleteTask(taskId: string) {
  const taskIndex = taskStore.tasks.findIndex((task) => task.id === taskId)
  if (taskIndex !== -1) {
    taskStore.tasks.splice(taskIndex, 1)
  }
}
