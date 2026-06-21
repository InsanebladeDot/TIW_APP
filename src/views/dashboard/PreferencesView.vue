<script setup>
import { ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useMqttStore } from '@/stores/mqtt'
import { buildMqttBrokerUrl } from '@/config/env'
import { reconnectMqttBridge } from '@/services/mqttClient'
import { apiSendCommand } from '@/utils/mqttApi'
import MqttMessageLog from '@/components/mqtt/MqttMessageLog.vue'

const volume = ref(0.65)
const textSpeed = ref(55)
const uiLang = ref('zh')
const aiOutputLang = ref('default')

const langs = [
  { id: 'zh', label: '中文' },
  { id: 'en', label: 'English' },
  { id: 'ja', label: '日本語' },
  { id: 'ru', label: 'Русский' },
]

const mqtt = useMqttStore()
const {
  defaultTopic,
  syncEnabled,
  connectionState,
  isSubscribed,
  subscribedTopics,
  apiBaseUrl,
} = storeToRefs(mqtt)

const brokerPreview = computed(() => buildMqttBrokerUrl())

const testing = ref(false)
const testLine = ref('')

const STATE_LABEL = {
  idle: '未连接',
  connecting: '连接中…',
  connected: '已连接',
  disconnected: '已断开（重连中）',
  error: '连接异常（重连中）',
}

const connLabel = computed(() => {
  if (connectionState.value === 'connected' && isSubscribed.value) {
    return '已连接并订阅'
  }
  return STATE_LABEL[connectionState.value] || connectionState.value
})

async function runApiTest() {
  testing.value = true
  testLine.value = ''
  try {
    const r = await apiSendCommand(apiBaseUrl.value, defaultTopic.value, 'on')
    testLine.value = `API 下发成功：${JSON.stringify(r)}`
  } catch (e) {
    testLine.value = `API 失败：${e?.message || e}（可改用 WebSocket 直连）`
  } finally {
    testing.value = false
  }
}

function applyAndReconnect() {
  reconnectMqttBridge()
}
</script>

