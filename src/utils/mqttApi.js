/**
 * text/Bass/main.py REST：POST /subscribe、POST /send_command
 * 浏览器侧以 WebSocket 直连 Mosquitto 为主；此 API 作备用下发通道。
 */

function normalizeApiBase(url) {
  return (url || '').trim().replace(/\/+$/, '')
}

async function mqttApiFetch(base, path, body) {
  const url = `${normalizeApiBase(base)}${path}`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const text = await res.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = { _raw: text }
  }
  if (!res.ok) {
    const msg =
      data?.message || data?.detail || res.statusText || `HTTP ${res.status}`
    throw new Error(typeof msg === 'string' ? msg : JSON.stringify(msg))
  }
  return data
}

export async function apiSubscribeTopic(base, topic) {
  return mqttApiFetch(base, '/subscribe', { topic })
}

export async function apiSendCommand(base, topic, command) {
  return mqttApiFetch(base, '/send_command', { topic, command })
}
