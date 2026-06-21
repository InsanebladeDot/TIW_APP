<script setup>
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useDeviceStore } from '@/stores/device'
import { useMqttStore } from '@/stores/mqtt'
import { publishMqttPayload } from '@/services/mqttClient'
import { buildMqttPayload, KIND_LABEL, KIND_COLORS } from '@/data/deviceCatalog'
import MqttMessageLog from '@/components/mqtt/MqttMessageLog.vue'
import DeviceControlCard from '@/components/devices/DeviceControlCard.vue'
import DeviceRegisterForm from '@/components/devices/DeviceRegisterForm.vue'
import DeviceBatchAddModal from '@/components/devices/DeviceBatchAddModal.vue'

const store = useDeviceStore()
const mqtt = useMqttStore()
const { items } = storeToRefs(store)

const showControlRoom = ref(false)
const showBatchModal = ref(false)
const editingId = ref(null)
const editingName = ref('')

onMounted(() => store.hydrateItems())

function publishForDevice(device, command) {
  if (!mqtt.syncEnabled) return
  const topic = mqtt.resolveDeviceTopic(device)
  const payload = buildMqttPayload(device, command)
  publishMqttPayload(topic, payload)
}

function onRegister(payload) {
  store.registerDevice(payload)
  showControlRoom.value = true
}

async function onToggleDevice(id) {
  const d = store.items.find((x) => x.id === id)
  if (!d) return
  const nextOn = !d.on
  store.toggleDevice(id)
  try {
    publishForDevice(d, { on: nextOn })
  } catch (e) {
    store.toggleDevice(id)
    alert(`下发失败：${e?.message || e}`)
  }
}

let brightnessTimer = null

function onBrightness({ id, value }) {
  const d = store.items.find((x) => x.id === id)
  if (!d) return
  store.patchDevice(id, { brightness: value, on: value > 0 })
  clearTimeout(brightnessTimer)
  brightnessTimer = setTimeout(() => {
    const dev = store.items.find((x) => x.id === id)
    if (!dev) return
    try {
      publishForDevice(dev, { brightness: value })
    } catch (e) {
      alert(`下发失败：${e?.message || e}`)
    }
  }, 350)
}

function onServo({ id, gear, direction }) {
  const d = store.items.find((x) => x.id === id)
  if (!d) return
  store.patchDevice(id, { servoGear: gear, servoDirection: direction })
  try {
    publishForDevice(d, { gear, direction })
  } catch (e) {
    alert(`下发失败：${e?.message || e}`)
  }
}

function enterControl() {
  showControlRoom.value = true
}

function backToPicker() {
  showControlRoom.value = false
  editingId.value = null
}

function onBatchConfirm({ templateIds }) {
  store.addBatchFromTemplates(templateIds)
}

function startRename(d) {
  editingId.value = d.id
  editingName.value = d.name
}

function saveRename() {
  if (editingId.value) {
    store.renameDevice(editingId.value, editingName.value)
    editingId.value = null
  }
}

function cancelRename() {
  editingId.value = null
}

function remove(id) {
  if (confirm('确定从列表中移除此设备？')) {
    store.removeDevice(id)
    if (!items.value.length) showControlRoom.value = false
  }
}

function deviceSummary(d) {
  if (d.kind === 'led' && d.ledMode === 'dimmer') return `调光 · ${d.brightness ?? 0}%`
  if (d.kind === 'servo') {
    return `第 ${d.servoGear} 档 · ${d.servoDirection === 'cw' ? '顺时针' : '逆时针'}`
  }
  if (d.kind === 'sensor') {
    const t = d.temperature != null ? `${d.temperature}°C` : '--'
    const h = d.humidity != null ? `${d.humidity}%` : '--'
    return `${t} / ${h}`
  }
  return d.on ? '开启' : '关闭'
}
</script>

