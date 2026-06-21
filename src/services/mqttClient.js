import mqtt from 'mqtt'
import { useMqttStore } from '@/stores/mqtt'
import { useDeviceStore } from '@/stores/device'

const MAX_RECONNECT_MS = 30000

/** @type {import('mqtt').MqttClient | null} */
let client = null
let reconnectTimer = null
let reconnectDelay = 1000
let intentionalClose = false
let started = false

function getStores() {
  return { mqttStore: useMqttStore(), deviceStore: useDeviceStore() }
}

function collectTopics(mqttStore, deviceStore) {
  const set = new Set([mqttStore.defaultTopic.trim()].filter(Boolean))
  for (const d of deviceStore.items) {
    const t = mqttStore.resolveDeviceTopic(d)
    if (t) set.add(t)
  }
  return [...set]
}

function clearReconnectTimer() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer)
    reconnectTimer = null
  }
}

function destroyClient() {
  if (!client) return
  client.removeAllListeners()
  client.end(true)
  client = null
}

function subscribeAll() {
  const { mqttStore, deviceStore } = getStores()
  if (!client?.connected) return
  const topics = collectTopics(mqttStore, deviceStore)
  if (!topics.length) return

  client.subscribe(topics, (err) => {
    if (err) {
      mqttStore.setConnectionState('error')
      mqttStore.appendLog('in', '(system)', `订阅失败: ${err.message}`)
      return
    }
    mqttStore.setSubscribed(topics, true)
    mqttStore.appendLog('in', '(system)', `已订阅: ${topics.join(', ')}`)
  })
}

function scheduleReconnect() {
  const { mqttStore } = getStores()
  if (intentionalClose || !mqttStore.syncEnabled) return
  clearReconnectTimer()
  reconnectTimer = setTimeout(() => {
    reconnectDelay = Math.min(Math.round(reconnectDelay * 1.5), MAX_RECONNECT_MS)
    openConnection()
  }, reconnectDelay)
}

function handleMessage(topic, payloadBuf) {
  const { mqttStore, deviceStore } = getStores()
  const payload = payloadBuf.toString()
  mqttStore.appendLog('in', topic, payload)
  deviceStore.applyMqttMessage(topic, payload)
}

function openConnection() {
  const { mqttStore } = getStores()
  if (!mqttStore.syncEnabled) return

  intentionalClose = false
  clearReconnectTimer()
  destroyClient()

  mqttStore.setConnectionState('connecting')
  mqttStore.setSubscribed([], false)

  const clientId = `wot_web_${Math.random().toString(16).slice(2, 10)}`
  mqttStore.appendLog('in', '(system)', `连接 ${mqttStore.brokerUrl}…`)

  try {
    client = mqtt.connect(mqttStore.brokerUrl, { clientId })
  } catch (e) {
    mqttStore.setConnectionState('error')
    mqttStore.appendLog('in', '(system)', `连接失败: ${e?.message || e}`)
    scheduleReconnect()
    return
  }

  client.on('connect', () => {
    reconnectDelay = 1000
    mqttStore.setConnectionState('connected')
    mqttStore.appendLog('in', '(system)', 'MQTT 连接成功')
    subscribeAll()
  })

  client.on('message', handleMessage)

  client.on('error', (err) => {
    mqttStore.setConnectionState('error')
    mqttStore.appendLog('in', '(system)', `错误: ${err.message}`)
  })

  client.on('close', () => {
    mqttStore.setSubscribed([], false)
    if (intentionalClose) {
      mqttStore.setConnectionState('idle')
      mqttStore.appendLog('in', '(system)', '已断开')
      return
    }
    mqttStore.setConnectionState('disconnected')
    mqttStore.appendLog('in', '(system)', '连接断开，重连中…')
    scheduleReconnect()
  })
}

export function startMqttBridge() {
  if (started) {
    reconnectMqttBridge()
    return
  }
  started = true
  openConnection()
}

export function stopMqttBridge() {
  started = false
  intentionalClose = true
  clearReconnectTimer()
  destroyClient()
  const { mqttStore } = getStores()
  mqttStore.setSubscribed([], false)
  mqttStore.setConnectionState('idle')
}

export function reconnectMqttBridge() {
  stopMqttBridge()
  started = true
  intentionalClose = false
  openConnection()
}

export function resubscribeMqttTopics() {
  if (client?.connected) subscribeAll()
}

/**
 * @param {string} topic
 * @param {string | Record<string, unknown>} payload
 */
export function publishMqttPayload(topic, payload) {
  const { mqttStore } = getStores()
  if (!mqttStore.canPublish) {
    throw new Error('请先成功连接并订阅 MQTT 主题')
  }
  if (!client?.connected) {
    throw new Error('MQTT 未连接')
  }
  const t = (topic || '').trim() || mqttStore.defaultTopic
  const body =
    typeof payload === 'object' && payload !== null
      ? JSON.stringify(payload)
      : String(payload)
  client.publish(t, body)
  mqttStore.appendLog('out', t, body)
}

/** @param {string} topic @param {'on'|'off'} command */
export function publishMqttCommand(topic, command) {
  publishMqttPayload(topic, command)
}
