/** MQTT Broker WebSocket（与 text/Bass/index.html 一致） */
export const mqttHost = import.meta.env.VITE_MQTT_HOST || '117.72.154.85'
export const mqttWsPort = import.meta.env.VITE_MQTT_WS_PORT || '8083'
export const mqttPath = import.meta.env.VITE_MQTT_PATH || '/mqtt'
export const defaultMqttTopic = import.meta.env.VITE_MQTT_TOPIC || 'home/led'

export function buildMqttBrokerUrl() {
  return `ws://${mqttHost}:${mqttWsPort}${mqttPath}`
}

/** text/Bass/main.py FastAPI 基址 */
export const mqttApiBaseUrl =
  import.meta.env.VITE_MQTT_API_BASE || 'http://127.0.0.1:8000'

/** @deprecated Baas 兼容别名 */
export const defaultApiBaseUrl = mqttApiBaseUrl
export const defaultApiKey = ''
