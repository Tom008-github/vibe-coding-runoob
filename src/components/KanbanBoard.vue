<script setup lang="ts">
import { computed } from 'vue'
import TaskCard from './TaskCard.vue'
import type { Task, TaskStatus } from '../types/task'

const props = defineProps<{
  tasks: Task[]
}>()

const emit = defineEmits<{
  toggle: [taskId: string]
  delete: [taskId: string]
  statusChange: [taskId: string, status: TaskStatus]
}>()

const columns: Array<{ status: TaskStatus; title: string; accent: string }> = [
  { status: 'todo', title: '待办', accent: 'border-indigo-400' },
  { status: 'in-progress', title: '进行中', accent: 'border-amber-400' },
  { status: 'done', title: '已完成', accent: 'border-emerald-400' },
]

const tasksByStatus = computed(() => {
  const grouped: Record<TaskStatus, Task[]> = {
    todo: [],
    'in-progress': [],
    done: [],
  }

  for (const task of props.tasks) {
    grouped[task.status].push(task)
  }

  return grouped
})

function startDrag(event: DragEvent, taskId: string) {
  if (!event.dataTransfer) {
    return
  }

  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData('text/plain', taskId)
}

function allowDrop(event: DragEvent) {
  event.preventDefault()
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'move'
  }
}

function dropTask(event: DragEvent, status: TaskStatus) {
  event.preventDefault()
  const taskId = event.dataTransfer?.getData('text/plain')
  if (!taskId) {
    return
  }

  const task = props.tasks.find((item) => item.id === taskId)
  if (task && task.status !== status) {
    emit('statusChange', taskId, status)
  }
}
</script>

<template>
  <div class="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3 lg:gap-6">
    <section
      v-for="column in columns"
      :key="column.status"
      class="overflow-hidden rounded-2xl border border-slate-200 border-t-4 bg-slate-100/70 dark:border-slate-700 dark:bg-slate-900/70"
      :class="column.accent"
      :aria-label="`${column.title}任务`"
    >
      <div class="flex items-center justify-between px-4 py-4">
        <h3 class="text-sm font-semibold text-slate-800 dark:text-slate-200">{{ column.title }}</h3>
        <span
          class="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-slate-500 ring-1 ring-inset ring-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:ring-slate-700"
        >
          {{ tasksByStatus[column.status].length }}
        </span>
      </div>

      <ul
        class="min-h-64 space-y-3 px-3 pb-3"
        @dragover="allowDrop"
        @drop="dropTask($event, column.status)"
      >
        <TaskCard
          v-for="task in tasksByStatus[column.status]"
          :key="task.id"
          :task="task"
          draggable="true"
          class="cursor-grab active:cursor-grabbing"
          @dragstart="startDrag($event, task.id)"
          @toggle="emit('toggle', $event)"
          @delete="emit('delete', $event)"
        />
        <li
          v-if="tasksByStatus[column.status].length === 0"
          class="rounded-xl border border-dashed border-slate-300 px-3 py-8 text-center text-xs text-slate-400 dark:border-slate-700 dark:text-slate-500"
        >
          拖放任务到此处
        </li>
      </ul>
    </section>
  </div>
</template>
