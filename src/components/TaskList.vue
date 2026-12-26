<script setup lang="ts">
import { computed, ref } from 'vue'
import TaskCard from './TaskCard.vue'
import type { Task, TaskStatus } from '../types/task'

const props = defineProps<{
  tasks: Task[]
}>()

const emit = defineEmits<{
  toggle: [taskId: string]
  delete: [taskId: string]
}>()

const filters: Array<{ label: string; value: TaskStatus | 'all' }> = [
  { label: '全部', value: 'all' },
  { label: '待办', value: 'todo' },
  { label: '进行中', value: 'in-progress' },
  { label: '完成', value: 'done' },
]

const sortOptions: Array<{ label: string; value: 'desc' | 'asc' }> = [
  { label: '最新优先', value: 'desc' },
  { label: '最旧优先', value: 'asc' },
]

const selectedFilter = ref<TaskStatus | 'all'>('all')
const sortOrder = ref<'desc' | 'asc'>('desc')

const visibleTasks = computed(() => {
  const filter = selectedFilter.value
  const filteredTasks =
    filter === 'all' ? props.tasks : props.tasks.filter((task) => task.status === filter)

  return filteredTasks
    .map((task) => ({
      task,
      createdAt: Date.parse(task.createdAt) || 0,
    }))
    .sort((first, second) =>
      sortOrder.value === 'desc'
        ? second.createdAt - first.createdAt
        : first.createdAt - second.createdAt,
    )
    .map(({ task }) => task)
})
</script>

<template>
  <div>
    <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap gap-2" aria-label="按任务状态筛选">
        <button
          v-for="filter in filters"
          :key="filter.value"
          type="button"
          :aria-pressed="selectedFilter === filter.value"
          class="min-h-11 rounded-lg px-3.5 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950"
          :class="
            selectedFilter === filter.value
              ? 'bg-indigo-600 text-white shadow-sm dark:bg-indigo-500'
              : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800'
          "
          @click="selectedFilter = filter.value"
        >
          {{ filter.label }}
        </button>
      </div>

      <div
        class="flex items-center gap-1 rounded-lg bg-white p-1 ring-1 ring-inset ring-slate-200 dark:bg-slate-900 dark:ring-slate-700"
        aria-label="按创建时间排序"
      >
        <button
          v-for="option in sortOptions"
          :key="option.value"
          type="button"
          :aria-pressed="sortOrder === option.value"
          class="min-h-11 rounded-md px-2.5 py-1.5 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 dark:focus:ring-offset-slate-900"
          :class="
            sortOrder === option.value
              ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
              : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
          "
          @click="sortOrder = option.value"
        >
          {{ option.label }}
        </button>
      </div>
    </div>

    <ul v-if="visibleTasks.length > 0" class="space-y-3">
      <TaskCard
        v-for="task in visibleTasks"
        :key="task.id"
        :task="task"
        @toggle="emit('toggle', $event)"
        @delete="emit('delete', $event)"
      />
    </ul>

    <div
      v-else
      class="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900"
    >
      <p v-if="props.tasks.length === 0" class="text-sm text-slate-500 dark:text-slate-400">
        还没有任务，点击下方按钮创建第一个吧
      </p>
      <p v-else class="text-sm text-slate-500 dark:text-slate-400">当前筛选下没有任务</p>
    </div>
  </div>
</template>
