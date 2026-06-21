/**
 * Baas 后端（FastAPI）HTTP / WebSocket 与设备指令封装。
 * MQTT Broker 由 Baas 服务端连接；浏览器只连 HTTP 与 WS。
 */
import { defaultApiBaseUrl } from '@/config/env'

/** @param {string} url */
export function normalizeBaseUrl(url) {
  const t = (url || '').trim().replace(/\/+$/, '')
  return t || defaultApiBaseUrl
}

/**
 * HTTP 基址 → WebSocket telemetry URL（与 Baas `src/api/ws.py` 一致）
 * @param {string} httpBase
 * @param {string} [deviceId] 可选，查询参数筛选设备
 */
export function telemetryWebSocketUrl(httpBase, deviceId) {
  const base = normalizeBaseUrl(httpBase)
  let u
  try {
    u = new URL(base)
  } catch {
    u = new URL(defaultApiBaseUrl)
  }
  const wsProto = u.protocol === 'https:' ? 'wss:' : 'ws:'
  const path = '/api/ws/telemetry'
  const q = deviceId
    ? `?device_id=${encodeURIComponent(deviceId)}`
    : ''
  return `${wsProto}//${u.host}${path}${q}`
}

/**
 * @param {string} base
 * @param {string} path 以 / 开头
 * @param {RequestInit} [init]
 * @param {string} [apiKey]
 */
export async function baasFetch(base, path, init = {}, apiKey = '') {
  const url = `${normalizeBaseUrl(base)}${path.startsWith('/') ? path : `/${path}`}`
  const headers = new Headers(init.headers || {})
  if (apiKey && !headers.has('Authorization') && !headers.has('X-API-Key')) {
    headers.set('X-API-Key', apiKey)
  }
  if (!headers.has('Content-Type') && init.body && typeof init.body === 'string') {
    headers.set('Content-Type', 'application/json')
  }
  const res = await fetch(url, { ...init, headers })
  const text = await res.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = { _raw: text }
  }
  if (!res.ok) {
    let msg = res.statusText
    if (data && typeof data === 'object' && data.detail !== undefined) {
      const d = data.detail
      msg = typeof d === 'string' ? d : JSON.stringify(d)
    }
    throw new Error(msg || `HTTP ${res.status}`)
  }
  return data
}

export async function getHealth(base, apiKey) {
  return baasFetch(base, '/api/health', { method: 'GET' }, apiKey)
}

/** @param {{ remoteDeviceId?: string | null, id?: string }} device */
export function resolveBaasDeviceId(device) {
  return (device?.remoteDeviceId || device?.id || '').trim()
}

export async function getDeviceTelemetry(base, deviceId) {
  return baasFetch(
    base,
    `/api/devices/${encodeURIComponent(deviceId)}/telemetry`,
    { method: 'GET' },
  )
}

export async function getDeviceStatus(base, deviceId) {
  return baasFetch(
    base,
    `/api/devices/${encodeURIComponent(deviceId)}/status`,
    { method: 'GET' },
  )
}

/**
 * @param {string} base
 * @param {string} apiKey
 * @param {string} deviceId Baas 路径中的 device_id（与 MQTT 主题一致）
 * @param {boolean} led
 */
export async function postLed(base, apiKey, deviceId, led) {
  const path = `/api/devices/${encodeURIComponent(deviceId)}/led`
  return baasFetch(
    base,
    path,
    { method: 'POST', body: JSON.stringify({ led }) },
    apiKey,
  )
}

/**
 * @param {string} base
 * @param {string} apiKey
 * @param {string} deviceId
 * @param {Record<string, unknown>} body
 */
export async function postCmd(base, apiKey, deviceId, body) {
  const path = `/api/devices/${encodeURIComponent(deviceId)}/cmd`
  return baasFetch(
    base,
    path,
    { method: 'POST', body: JSON.stringify(body) },
    apiKey,
  )
}

/**
 * 根据前端设备类型向下游发布（与 Baas `routes.py` 对齐：LED 走 /led，其余走 /cmd）
 * @param {object} device store 中的设备项（含 kind、remoteDeviceId）
 * @param {boolean} on
 */
export async function pushDeviceSwitch(base, apiKey, device, on) {
  const baseUrl = normalizeBaseUrl(base)
  const deviceId = resolveBaasDeviceId(device)
  if (!deviceId) throw new Error('缺少设备 ID')

  if (device.kind === 'led') {
    return postLed(baseUrl, apiKey, deviceId, on)
  }
  const cmdBodies = {
    relay: { relay: on },
    servo: { servo: on },
    sensor: { sensor: on },
  }
  const body = cmdBodies[device.kind] ?? { on }
  return postCmd(baseUrl, apiKey, deviceId, body)
}
