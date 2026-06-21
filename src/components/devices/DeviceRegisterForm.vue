<script setup>
import { ref, computed, watch } from 'vue'
import {
  DEVICE_TEMPLATES,
  CLOUD_PROVIDERS,
  KIND_LABEL,
  getCloudProvider,
} from '@/data/deviceCatalog'
import SearchableSelect from '@/components/ui/SearchableSelect.vue'

const emit = defineEmits(['submit'])

const MQTT_TOPIC_RE = /^[a-zA-Z0-9][-a-zA-Z0-9._/]{0,127}$/

const regName = ref('')
const regKind = ref('led')
const regNote = ref('')
const cloudProvider = ref('mqtt')
const cloudConfig = ref({})

const regLedMode = ref('switch')
const regServoGear = ref(1)
const regServoDirection = ref('cw')

const REG_KIND_OPTIONS = computed(() =>
  DEVICE_TEMPLATES.map((t) => ({
    id: t.kind,
    name: `${KIND_LABEL[t.kind] || t.kind} · ${t.component}`,
    description: t.category,
    group: t.category,
  })),
)

const activeCloud = computed(() => getCloudProvider(cloudProvider.value))

const showLedOptions = computed(() => regKind.value === 'led')
const showServoOptions = computed(() => regKind.value === 'servo')
const showSensorHint = computed(() => regKind.value === 'sensor')

watch(cloudProvider, () => {
  cloudConfig.value = {}
})

function submit() {
  if (!regName.value.trim()) return

  const cfg = { ...cloudConfig.value }
  if (cloudProvider.value === 'mqtt' && cfg.topic && !MQTT_TOPIC_RE.test(cfg.topic.trim())) {
    alert('MQTT 主题格式无效，示例：home/led')
    return
  }

  const tpl = DEVICE_TEMPLATES.find((x) => x.kind === regKind.value)
  emit('submit', {
    name: regName.value,
    kind: regKind.value,
    component: regNote.value.trim() || tpl?.component || '',
    cloudProvider: cloudProvider.value,
    cloudConfig: cfg,
    remoteDeviceId: cloudProvider.value === 'mqtt' ? cfg.topic?.trim() || null : null,
    ledMode: regLedMode.value,
    servoGear: regServoGear.value,
    servoDirection: regServoDirection.value,
  })

  regName.value = ''
  regNote.value = ''
  cloudConfig.value = {}
  regLedMode.value = 'switch'
  regServoGear.value = 1
  regServoDirection.value = 'cw'
}
</script>

