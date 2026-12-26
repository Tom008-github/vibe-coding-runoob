<script setup lang="ts">
import { computed, nextTick, reactive, ref, watch } from 'vue'
import type { Task, TaskPriority } from '../types/task'

const isOpen = defineModel<boolean>({ required: true })

const emit = defineEmits<{
  create: [task: Task]
}>()

const titleError = ref('')
const calendarOpen = ref(false)
const calendarMonth = ref(new Date())
const dialogElement = ref<HTMLElement | null>(null)
const titleInput = ref<HTMLInputElement | null>(null)
const datePickerButton = ref<HTMLButtonElement | null>(null)
let previouslyFocusedElement: HTMLElement | null = null
const form = reactive<{
  title: string
  description: string
  priority: TaskPriority
  dueDate: string
}>({
  title: '',
  description: '',
  priority: 'medium',
  dueDate: getDefaultDueDate(),
})

const weekdays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
const hourOptions = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, '0'))
const minuteOptions = Array.from({ length: 60 }, (_, minute) => String(minute).padStart(2, '0'))
const calendarTitle = computed(
  () => `${calendarMonth.value.getFullYear()}年${calendarMonth.value.getMonth() + 1}月`,
)
const selectedDate = computed(() => form.dueDate.slice(0, 10))
const selectedHour = computed({
  get: () => form.dueDate.slice(11, 13),
  set: (hour: string) => {
    form.dueDate = `${form.dueDate.slice(0, 11)}${hour}:${form.dueDate.slice(14, 16)}`
  },
})
const selectedMinute = computed({
  get: () => form.dueDate.slice(14, 16),
  set: (minute: string) => {
    form.dueDate = `${form.dueDate.slice(0, 14)}${minute}`
  },
})
const calendarDays = computed(() => {
  const year = calendarMonth.value.getFullYear()
  const month = calendarMonth.value.getMonth()
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(year, month, index - firstWeekday + 1)
    return {
      value: toLocalDateValue(date),
      label: date.getDate(),
      isCurrentMonth: date.getMonth() === month,
    }
  })
})

function padDatePart(value: number) {
  return String(value).padStart(2, '0')
}

function toLocalDateValue(date: Date) {
  return `${date.getFullYear()}-${padDatePart(date.getMonth() + 1)}-${padDatePart(date.getDate())}`
}

function toLocalDateTimeValue(date: Date) {
  return `${toLocalDateValue(date)}T${padDatePart(date.getHours())}:${padDatePart(date.getMinutes())}`
}

function getDefaultDueDate() {
  const endOfToday = new Date()
  endOfToday.setHours(23, 59, 0, 0)
  return toLocalDateTimeValue(endOfToday)
}

function formatDueDate(value: string) {
  const [date, time] = value.split('T')
  const [year, month, day] = date.split('-')
  return `${year}/${month}/${day} ${time}`
}

function formatAccessibleDate(value: string) {
  const [year, month, day] = value.split('-').map(Number)
  return `${year}年${month}月${day}日`
}

function isToday(value: string) {
  return value === toLocalDateValue(new Date())
}

function changeMonth(offset: number) {
  calendarMonth.value = new Date(
    calendarMonth.value.getFullYear(),
    calendarMonth.value.getMonth() + offset,
    1,
  )
}

function selectDate(value: string) {
  form.dueDate = `${value}${form.dueDate.slice(10)}`
  const [year, month] = value.split('-').map(Number)
  if (calendarMonth.value.getFullYear() !== year || calendarMonth.value.getMonth() !== month - 1) {
    calendarMonth.value = new Date(year, month - 1, 1)
  }
}

function selectToday() {
  const today = new Date()
  selectDate(toLocalDateValue(today))
  calendarMonth.value = new Date(today.getFullYear(), today.getMonth(), 1)
}

function resetForm() {
  form.title = ''
  form.description = ''
  form.priority = 'medium'
  form.dueDate = getDefaultDueDate()
  calendarMonth.value = new Date()
  calendarOpen.value = false
  titleError.value = ''
}

function closeModal() {
  isOpen.value = false
}

async function closeCalendar() {
  calendarOpen.value = false
  await nextTick()
  datePickerButton.value?.focus()
}

function trapFocus(event: KeyboardEvent) {
  const dialog = dialogElement.value
  if (!dialog) {
    return
  }

  const focusableElements = Array.from(
    dialog.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])',
    ),
  ).filter((element) => element.getClientRects().length > 0)

  if (focusableElements.length === 0) {
    event.preventDefault()
    dialog.focus()
    return
  }

  const firstElement = focusableElements[0]
  const lastElement = focusableElements[focusableElements.length - 1]

  if (!dialog.contains(document.activeElement)) {
    event.preventDefault()
    firstElement.focus()
  } else if (event.shiftKey && document.activeElement === firstElement) {
    event.preventDefault()
    lastElement.focus()
  } else if (!event.shiftKey && document.activeElement === lastElement) {
    event.preventDefault()
    firstElement.focus()
  }
}

