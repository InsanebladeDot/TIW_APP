<script setup>
import { ref, watch } from 'vue'
import { DEVICE_TEMPLATES, KIND_LABEL } from '@/data/deviceCatalog'

const props = defineProps({
  open: { type: Boolean, default: false },
})

const emit = defineEmits(['close', 'confirm'])

const mode = ref('multi')
const selectedMulti = ref([])
const selectedSingle = ref('')

const grouped = DEVICE_TEMPLATES.reduce((acc, t) => {
  if (!acc[t.category]) acc[t.category] = []
  acc[t.category].push(t)
  return acc
}, {})

watch(
  () => props.open,
  (v) => {
    if (v) {
      selectedMulti.value = []
      selectedSingle.value = ''
    }
  },
)

function toggleTpl(id) {
  const i = selectedMulti.value.indexOf(id)
  if (i >= 0) selectedMulti.value.splice(i, 1)
  else selectedMulti.value.push(id)
}

function isChecked(id) {
  return selectedMulti.value.includes(id)
}

function confirm() {
  if (mode.value === 'single') {
    if (!selectedSingle.value) return
    emit('confirm', { mode: 'single', templateIds: [selectedSingle.value] })
  } else {
    if (!selectedMulti.value.length) return
    emit('confirm', { mode: 'multi', templateIds: [...selectedMulti.value] })
  }
  emit('close')
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      @click.self="$emit('close')"
    >
      <div
        class="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-pink-100 max-h-[90vh] flex flex-col"
        @click.stop
      >
        <h3 class="text-lg font-bold text-slate-800 mb-1">添加更多设备</h3>
        <p class="text-xs text-slate-500 mb-4">
          支持 14 种常见元器件；批量添加默认 MQTT 直连，可在注册页配置阿里云/腾讯云等。
        </p>

        <div class="flex gap-2 mb-4 p-1 bg-pink-50 rounded-xl shrink-0">
          <button
            type="button"
            class="flex-1 py-2 rounded-lg text-sm font-semibold transition-colors"
            :class="mode === 'multi' ? 'bg-white text-pink-600 shadow-sm' : 'text-slate-500'"
            @click="mode = 'multi'"
          >
            多选批量
          </button>
          <button
            type="button"
            class="flex-1 py-2 rounded-lg text-sm font-semibold transition-colors"
            :class="mode === 'single' ? 'bg-white text-pink-600 shadow-sm' : 'text-slate-500'"
            @click="mode = 'single'"
          >
            单选
          </button>
        </div>

        <div class="space-y-4 overflow-y-auto flex-1 pr-1">
          <section v-for="(tpls, cat) in grouped" :key="cat">
            <h4 class="text-[10px] font-bold text-pink-400 uppercase tracking-wider mb-2">
              {{ cat }}
            </h4>
            <div class="space-y-1.5">
              <template v-if="mode === 'multi'">
                <label
                  v-for="tpl in tpls"
                  :key="tpl.templateId"
                  class="flex items-center gap-3 p-2.5 rounded-xl border border-slate-100 hover:bg-pink-50/50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    class="rounded border-pink-300 text-pink-500 focus:ring-pink-400"
                    :checked="isChecked(tpl.templateId)"
                    @change="toggleTpl(tpl.templateId)"
                  />
                  <div class="flex-1 min-w-0">
                    <div class="font-medium text-slate-800 text-sm">
                      {{ KIND_LABEL[tpl.kind] }} · {{ tpl.defaultName }}
                    </div>
                    <div class="text-[11px] text-slate-500">{{ tpl.component }}</div>
                  </div>
                </label>
              </template>
              <template v-else>
                <label
                  v-for="tpl in tpls"
                  :key="'s-' + tpl.templateId"
                  class="flex items-center gap-3 p-2.5 rounded-xl border border-slate-100 hover:bg-pink-50/50 cursor-pointer"
                >
                  <input
                    v-model="selectedSingle"
                    type="radio"
                    name="tpl-single"
                    class="text-pink-500 focus:ring-pink-400"
                    :value="tpl.templateId"
                  />
                  <div class="flex-1 min-w-0">
                    <div class="font-medium text-slate-800 text-sm">
                      {{ KIND_LABEL[tpl.kind] }} · {{ tpl.defaultName }}
                    </div>
                    <div class="text-[11px] text-slate-500">{{ tpl.component }}</div>
                  </div>
                </label>
              </template>
            </div>
          </section>
        </div>

        <div class="flex justify-end gap-2 mt-6 shrink-0">
          <button
            type="button"
            class="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100"
            @click="$emit('close')"
          >
            取消
          </button>
          <button
            type="button"
            class="px-5 py-2 rounded-xl text-sm font-semibold bg-pink-500 text-white hover:bg-pink-600"
            @click="confirm"
          >
            添加
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