<template>
  <div class="rounded-2xl bg-white border border-pink-100 shadow-sm p-6 space-y-5">
    <div>
      <label class="block text-sm font-semibold text-slate-700 mb-1">
        设备名称 <span class="text-red-400">*</span>
      </label>
      <input
        v-model="regName"
        type="text"
        placeholder="例如：客厅主灯、阳台舵机"
        class="w-full px-4 py-2.5 rounded-xl border border-pink-100 bg-pink-50/30 focus:ring-2 focus:ring-pink-200 outline-none"
      />
    </div>

    <SearchableSelect
      v-model="regKind"
      :options="REG_KIND_OPTIONS"
      label="设备类型"
      search-placeholder="搜索 LED、舵机、温湿度…"
      empty-text="无匹配类型"
    />

    <!-- 云端接入 -->
    <div class="rounded-xl border border-pink-50 bg-gradient-to-br from-pink-50/80 to-white p-4 space-y-3">
      <div>
        <label class="block text-sm font-semibold text-slate-700 mb-1">云端接入方式</label>
        <select
          v-model="cloudProvider"
          class="w-full px-4 py-2.5 rounded-xl border border-pink-100 bg-white text-sm focus:ring-2 focus:ring-pink-200 outline-none"
        >
          <option v-for="p in CLOUD_PROVIDERS" :key="p.id" :value="p.id">
            {{ p.label }}
          </option>
        </select>
        <p class="text-[11px] text-slate-400 mt-1.5">{{ activeCloud.description }}</p>
      </div>

      <div v-for="field in activeCloud.fields" :key="field.key" class="space-y-1">
        <label class="block text-xs font-semibold text-slate-600">{{ field.label }}</label>
        <input
          v-model="cloudConfig[field.key]"
          type="text"
          :placeholder="field.placeholder"
          :class="[
            'w-full px-3 py-2 rounded-lg border border-pink-100 bg-white text-sm focus:ring-2 focus:ring-pink-200 outline-none',
            field.mono ? 'font-mono' : '',
          ]"
        />
      </div>
    </div>

    <!-- LED 模式 -->
    <div v-if="showLedOptions" class="rounded-xl border border-amber-100 bg-amber-50/40 p-4 space-y-3">
      <label class="block text-sm font-semibold text-amber-800">LED 控制模式</label>
      <div class="grid grid-cols-2 gap-2">
        <button
          type="button"
          class="py-2.5 rounded-xl border-2 text-sm font-semibold transition-all"
          :class="
            regLedMode === 'switch'
              ? 'border-amber-400 bg-white text-amber-700 shadow-sm'
              : 'border-transparent bg-white/60 text-slate-500 hover:border-amber-200'
          "
          @click="regLedMode = 'switch'"
        >
          模式 1 · 开关
          <span class="block text-[10px] font-normal mt-0.5 opacity-70">on / off</span>
        </button>
        <button
          type="button"
          class="py-2.5 rounded-xl border-2 text-sm font-semibold transition-all"
          :class="
            regLedMode === 'dimmer'
              ? 'border-amber-400 bg-white text-amber-700 shadow-sm'
              : 'border-transparent bg-white/60 text-slate-500 hover:border-amber-200'
          "
          @click="regLedMode = 'dimmer'"
        >
          模式 2 · 调光
          <span class="block text-[10px] font-normal mt-0.5 opacity-70">滑条 0–100</span>
        </button>
      </div>
    </div>

    <!-- 舵机 -->
    <div v-if="showServoOptions" class="rounded-xl border border-cyan-100 bg-cyan-50/40 p-4 space-y-4">
      <label class="block text-sm font-semibold text-cyan-800">舵机初始档位（1–4）</label>
      <div class="grid grid-cols-4 gap-2">
        <button
          v-for="g in 4"
          :key="g"
          type="button"
          class="py-2 rounded-xl border-2 text-sm font-bold transition-all"
          :class="
            regServoGear === g
              ? 'border-cyan-400 bg-white text-cyan-700 shadow-sm'
              : 'border-transparent bg-white/60 text-slate-500'
          "
          @click="regServoGear = g"
        >
          {{ g }} 档
        </button>
      </div>
      <div>
        <label class="block text-xs font-semibold text-cyan-800 mb-2">旋转方向</label>
        <div class="grid grid-cols-2 gap-2">
          <button
            type="button"
            class="py-2 rounded-xl border-2 text-sm font-semibold flex items-center justify-center gap-1"
            :class="
              regServoDirection === 'cw'
                ? 'border-cyan-400 bg-white text-cyan-700'
                : 'border-transparent bg-white/60 text-slate-500'
            "
            @click="regServoDirection = 'cw'"
          >
            ↻ 顺时针
          </button>
          <button
            type="button"
            class="py-2 rounded-xl border-2 text-sm font-semibold flex items-center justify-center gap-1"
            :class="
              regServoDirection === 'ccw'
                ? 'border-cyan-400 bg-white text-cyan-700'
                : 'border-transparent bg-white/60 text-slate-500'
            "
            @click="regServoDirection = 'ccw'"
          >
            ↺ 逆时针
          </button>
        </div>
      </div>
    </div>

    <!-- 温湿度 -->
    <div
      v-if="showSensorHint"
      class="rounded-xl border border-emerald-100 bg-emerald-50/50 px-4 py-3 text-xs text-emerald-800 leading-relaxed"
    >
      <span class="font-semibold">温湿度传感器 · 只读接收</span>
      <p class="mt-1 text-emerald-700/80">
        订阅 MQTT 主题后自动解析 JSON，例如
        <code class="bg-white/80 px-1 rounded">{ "temperature": 26.5, "humidity": 58 }</code>
        ，数值将实时显示在控制面板。
      </p>
    </div>

    <div>
      <label class="block text-sm font-semibold text-slate-700 mb-1">备注（选填）</label>
      <textarea
        v-model="regNote"
        rows="2"
        placeholder="元件型号、安装位置等"
        class="w-full px-4 py-2.5 rounded-xl border border-pink-100 focus:ring-2 focus:ring-pink-200 outline-none resize-none"
      />
    </div>

    <button
      type="button"
      class="w-full py-3 rounded-xl bg-gradient-to-r from-pink-400 to-rose-400 text-white font-semibold shadow-md shadow-pink-200/60 hover:brightness-105 transition-all"
      @click="submit"
    >
      注册并进入控制
    </button>
  </div>
</template>