<template>
  <div class="max-w-3xl mx-auto p-4 md:p-8 pb-12 space-y-8">
    <h1 class="text-xl font-bold text-slate-800">偏好设置</h1>

    <div
      class="rounded-2xl bg-white border border-slate-100 shadow-sm p-6 md:p-8 space-y-8"
    >
      <section class="space-y-5">
        <div>
          <h2 class="text-base font-bold text-slate-800 flex items-center gap-2">
            <span
              class="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-pink-100 text-pink-600 text-sm"
              >◎</span
            >
            MQTT 连接（Mosquitto WebSocket）
          </h2>
          <p class="text-xs text-slate-500 mt-2 leading-relaxed">
            与
            <code class="text-pink-700 bg-pink-50 px-1 rounded">text/Bass/index.html</code>
            一致：直连
            <code class="text-slate-600">ws://117.72.154.85:8083/mqtt</code>
            ，订阅主题后下发
            <code class="text-slate-600">on</code>
            /
            <code class="text-slate-600">off</code>
            ，并在日志中实时查看 Broker 回传的消息。
          </p>
        </div>

        <div class="rounded-xl bg-slate-50 border border-slate-100 px-4 py-3 text-xs font-mono text-slate-600 break-all">
          <span class="text-slate-400 font-sans">Broker · </span>{{ brokerPreview }}
        </div>

        <div class="space-y-1">
          <label
            class="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-wider"
            >默认 MQTT 主题</label
          >
          <input
            v-model="defaultTopic"
            type="text"
            placeholder="home/led"
            class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-700 font-mono focus:ring-2 focus:border-pink-400 focus:ring-pink-100 outline-none"
            @change="applyAndReconnect"
          />
        </div>

        <div class="space-y-1">
          <label
            class="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-wider"
            >Python 后端 API（可选）</label
          >
          <input
            v-model="apiBaseUrl"
            type="text"
            placeholder="http://127.0.0.1:8000"
            class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-700 font-mono focus:ring-2 focus:border-pink-400 focus:ring-pink-100 outline-none"
          />
          <p class="text-[11px] text-slate-400">
            对应 text/Bass/main.py 的
            <code class="text-slate-500">POST /send_command</code>
            ；日常控制走 WebSocket 直连即可。
          </p>
        </div>

        <label
          class="flex items-start gap-3 cursor-pointer select-none rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3"
        >
          <input
            v-model="syncEnabled"
            type="checkbox"
            class="mt-0.5 rounded border-slate-300 text-pink-500 focus:ring-pink-400"
            @change="applyAndReconnect"
          />
          <span class="text-sm text-slate-700">
            <span class="font-semibold">启用 MQTT 订阅与下发</span>
            <span class="block text-xs text-slate-500 mt-1">
              开启后进入控制台自动连接 Broker、订阅主题；设备开关发布
              on/off。须先订阅成功才能下发（与 HTML 控制台相同）。
            </span>
          </span>
        </label>

        <div class="rounded-xl bg-slate-50 border border-slate-100 px-4 py-3 text-xs space-y-2">
          <div>
            <span class="text-slate-400">连接状态 · </span>
            <span
              :class="
                isSubscribed ? 'text-emerald-600 font-semibold' : 'text-amber-600'
              "
            >
              {{ connLabel }}
            </span>
          </div>
          <div v-if="subscribedTopics.length" class="font-mono text-slate-600 break-all">
            <span class="text-slate-400 font-sans">已订阅 · </span>
            {{ subscribedTopics.join(', ') }}
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <button
            type="button"
            class="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50"
            @click="applyAndReconnect"
          >
            重新连接
          </button>
          <button
            type="button"
            class="px-5 py-2.5 rounded-xl bg-pink-500 text-white text-sm font-semibold hover:bg-pink-600 disabled:opacity-50"
            :disabled="testing"
            @click="runApiTest"
          >
            {{ testing ? '测试中…' : '测试 API 下发（POST /send_command）' }}
          </button>
          <span v-if="testLine" class="text-xs text-slate-600">{{ testLine }}</span>
        </div>

        <MqttMessageLog max-height="12rem" />
      </section>

      <div class="border-t border-slate-100" />

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
        <div class="space-y-3">
          <label
            class="font-bold text-slate-700 flex items-center gap-2 text-sm"
          >
            <svg
              class="w-4 h-4 text-sky-500"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"
              />
              <path d="M16 9a5 5 0 0 1 0 6" />
            </svg>
            音量
          </label>
          <input
            v-model.number="volume"
            type="range"
            min="0"
            max="1"
            step="0.05"
            class="w-full h-2 bg-slate-200 rounded-full appearance-none cursor-pointer accent-sky-500"
          />
        </div>

        <div class="space-y-3">
          <label
            class="font-bold text-slate-700 flex items-center gap-2 text-sm"
          >
            <svg
              class="w-4 h-4 text-orange-500"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M12 4v16" />
              <path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2" />
              <path d="M9 20h6" />
            </svg>
            文字速度
          </label>
          <div class="flex items-center gap-2">
            <span class="text-slate-400 text-xs">慢</span>
            <input
              v-model.number="textSpeed"
              type="range"
              min="10"
              max="100"
              step="5"
              class="flex-1 h-2 bg-slate-200 rounded-full appearance-none cursor-pointer accent-orange-500"
            />
            <span class="text-orange-500 text-xs">快</span>
          </div>
        </div>
      </div>

      <div class="space-y-3">
        <label
          class="font-bold text-slate-700 flex items-center gap-2 text-sm"
        >
          <svg
            class="w-4 h-4 text-emerald-500"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
            <path d="M2 12h20" />
          </svg>
          语言 (Language)
        </label>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="l in langs"
            :key="l.id"
            type="button"
            class="flex-1 min-w-[5rem] py-2 rounded-xl border-2 font-bold text-sm transition-all"
            :class="
              uiLang === l.id
                ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-slate-50 text-slate-400 hover:border-emerald-200'
            "
            @click="uiLang = l.id"
          >
            {{ l.label }}
          </button>
        </div>
      </div>

      <div class="space-y-3">
        <label
          class="font-bold text-slate-700 flex items-center gap-2 text-sm"
        >
          <svg
            class="w-4 h-4 text-indigo-500"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M12 4v16" />
            <path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2" />
            <path d="M9 20h6" />
          </svg>
          AI 输出语言
        </label>
        <input
          v-model="aiOutputLang"
          type="text"
          placeholder="default"
          class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none"
        />
        <p class="text-xs text-slate-400">
          留空或填 default 表示跟随网站语言，也可填写 English、French 等
        </p>
      </div>

      <div class="flex justify-end">
        <button
          type="button"
          class="px-8 py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors shadow-lg"
        >
          保存并关闭
        </button>
      </div>
    </div>
  </div>
</template>