<template>
  <div class="max-w-3xl mx-auto p-4 md:p-8 pb-12">
    <!-- 首次注册 -->
    <template v-if="!items.length">
      <h1 class="text-xl font-bold text-slate-800 mb-2">设备控制</h1>
      <p
        class="text-sm text-pink-700/90 bg-pink-50 border border-pink-100 rounded-xl px-4 py-3 mb-6"
      >
        尚未注册任何设备。选择元件类型、云端接入方式并完成注册（数据保存在本机）。
      </p>
      <DeviceRegisterForm @submit="onRegister" />
    </template>

    <!-- 设备列表 -->
    <template v-else-if="!showControlRoom">
      <h1 class="text-xl font-bold text-slate-800 mb-2">设备控制</h1>
      <p class="text-sm text-slate-500 mb-6">
        已注册 {{ items.length }} 个设备 · 点击进入控制面板
      </p>

      <div class="space-y-3 mb-6">
        <article
          v-for="d in items"
          :key="d.id"
          class="rounded-2xl bg-white border border-slate-100 shadow-sm p-4 flex flex-col sm:flex-row sm:items-center gap-4"
        >
          <button
            type="button"
            class="flex-1 text-left flex items-center gap-3 min-w-0"
            @click="enterControl"
          >
            <div
              class="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
              :class="KIND_COLORS[d.kind] || 'bg-slate-100 text-slate-600'"
            >
              <span class="text-[10px] font-bold">{{ KIND_LABEL[d.kind] || '?' }}</span>
            </div>
            <div class="min-w-0">
              <div class="font-bold text-slate-800 truncate">{{ d.name }}</div>
              <div class="text-xs text-slate-500 truncate">{{ d.component }}</div>
              <div class="text-[10px] text-pink-500 mt-0.5">{{ deviceSummary(d) }}</div>
            </div>
          </button>

          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <template v-if="editingId === d.id">
              <input
                v-model="editingName"
                type="text"
                class="px-2 py-1 rounded-lg border border-pink-200 text-sm w-36"
                @keyup.enter="saveRename"
              />
              <button type="button" class="text-xs text-pink-600 font-medium" @click="saveRename">
                保存
              </button>
              <button type="button" class="text-xs text-slate-500" @click="cancelRename">
                取消
              </button>
            </template>
            <template v-else>
              <button
                type="button"
                class="text-xs px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
                @click="startRename(d)"
              >
                改名
              </button>
              <button
                type="button"
                class="text-xs px-3 py-1.5 rounded-lg border border-red-100 text-red-600 hover:bg-red-50"
                @click="remove(d.id)"
              >
                删除
              </button>
            </template>
          </div>
        </article>
      </div>

      <button
        type="button"
        class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-pink-400 to-rose-400 text-white font-bold shadow-lg hover:brightness-105"
        @click="enterControl"
      >
        进入设备控制
      </button>
    </template>

    <!-- 控制面板 -->
    <template v-else>
      <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 class="text-xl font-bold text-slate-800">设备控制</h1>
          <p class="text-sm text-slate-500 mt-1">
            LED 支持开关/调光，舵机四档 + 顺逆时针，传感器实时显示上报数据
          </p>
          <p
            v-if="mqtt.syncEnabled"
            class="text-[11px] mt-2"
            :class="mqtt.isConnected ? 'text-emerald-600' : 'text-amber-600'"
          >
            {{
              mqtt.isConnected
                ? `已订阅 MQTT（${mqtt.subscribedTopics.join(', ') || mqtt.defaultTopic}）`
                : '正在连接 MQTT…'
            }}
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-sm font-medium hover:bg-white"
            @click="backToPicker"
          >
            返回设备列表
          </button>
          <button
            type="button"
            class="px-4 py-2 rounded-xl bg-pink-500 text-white text-sm font-semibold hover:bg-pink-600"
            @click="showBatchModal = true"
          >
            添加更多设备
          </button>
        </div>
      </div>

      <div class="space-y-4">
        <DeviceControlCard
          v-for="d in items"
          :key="d.id"
          :device="d"
          @toggle="onToggleDevice"
          @brightness="onBrightness"
          @servo="onServo"
        />
      </div>

      <div class="mt-6 space-y-2">
        <h2 class="text-sm font-bold text-slate-700">实时消息（含下发回显）</h2>
        <MqttMessageLog max-height="16rem" />
      </div>
    </template>

    <DeviceBatchAddModal
      :open="showBatchModal"
      @close="showBatchModal = false"
      @confirm="onBatchConfirm"
    />
  </div>
</template>
