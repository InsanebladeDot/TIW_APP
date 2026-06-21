<!-- 交互与 ai-galgame-voice model_Select 一致：可搜、可下拉、可选中；泛用 props，不依赖外部 store -->
<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  /** { id, name, description?, group? } */
  options: { type: Array, default: () => [] },
  label: { type: String, default: '' },
  searchPlaceholder: { type: String, default: '搜索或输入…' },
  emptyText: { type: String, default: '无匹配项' },
  /** 主色：pink 贴近本项目 */
  accent: { type: String, default: 'pink' },
})

const emit = defineEmits(['update:modelValue'])

const rootRef = ref(null)
const isOpen = ref(false)
const searchQuery = ref(props.modelValue || '')

watch(
  () => props.modelValue,
  (v) => {
    const selected = props.options.find((o) => o.id === v)
    searchQuery.value = selected ? selected.name : v || ''
  },
  { immediate: true },
)

const accentRing = computed(() =>
  props.accent === 'pink'
    ? 'focus:ring-2 focus:border-pink-400 focus:ring-pink-100'
    : 'focus:ring-2 focus:border-purple-400 focus:ring-purple-100',
)
const accentHover = computed(() =>
  props.accent === 'pink'
    ? 'hover:bg-pink-50 hover:text-pink-700'
    : 'hover:bg-purple-50 hover:text-purple-700',
)
const accentActive = computed(() =>
  props.accent === 'pink'
    ? 'bg-pink-50 border-l-4 border-pink-500 text-pink-700'
    : 'bg-purple-50 border-l-4 border-purple-500 text-purple-700',
)

const filteredGrouped = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  /** @type {Record<string, typeof props.options>} */
  const groups = {}
  for (const opt of props.options) {
    const g = opt.group || '其他'
    const hit =
      !q ||
      (opt.name && opt.name.toLowerCase().includes(q)) ||
      (opt.description && String(opt.description).toLowerCase().includes(q)) ||
      (opt.id && String(opt.id).toLowerCase().includes(q))
    if (!hit) continue
    if (!groups[g]) groups[g] = []
    groups[g].push(opt)
  }
  return groups
})

function toggleDropdown() {
  isOpen.value = !isOpen.value
}

function selectOption(opt) {
  emit('update:modelValue', opt.id)
  searchQuery.value = opt.name
  isOpen.value = false
}

/** 使用当前输入作为自定义值（如自定义 URL） */
function useCustomValue() {
  const raw = searchQuery.value.trim()
  emit('update:modelValue', raw)
  isOpen.value = false
}

function onDocClick(e) {
  const el = rootRef.value
  if (el && !el.contains(e.target)) isOpen.value = false
}

onMounted(() => document.addEventListener('click', onDocClick))
onUnmounted(() => document.removeEventListener('click', onDocClick))
</script>

<template>
  <div ref="rootRef" class="space-y-1">
    <label
      v-if="label"
      class="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="10"
        height="10"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        class="shrink-0"
        aria-hidden="true"
      >
        <line x1="22" x2="2" y1="12" y2="12" />
        <path
          d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"
        />
        <line x1="6" x2="6.01" y1="16" y2="16" />
        <line x1="10" x2="10.01" y1="16" y2="16" />
      </svg>
      {{ label }}
    </label>

    <div class="relative">
      <div class="relative">
        <input
          v-model="searchQuery"
          type="text"
          :placeholder="searchPlaceholder"
          class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-700 outline-none transition-all pr-10"
          :class="accentRing"
          @click="toggleDropdown"
        />
        <button
          type="button"
          class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
          :aria-expanded="isOpen"
          aria-label="展开选项"
          @click.stop="toggleDropdown"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-4 w-4"
            viewBox="0 0 20 20"
            fill="currentColor"
            :class="{ 'rotate-180': isOpen }"
          >
            <path
              fill-rule="evenodd"
              d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
              clip-rule="evenodd"
            />
          </svg>
        </button>
      </div>

      <div
        v-if="isOpen"
        class="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-96 overflow-y-auto py-1 select-dropdown"
        @click.stop
      >
        <template v-for="(group, groupName) in filteredGrouped" :key="String(groupName)">
          <div
            v-if="group.length"
            class="px-3 py-2 border-b border-slate-100 last:border-b-0"
          >
            <div class="text-xs font-semibold text-slate-500 mb-1">
              {{ groupName }}
            </div>
            <div class="space-y-1">
              <button
                v-for="opt in group"
                :key="opt.id"
                type="button"
                class="w-full text-left px-4 py-2.5 rounded-lg text-sm transition-all focus:outline-none"
                :class="[
                  accentHover,
                  modelValue === opt.id ? accentActive : '',
                ]"
                @click="selectOption(opt)"
              >
                <div class="font-medium">{{ opt.name }}</div>
                <div
                  v-if="opt.description"
                  class="text-xs text-slate-500 mt-0.5"
                >
                  {{ opt.description }}
                </div>
              </button>
            </div>
          </div>
        </template>

        <div
          v-if="!Object.keys(filteredGrouped).length"
          class="px-4 py-6 text-center text-slate-500 text-sm"
        >
          {{ emptyText }}「{{ searchQuery }}」
        </div>

        <div class="border-t border-slate-100 mt-1 pt-2 px-3">
          <button
            type="button"
            class="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors"
            @click="useCustomValue"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 6v6m0 0v6m0-6h6m-6 0H6"
              />
            </svg>
            <span>使用当前输入作为自定义值</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.select-dropdown::-webkit-scrollbar {
  width: 8px;
}
.select-dropdown::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}
.select-dropdown::-webkit-scrollbar-thumb {
  background: #c5c5c5;
  border-radius: 4px;
}
.select-dropdown::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
