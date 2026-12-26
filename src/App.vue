<script setup lang="ts">
import { computed, ref } from 'vue'
import KanbanBoard from './components/KanbanBoard.vue'
import TaskModal from './components/TaskModal.vue'
import TaskList from './components/TaskList.vue'
import ThemeToggle from './components/ThemeToggle.vue'
import type { TaskStatus } from './types/task'
import { addTask, deleteTask, taskStore, updateTask } from './stores/taskStore'

const isTaskModalOpen = ref(false)
const isMobileMenuOpen = ref(false)
const activeView = ref<'list' | 'kanban'>('list')

const completedCount = computed(
  () => taskStore.tasks.filter((task) => task.status === 'done').length,
)

function toggleTask(taskId: string) {
  const task = taskStore.tasks.find((item) => item.id === taskId)
  if (task) {
    updateTask({ ...task, status: task.status === 'done' ? 'todo' : 'done' })
  }
}

function changeTaskStatus(taskId: string, status: TaskStatus) {
  const task = taskStore.tasks.find((item) => item.id === taskId)
  if (task && task.status !== status) {
    updateTask({ ...task, status })
  }
}
</script>

<template>
  <div
    class="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100"
  >
    <header class="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <nav class="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-8 sm:py-4">
        <a href="#" class="flex items-center gap-2 text-base font-semibold tracking-tight sm:gap-3 sm:text-lg">
          <span class="flex size-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <svg viewBox="0 0 24 24" fill="none" class="size-5" aria-hidden="true">
              <path
                d="m5 12 4 4L19 6"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </span>
          Vibe Coding Runoob
        </a>
        <div class="flex items-center gap-2 sm:gap-4">
          <span class="hidden text-sm text-slate-500 sm:block dark:text-slate-400">
            让每件事都有条理
          </span>
          <ThemeToggle />
          <button
            type="button"
            class="flex size-11 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-300 dark:hover:bg-slate-800 sm:hidden"
            :aria-label="isMobileMenuOpen ? '关闭菜单' : '打开菜单'"
            :aria-expanded="isMobileMenuOpen"
            aria-controls="mobile-navigation"
            @click="isMobileMenuOpen = !isMobileMenuOpen"
          >
            <svg
              v-if="!isMobileMenuOpen"
              viewBox="0 0 24 24"
              fill="none"
              class="size-6"
              aria-hidden="true"
            >
              <path
                d="M4 6h16M4 12h16M4 18h16"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
              />
            </svg>
            <svg v-else viewBox="0 0 24 24" fill="none" class="size-6" aria-hidden="true">
              <path
                d="m6 6 12 12M18 6 6 18"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
              />
            </svg>
          </button>
        </div>
      </nav>
      <div
        v-if="isMobileMenuOpen"
        id="mobile-navigation"
        class="border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900 sm:hidden"
      >
        <div class="mx-auto flex max-w-5xl flex-col gap-2">
          <button
            type="button"
            class="min-h-11 rounded-lg px-3 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            @click="activeView = 'list'; isMobileMenuOpen = false"
          >
            列表视图
          </button>
          <button
            type="button"
            class="min-h-11 rounded-lg px-3 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            @click="activeView = 'kanban'; isMobileMenuOpen = false"
          >
            看板视图
          </button>
          <button
            type="button"
            class="min-h-11 rounded-lg px-3 text-left text-sm font-medium text-indigo-700 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-950"
            @click="isTaskModalOpen = true; isMobileMenuOpen = false"
          >
            + 新建任务
          </button>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <section class="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p class="mb-2 text-sm font-medium text-indigo-600">任务空间</p>
          <h1 class="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
            我的任务
          </h1>
          <p class="mt-2 text-slate-500 dark:text-slate-400">把想法变成一步步完成的事情。</p>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <button
            type="button"
            class="inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950"
            @click="isTaskModalOpen = true"
          >
            <span aria-hidden="true">+</span>
            新建任务
          </button>
          <TaskModal v-model="isTaskModalOpen" @create="addTask" />
          <div class="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p class="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
              任务进度
            </p>
            <p class="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-200">
              <span class="text-indigo-600 dark:text-indigo-400">{{ completedCount }}</span>
              / {{ taskStore.tasks.length }} 项已完成
            </p>
          </div>
        </div>
      </section>

      <div
        v-if="taskStore.persistenceError"
        role="alert"
        aria-live="polite"
        class="mb-6 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
      >
        {{ taskStore.persistenceError }}
      </div>

      <section aria-labelledby="task-list-title">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <h2 id="task-list-title" class="text-base font-semibold text-slate-800 dark:text-slate-200">
              所有任务
            </h2>
            <span class="text-sm text-slate-500 dark:text-slate-400">
              {{ taskStore.tasks.length }} 项
            </span>
          </div>
          <div
            role="tablist"
            aria-label="任务视图"
            class="inline-flex rounded-lg bg-white p-1 ring-1 ring-inset ring-slate-200 dark:bg-slate-900 dark:ring-slate-700"
          >
            <button
              type="button"
              role="tab"
              :aria-selected="activeView === 'list'"
              class="min-h-11 min-w-11 rounded-md px-3 py-1.5 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-900"
              :class="
                activeView === 'list'
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                  : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
              "
              @click="activeView = 'list'"
            >
              列表
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="activeView === 'kanban'"
              class="min-h-11 min-w-11 rounded-md px-3 py-1.5 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-900"
              :class="
                activeView === 'kanban'
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                  : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
              "
              @click="activeView = 'kanban'"
            >
              看板
            </button>
          </div>
        </div>

        <TaskList
          v-if="activeView === 'list'"
          :tasks="taskStore.tasks"
          @toggle="toggleTask"
          @delete="deleteTask"
        />
        <KanbanBoard
          v-else
          :tasks="taskStore.tasks"
          @toggle="toggleTask"
          @delete="deleteTask"
          @status-change="changeTaskStatus"
        />
      </section>
    </main>
  </div>
</template>
