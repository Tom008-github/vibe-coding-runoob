<script setup lang="ts">
import type { Task } from '../types/task'

const props = defineProps<{
  task: Task
}>()

const emit = defineEmits<{
  toggle: [taskId: string]
  delete: [taskId: string]
}>()

const priorityLabels = {
  low: '低优先级',
  medium: '中优先级',
  high: '高优先级',
}

const priorityBorderClasses = {
  low: 'border-l-green-500',
  medium: 'border-l-yellow-500',
  high: 'border-l-red-500',
}

function formatDueDate(dueDate: string) {
  if (!dueDate.includes('T')) {
    return dueDate
  }

  const date = new Date(dueDate)
  if (Number.isNaN(date.getTime())) {
    return dueDate
  }

  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date)
}
</script>

<template>
  <li
    class="rounded-2xl border border-l-4 border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:scale-[1.02] hover:border-indigo-200 hover:shadow-md dark:border-slate-700 dark:bg-slate-800 dark:hover:border-indigo-500 sm:p-6"
    :class="priorityBorderClasses[props.task.priority]"
  >
    <div class="flex items-start gap-4">
      <label class="flex min-h-11 min-w-11 shrink-0 cursor-pointer items-start justify-center">
        <input
          type="checkbox"
          :checked="props.task.status === 'done'"
          :aria-label="`标记「${props.task.title}」为完成`"
          class="mt-2 size-5 cursor-pointer rounded border-slate-300 accent-indigo-600 focus:ring-2 focus:ring-indigo-500 dark:border-slate-600"
          @change="emit('toggle', props.task.id)"
        />
      </label>

      <div class="min-w-0 flex-1">
        <h3
          class="break-words text-base font-semibold text-slate-800 dark:text-slate-100"
          :class="{
            'text-slate-400 line-through dark:text-slate-500': props.task.status === 'done',
          }"
        >
          {{ props.task.title }}
        </h3>
        <p class="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
          {{ props.task.description }}
        </p>
        <div class="mt-4 flex flex-wrap items-center gap-3 text-xs">
          <span
            class="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-600 dark:bg-slate-700 dark:text-slate-200"
          >
            {{ priorityLabels[props.task.priority] }}
          </span>
          <span v-if="props.task.dueDate" class="text-slate-500 dark:text-slate-400">
            截止 {{ formatDueDate(props.task.dueDate) }}
          </span>
        </div>
      </div>

      <button
        type="button"
        :aria-label="`删除「${props.task.title}」`"
        class="flex size-11 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-500 dark:hover:bg-red-950 dark:hover:text-red-300"
        @click="emit('delete', props.task.id)"
      >
        <svg viewBox="0 0 20 20" fill="none" class="size-5" aria-hidden="true">
          <path
            d="m6 6 8 8M14 6l-8 8"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
          />
        </svg>
      </button>
    </div>
  </li>
</template>
