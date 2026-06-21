import { defineStore } from 'pinia'
import { defaultApiBaseUrl, defaultApiKey } from '@/config/env'
import { normalizeBaseUrl, getHealth, telemetryWebSocketUrl } from '@/utils/baasApi'

export const useBackendStore = defineStore('backend', {
  state: () => ({
    /** Baas HTTP 根地址，如 http://127.0.0.1:8000 */
    apiBaseUrl: defaultApiBaseUrl,
    /** 与 Baas `.env` API_KEY 对应；请求头 X-API-Key */
    apiKey: defaultApiKey,
    /** 开关操作时是否调用 Baas → MQTT 下发 */
    syncWithBaas: true,
    /** WebSocket 遥测连接状态：idle | connecting | open | closed | error */
    telemetryWsState: 'idle',
  }),
  getters: {
    normalizedApiBase: (s) => normalizeBaseUrl(s.apiBaseUrl),
    /** 展示用：实时遥测 WebSocket（只读说明） */
    telemetryWsHint() {
      return telemetryWebSocketUrl(this.apiBaseUrl)
    },
  },
  actions: {
    setApiBaseUrl(url) {
      this.apiBaseUrl = normalizeBaseUrl(url)
    },
    setTelemetryWsState(state) {
      this.telemetryWsState = state
    },
    async testConnection() {
      return getHealth(this.apiBaseUrl, this.apiKey)
    },
  },
  persist: {
    key: 'wot-baas-backend',
    storage: localStorage,
    pick: ['apiBaseUrl', 'apiKey', 'syncWithBaas'],
  },
})
