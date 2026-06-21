<script setup>
import { computed } from 'vue'
import { KIND_COLORS, KIND_LABEL, isTelemetryKind } from '@/data/deviceCatalog'

const props = defineProps({
  device: { type: Object, required: true },
})

const emit = defineEmits(['toggle', 'brightness', 'servo', 'command'])

const colorClass = computed(() => KIND_COLORS[props.device.kind] || 'bg-slate-100 text-slate-600')
const kindLabel = computed(() => KIND_LABEL[props.device.kind] || props.device.kind)
const isTelemetry = computed(() => isTelemetryKind(props.device.kind))

const cloudLabel = computed(() => {
  const p = props.device.cloudProvider || 'mqtt'
  const labels = {
    mqtt: 'MQTT',
    aliyun: '阿里云',
    tencent: '腾讯云',
    huawei: '华为云',
    thingsboard: 'ThingsBoard',
    aws: 'AWS IoT',
    custom: '自定义',
  }
  return labels[p] || p
})

function formatTemp(v) {
  return v == null ? '--' : `${Number(v).toFixed(1)}°C`
}

function formatHum(v) {
  return v == null ? '--' : `${Number(v).toFixed(0)}%`
}
</script>

<template>
  <article
    class="rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden"
  >
    <!-- 头部 -->
    <div class="flex items-start gap-4 p-4 md:p-5 border-b border-slate-50">
      <div
        class="flex items-center justify-center w-14 h-14 rounded-2xl shrink-0"
        :class="colorClass"
      >
        <span class="text-xs font-bold">{{ kindLabel }}</span>
      </div>

      <div class="flex-1 min-w-0">
        <h2 class="font-bold text-slate-800 truncate">{{ device.name }}</h2>
        <p class="text-xs text-slate-500 mt-0.5">{{ device.component }}</p>
        <div class="flex flex-wrap gap-2 mt-2 text-[10px]">
          <span
            class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-50 text-slate-500"
          >
            <span
              class="w-1.5 h-1.5 rounded-full"
              :class="device.online ? 'bg-emerald-400' : 'bg-slate-300'"
            />
            {{ device.online ? '在线' : '离线' }}
          </span>
          <span class="px-2 py-0.5 rounded-full bg-pink-50 text-pink-600">
            {{ cloudLabel }}
          </span>
          <span
            v-if="device.remoteDeviceId"
            class="px-2 py-0.5 rounded-full bg-slate-50 text-slate-400 font-mono truncate max-w-[10rem]"
          >
            {{ device.remoteDeviceId }}
          </span>
        </div>
      </div>
    </div>

    <!-- LED 开关模式 -->
    <div
      v-if="device.kind === 'led' && device.ledMode === 'switch'"
      class="flex items-center justify-between gap-4 p-4 md:px-5"
    >
      <div class="text-sm text-slate-600">
        <span class="font-semibold text-amber-700">模式 1</span>
        · 开关控制
        <span class="ml-2 text-xs" :class="device.on ? 'text-pink-500' : 'text-slate-400'">
          {{ device.on ? '已开启' : '已关闭' }}
        </span>
      </div>
      <button
        type="button"
        role="switch"
        :aria-checked="device.on"
        class="relative w-12 h-7 rounded-full transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-300"
        :class="device.on ? 'bg-pink-500' : 'bg-slate-200'"
        @click="emit('toggle', device.id)"
      >
        <span
          class="absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white shadow transition-transform"
          :class="device.on ? 'translate-x-5' : 'translate-x-0'"
        />
      </button>
    </div>

    <!-- LED 调光模式 -->
    <div
      v-else-if="device.kind === 'led' && device.ledMode === 'dimmer'"
      class="p-4 md:px-5 space-y-3"
    >
      <div class="flex items-center justify-between text-sm">
        <span>
          <span class="font-semibold text-amber-700">模式 2</span>
          · 亮度调光
        </span>
        <span class="font-mono font-bold text-amber-600">{{ device.brightness ?? 0 }}</span>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        step="1"
        :value="device.brightness ?? 0"
        class="w-full h-2 rounded-full appearance-none cursor-pointer accent-amber-400 bg-amber-100"
        @input="emit('brightness', { id: device.id, value: Number($event.target.value) })"
      />
      <div class="flex justify-between text-[10px] text-slate-400">
        <span>0</span>
        <span>50</span>
        <span>100</span>
      </div>
    </div>

    <!-- 舵机 -->
    <div v-else-if="device.kind === 'servo'" class="p-4 md:px-5 space-y-4">
      <div>
        <label class="text-xs font-bold text-cyan-700 uppercase tracking-wide">档位 1–4</label>
        <div class="grid grid-cols-4 gap-2 mt-2">
          <button
            v-for="g in 4"
            :key="g"
            type="button"
            class="py-2.5 rounded-xl border-2 text-sm font-bold transition-all"
            :class="
              device.servoGear === g
                ? 'border-cyan-400 bg-cyan-50 text-cyan-700'
                : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-cyan-200'
            "
            @click="emit('servo', { id: device.id, gear: g, direction: device.servoDirection })"
          >
            {{ g }}
          </button>
        </div>
      </div>
      <div>
        <label class="text-xs font-bold text-cyan-700 uppercase tracking-wide">旋转方向</label>
        <div class="grid grid-cols-2 gap-2 mt-2">
          <button
            type="button"
            class="py-2 rounded-xl border-2 text-sm font-semibold"
            :class="
              device.servoDirection === 'cw'
                ? 'border-cyan-400 bg-cyan-50 text-cyan-700'
                : 'border-slate-100 text-slate-500'
            "
            @click="emit('servo', { id: device.id, gear: device.servoGear, direction: 'cw' })"
          >
            ↻ 顺时针
          </button>
          <button
            type="button"
            class="py-2 rounded-xl border-2 text-sm font-semibold"
            :class="
              device.servoDirection === 'ccw'
                ? 'border-cyan-400 bg-cyan-50 text-cyan-700'
                : 'border-slate-100 text-slate-500'
            "
            @click="emit('servo', { id: device.id, gear: device.servoGear, direction: 'ccw' })"
          >
            ↺ 逆时针
          </button>
        </div>
      </div>
      <p class="text-[11px] text-slate-400">
        当前：第 {{ device.servoGear }} 档 ·
        {{ device.servoDirection === 'cw' ? '顺时针' : '逆时针' }}
      </p>
    </div>

    <!-- 温湿度传感器 -->
    <div
      v-else-if="device.kind === 'sensor'"
      class="p-4 md:px-5 grid grid-cols-2 gap-3"
    >
      <div class="rounded-xl bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-100 p-4 text-center">
        <div class="text-[10px] font-bold text-orange-400 uppercase tracking-wider">温度</div>
        <div class="text-2xl font-black text-orange-600 mt-1 tabular-nums">
          {{ formatTemp(device.temperature) }}
        </div>
      </div>
      <div class="rounded-xl bg-gradient-to-br from-sky-50 to-cyan-50 border border-sky-100 p-4 text-center">
        <div class="text-[10px] font-bold text-sky-400 uppercase tracking-wider">湿度</div>
        <div class="text-2xl font-black text-sky-600 mt-1 tabular-nums">
          {{ formatHum(device.humidity) }}
        </div>
      </div>
      <p class="col-span-2 text-[11px] text-slate-400 text-center">
        只读接收 · 等待 MQTT 上报 JSON 数据
      </p>
    </div>

    <!-- 其他遥测类 -->
    <div v-else-if="isTelemetry" class="p-4 md:px-5">
      <div class="rounded-xl bg-slate-50 border border-slate-100 p-4 text-center text-sm text-slate-600">
        <template v-if="device.kind === 'pir'">
          人体检测：
          <span :class="device.motion ? 'text-rose-500 font-bold' : 'text-slate-400'">
            {{ device.motion ? '有人' : '无人' }}
          </span>
        </template>
        <template v-else-if="device.kind === 'ultrasonic'">
          距离：
          <span class="font-mono font-bold text-teal-600">
            {{ device.distance == null ? '--' : `${device.distance} cm` }}
          </span>
        </template>
        <template v-else-if="device.kind === 'soil'">
          土壤湿度：
          <span class="font-mono font-bold text-lime-600">
            {{ device.soilMoisture == null ? '--' : `${device.soilMoisture}%` }}
          </span>
        </template>
        <template v-else-if="device.kind === 'gas'">
          气体浓度：
          <span class="font-mono font-bold text-red-500">
            {{ device.gasPpm == null ? '--' : `${device.gasPpm} ppm` }}
          </span>
        </template>
        <template v-else-if="device.kind === 'button'">
          门磁状态：
          <span :class="device.pressed ? 'text-violet-600 font-bold' : 'text-slate-400'">
            {{ device.pressed ? '触发' : '正常' }}
          </span>
        </template>
      </div>
    </div>

    <!-- 默认开关类 -->
    <div v-else class="flex items-center justify-between gap-4 p-4 md:px-5">
      <div class="text-sm text-slate-600">
        {{ device.on ? '已开启' : '已关闭' }}
      </div>
      <button
        type="button"
        role="switch"
        :aria-checked="device.on"
        class="relative w-12 h-7 rounded-full transition-colors shrink-0"
        :class="device.on ? 'bg-pink-500' : 'bg-slate-200'"
        @click="emit('toggle', device.id)"
      >
        <span
          class="absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white shadow transition-transform"
          :class="device.on ? 'translate-x-5' : 'translate-x-0'"
        />
      </button>
    </div>
  </article>
</template>