function submitTask() {
  const title = form.title.trim()
  if (!title) {
    titleError.value = '标题不能为空'
    return
  }

  emit('create', {
    id: `sample-task-${crypto.randomUUID()}`,
    title,
    description: form.description.trim(),
    status: 'todo',
    priority: form.priority,
    dueDate: new Date(form.dueDate).toISOString(),
    createdAt: new Date().toISOString(),
  })
  closeModal()
}

watch(isOpen, async (open) => {
  if (open) {
    previouslyFocusedElement =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    resetForm()
    await nextTick()
    titleInput.value?.focus()
  } else {
    calendarOpen.value = false
    titleError.value = ''
    const elementToRestore = previouslyFocusedElement
    previouslyFocusedElement = null
    await nextTick()
    if (elementToRestore?.isConnected) {
      elementToRestore.focus()
    }
  }
})

function clearTitleError() {
  if (form.title.trim()) {
    titleError.value = ''
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="task-modal">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 sm:items-center sm:p-4"
        @click.self="closeModal"
        @keydown.esc.window="closeModal"
      >
      <section
        ref="dialogElement"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        tabindex="-1"
        class="task-modal-panel max-h-[90dvh] w-full overflow-y-auto rounded-t-2xl bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-xl dark:bg-slate-900 sm:max-h-[90vh] sm:max-w-lg sm:rounded-2xl sm:p-8"
        @keydown.tab="trapFocus"
      >
        <div class="mb-5 flex items-start justify-between gap-4 sm:mb-6">
          <div>
            <h2 id="task-modal-title" class="text-xl font-semibold text-slate-900 dark:text-slate-100">
              新建任务
            </h2>
            <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
              填写任务信息，稍后也可以继续编辑。
            </p>
          </div>
          <button
            type="button"
            aria-label="关闭弹窗"
            class="flex size-11 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            @click="closeModal"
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

        <form class="space-y-4 sm:space-y-5" @submit.prevent="submitTask">
          <div>
            <label for="task-title" class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              标题 <span class="text-red-500">*</span>
            </label>
            <input
              id="task-title"
              ref="titleInput"
              v-model="form.title"
              type="text"
              autocomplete="off"
              :aria-invalid="Boolean(titleError)"
              :aria-describedby="titleError ? 'task-title-error' : undefined"
              class="min-h-11 w-full rounded-lg border bg-white px-3.5 py-2.5 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
              :class="
                titleError
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-100 dark:border-red-500 dark:focus:ring-red-950'
                  : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100 dark:border-slate-700 dark:focus:ring-indigo-950'
              "
              placeholder="例如：完成项目首页"
              @input="clearTitleError"
            />
            <p v-if="titleError" id="task-title-error" class="mt-1.5 text-sm text-red-600 dark:text-red-400">
              {{ titleError }}
            </p>
          </div>

          <div>
            <label for="task-description" class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              描述 <span class="font-normal text-slate-400 dark:text-slate-500">（选填）</span>
            </label>
            <textarea
              id="task-description"
              v-model="form.description"
              rows="3"
              class="min-h-11 w-full resize-y rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-indigo-950"
              placeholder="补充任务的相关说明"
            ></textarea>
          </div>

          <div>
            <label for="task-priority" class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              优先级
            </label>
            <select
              id="task-priority"
              v-model="form.priority"
              class="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-indigo-950"
            >
              <option value="low">低优先级</option>
              <option value="medium">中优先级</option>
              <option value="high">高优先级</option>
            </select>
          </div>

          <div>
            <label for="task-due-date" class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              截止日期和时间 <span class="text-red-500">*</span>
            </label>
            <div class="relative">
              <button
                id="task-due-date"
                ref="datePickerButton"
                type="button"
                aria-haspopup="dialog"
                :aria-expanded="calendarOpen"
                class="flex min-h-11 w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-left text-base text-slate-900 outline-none transition hover:border-indigo-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-indigo-950"
                @click="calendarOpen = !calendarOpen"
              >
                <span>{{ formatDueDate(form.dueDate) }}</span>
                <svg viewBox="0 0 20 20" fill="none" class="size-5 text-slate-400 dark:text-slate-500" aria-hidden="true">
                  <rect
                    x="3"
                    y="5"
                    width="14"
                    height="12"
                    rx="2"
                    stroke="currentColor"
                    stroke-width="1.5"
                  />
                  <path
                    d="M6 3v4M14 3v4M3 9h14"
                    stroke="currentColor"
                    stroke-width="1.5"
                    stroke-linecap="round"
                  />
                </svg>
              </button>

              <div
                v-if="calendarOpen"
                role="dialog"
                aria-label="选择截止日期和时间"
                class="relative left-1/2 mt-2 w-[calc(100vw-2rem)] max-w-none -translate-x-1/2 rounded-xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-900 sm:absolute sm:left-0 sm:mt-2 sm:w-full sm:translate-x-0 sm:p-4"
              >
                <div class="mb-3 flex items-center justify-between">
                  <button
                    type="button"
                    aria-label="上个月"
                    class="flex size-11 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-300 dark:hover:bg-slate-800"
                    @click="changeMonth(-1)"
                  >
                    <span aria-hidden="true">‹</span>
                  </button>
                  <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {{ calendarTitle }}
                  </p>
                  <button
                    type="button"
                    aria-label="下个月"
                    class="flex size-11 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-300 dark:hover:bg-slate-800"
                    @click="changeMonth(1)"
                  >
                    <span aria-hidden="true">›</span>
                  </button>
                </div>

                <div class="grid grid-cols-7 gap-px text-center">
                  <span
                    v-for="weekday in weekdays"
                    :key="weekday"
                    class="py-1 text-[11px] font-medium text-slate-400 dark:text-slate-500"
                  >
                    {{ weekday }}
                  </span>
                  <button
                    v-for="day in calendarDays"
                    :key="day.value"
                    type="button"
                    :aria-label="formatAccessibleDate(day.value)"
                    :aria-pressed="selectedDate === day.value"
                    class="aspect-square min-h-11 w-full rounded-lg text-xs transition focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    :class="[
                      day.isCurrentMonth ? 'text-slate-700' : 'text-slate-300',
                      selectedDate === day.value
                        ? 'bg-indigo-600 font-semibold text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600'
                        : 'hover:bg-indigo-50 dark:hover:bg-indigo-950',
                      day.isCurrentMonth && selectedDate !== day.value
                        ? 'dark:text-slate-200'
                        : !day.isCurrentMonth
                          ? 'dark:text-slate-600'
                          : '',
                      isToday(day.value) && selectedDate !== day.value
                        ? 'font-semibold ring-1 ring-inset ring-indigo-300 dark:ring-indigo-700'
                        : '',
                    ]"
                    @click="selectDate(day.value)"
                  >
                    {{ day.label }}
                  </button>
                </div>

                <div class="mt-4 border-t border-slate-100 pt-4 dark:border-slate-700">
                  <p class="mb-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                    时间（24小时制）
                  </p>
                  <div class="grid grid-cols-2 gap-3">
                    <label class="text-xs text-slate-500 dark:text-slate-400">
                      小时
                      <select
                        v-model="selectedHour"
                        class="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-base text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-indigo-950"
                      >
                        <option v-for="hour in hourOptions" :key="hour" :value="hour">
                          {{ hour }}
                        </option>
                      </select>
                    </label>
                    <label class="text-xs text-slate-500 dark:text-slate-400">
                      分钟
                      <select
                        v-model="selectedMinute"
                        class="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-base text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-indigo-950"
                      >
                        <option v-for="minute in minuteOptions" :key="minute" :value="minute">
                          {{ minute }}
                        </option>
                      </select>
                    </label>
                  </div>
                </div>

                <div class="mt-4 flex justify-between border-t border-slate-100 pt-3 dark:border-slate-700">
                  <button
                    type="button"
                    class="min-h-11 rounded-lg px-3 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-indigo-300 dark:hover:bg-indigo-950"
                    @click="selectToday"
                  >
                    今天
                  </button>
                  <button
                    type="button"
                    class="min-h-11 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                    @click="closeCalendar"
                  >
                    完成
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="flex justify-end gap-3 pt-2">
            <button
              type="button"
              class="min-h-11 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-300 dark:hover:bg-slate-800"
              @click="closeModal"
            >
              取消
            </button>
            <button
              type="submit"
              class="min-h-11 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              创建任务
            </button>
          </div>
        </form>
      </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.task-modal-enter-active,
.task-modal-leave-active {
  transition: opacity 200ms ease;
}

.task-modal-enter-active .task-modal-panel,
.task-modal-leave-active .task-modal-panel {
  transition: transform 250ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

.task-modal-enter-from,
.task-modal-leave-to {
  opacity: 0;
}

.task-modal-enter-from .task-modal-panel,
.task-modal-leave-to .task-modal-panel {
  transform: translateY(100%);
}

@media (min-width: 640px) {
  .task-modal-enter-from .task-modal-panel,
  .task-modal-leave-to .task-modal-panel {
    transform: translateY(0.75rem) scale(0.98);
  }
}

@media (prefers-reduced-motion: reduce) {
  .task-modal-enter-active,
  .task-modal-leave-active,
  .task-modal-enter-active .task-modal-panel,
  .task-modal-leave-active .task-modal-panel {
    transition-duration: 1ms;
  }
}
</style>
