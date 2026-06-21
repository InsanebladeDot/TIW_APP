import { defineStore } from 'pinia'
import {
  buildMqttBrokerUrl,
  defaultMqttTopic,
  mqttApiBaseUrl,
} from '@/config/env'

/** @typedef {'idle'|'connecting'|'connected'|'disconnected'|'error'} MqttConnState */
/** @typedef {'in'|'out'} MqttMsgDir */
/** @typedef {{ id: string, time: string, direction: MqttMsgDir, topic: string, payload: string }} MqttLogEntry */

const MAX_LOG = 200

function logId() {
  return `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

export const useMqttStore = defineStore('mqtt', {
  state: () => ({
    brokerUrl: buildMqttBrokerUrl(),
    defaultTopic: defaultMqttTopic,
    apiBaseUrl: mqttApiBaseUrl,
    /** 开启后在设备控制页经 MQTT 订阅/下发 */
    syncEnabled: true,
    /** @type {MqttConnState} */
    connectionState: 'idle',
    isSubscribed: false,
    subscribedTopics: /** @type {string[]} */ ([]),
    /** @type {MqttLogEntry[]} */
    messageLog: [],
  }),
  getters: {
    isConnected: (s) => s.connectionState === 'connected' && s.isSubscribed,
    canPublish: (s) =>
      s.syncEnabled && s.connectionState === 'connected' && s.isSubscribed,
  },
  actions: {
    setConnectionState(state) {
      this.connectionState = state
    },
    setSubscribed(topics, subscribed) {
      this.subscribedTopics = topics
      this.isSubscribed = subscribed
    },
    /** @param {MqttMsgDir} direction */
    appendLog(direction, topic, payload) {
      const time = new Date().toLocaleTimeString()
      this.messageLog.unshift({
        id: logId(),
        time,
        direction,
        topic,
        payload,
      })
      if (this.messageLog.length > MAX_LOG) {
        this.messageLog.length = MAX_LOG
      }
    },
    clearLog() {
      this.messageLog = []
    },
    resolveDeviceTopic(device) {
      const t = (device?.remoteDeviceId || '').trim()
      return t || this.defaultTopic
    },
  },
  persist: {
    key: 'wot-mqtt',
    storage: localStorage,
    pick: ['defaultTopic', 'syncEnabled', 'apiBaseUrl'],
  },
})
