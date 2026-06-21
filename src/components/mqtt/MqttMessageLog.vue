<script setup>
import { storeToRefs } from 'pinia'
import { useMqttStore } from '@/stores/mqtt'

defineProps({
  maxHeight: {
    type: String,
    default: '14rem',
  },
})

const mqtt = useMqttStore()
const { messageLog } = storeToRefs(mqtt)
</script>

<template>
  <div class="rounded-xl border border-slate-200 overflow-hidden">
    <div
      class="flex items-center justify-between px-4 py-2 bg-slate-800 text-slate-300 text-xs"
    >
      <span class="font-semibold">MQTT 消息日志</span>
      <button
        type="button"
        class="text-slate-400 hover:text-white transition-colors"
        @click="mqtt.clearLog()"
      >
        清空
      </button>
    </div>
    <div
      class="bg-zinc-900 text-emerald-400 font-mono text-[11px] p-3 overflow-y-auto space-y-1"
      :style="{ maxHeight }"
    >
      <p v-if="!messageLog.length" class="text-slate-500">
        连接并订阅后将显示收发的 on/off 消息…
      </p>
      <div
        v-for="entry in messageLog"
        :key="entry.id"
        class="leading-relaxed break-all"
      >
        <span class="text-slate-500">[{{ entry.time }}]</span>
        <span
          class="mx-1 font-sans font-bold"
          :class="entry.direction === 'out' ? 'text-sky-400' : 'text-emerald-400'"
        >
          {{ entry.direction === 'out' ? '↑ 下发' : '↓ 收到' }}
        </span>
        <span class="text-amber-200/90">[{{ entry.topic }}]</span>
        {{ entry.payload }}
      </div>
    </div>
  </div>
</template>
