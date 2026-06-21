import { defineStore } from 'pinia'
import { useMqttStore } from '@/stores/mqtt'
import {
  DEVICE_TEMPLATES,
  normalizeDevice,
  defaultStateForKind,
  resolveTopicFromCloud,
} from '@/data/deviceCatalog'

export { DEVICE_TEMPLATES }

function uid() {
  return `d_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`
}

export const useDeviceStore = defineStore('device', {
  state: () => ({
    items: [],
  }),
  getters: {
    hasDevices: (s) => s.items.length > 0,
  },
  actions: {
    hydrateItems() {
      this.items = this.items.map((d) => normalizeDevice(d))
    },

    /**
     * @param {{
     *   name: string,
     *   kind: string,
     *   component?: string,
     *   remoteDeviceId?: string | null,
     *   cloudProvider?: string,
     *   cloudConfig?: Record<string, string>,
     *   ledMode?: 'switch' | 'dimmer',
     *   servoGear?: number,
     *   servoDirection?: 'cw' | 'ccw',
     * }} p
     */
    registerDevice(p) {
      const t = DEVICE_TEMPLATES.find((x) => x.kind === p.kind)
      const cloudProvider = p.cloudProvider || 'mqtt'
      const cloudConfig = p.cloudConfig || {}
      const rid =
        p.remoteDeviceId?.trim() ||
        resolveTopicFromCloud(cloudProvider, cloudConfig, '') ||
        null

      const state = defaultStateForKind(p.kind, {
        ledMode: p.ledMode,
        servoGear: p.servoGear,
        servoDirection: p.servoDirection,
      })

      this.items.push(
        normalizeDevice({
          id: uid(),
          remoteDeviceId: rid,
          name: p.name.trim(),
          kind: p.kind,
          component: p.component?.trim() || t?.component || '',
          cloudProvider,
          cloudConfig,
          ...state,
        }),
      )
    },

    addBatchFromTemplates(templateIds, defaults = {}) {
      const usedNames = new Set(this.items.map((x) => x.name))
      for (const tid of templateIds) {
        const tpl = DEVICE_TEMPLATES.find((x) => x.templateId === tid)
        if (!tpl) continue
        let name = tpl.defaultName
        let n = 2
        while (usedNames.has(name)) {
          name = `${tpl.defaultName} ${n}`
          n += 1
        }
        usedNames.add(name)
        this.registerDevice({
          name,
          kind: tpl.kind,
          component: tpl.component,
          cloudProvider: defaults.cloudProvider || 'mqtt',
          cloudConfig: defaults.cloudConfig || {},
          ...defaults,
        })
      }
    },

    addSingleTemplate(templateId) {
      this.addBatchFromTemplates([templateId])
    },

    removeDevice(id) {
      const i = this.items.findIndex((x) => x.id === id)
      if (i !== -1) this.items.splice(i, 1)
    },

    renameDevice(id, name) {
      const d = this.items.find((x) => x.id === id)
      if (d && name.trim()) d.name = name.trim()
    },

    toggleDevice(id) {
      const d = this.items.find((x) => x.id === id)
      if (d) d.on = !d.on
    },

    /** @param {string} id @param {Record<string, unknown>} patch */
    patchDevice(id, patch) {
      const d = this.items.find((x) => x.id === id)
      if (d) Object.assign(d, patch)
    },

    findByMqttTopic(topic) {
      const t = (topic || '').trim()
      if (!t) return null
      return (
        this.items.find((x) => x.remoteDeviceId === t) ||
        this.items.find((x) => !x.remoteDeviceId && t) ||
        null
      )
    },

    applyMqttMessage(topic, payload) {
      const t = (topic || '').trim()
      const raw = (payload || '').trim()
      const msg = raw.toLowerCase()
      const mqttStore = useMqttStore()

      let d = this.items.find((x) => x.remoteDeviceId === t)
      if (!d && t === mqttStore.defaultTopic) {
        d = this.items.find((x) => !x.remoteDeviceId)
      }
      if (!d) return

      d.online = true

      if (msg === 'on') {
        d.on = true
        return
      }
      if (msg === 'off') {
        d.on = false
        return
      }

      const num = Number(raw)
      if (d.kind === 'led' && d.ledMode === 'dimmer' && !Number.isNaN(num)) {
        d.brightness = Math.min(100, Math.max(0, Math.round(num)))
        d.on = d.brightness > 0
        return
      }

      try {
        const obj = JSON.parse(raw)
        if (typeof obj.on === 'boolean') d.on = obj.on
        if (typeof obj.led === 'boolean' && d.kind === 'led') d.on = obj.led

        if (d.kind === 'led' && d.ledMode === 'dimmer') {
          const b = obj.brightness ?? obj.value ?? obj.level
          if (typeof b === 'number') {
            d.brightness = Math.min(100, Math.max(0, Math.round(b)))
            d.on = d.brightness > 0
          }
        }

        if (d.kind === 'servo') {
          if (typeof obj.gear === 'number') {
            d.servoGear = Math.min(4, Math.max(1, Math.round(obj.gear)))
          }
          if (obj.direction === 'cw' || obj.direction === 'ccw') {
            d.servoDirection = obj.direction
          }
        }

        if (d.kind === 'sensor') {
          if (typeof obj.temperature === 'number') d.temperature = obj.temperature
          if (typeof obj.temp === 'number') d.temperature = obj.temp
          if (typeof obj.humidity === 'number') d.humidity = obj.humidity
          if (typeof obj.humi === 'number') d.humidity = obj.humi
        }

        if (d.kind === 'pir' && typeof obj.motion === 'boolean') d.motion = obj.motion
        if (d.kind === 'ultrasonic') {
          const dist = obj.distance ?? obj.dist
          if (typeof dist === 'number') d.distance = dist
        }
        if (d.kind === 'soil') {
          const m = obj.soilMoisture ?? obj.moisture ?? obj.soil
          if (typeof m === 'number') d.soilMoisture = m
        }
        if (d.kind === 'gas') {
          const g = obj.gasPpm ?? obj.ppm ?? obj.gas
          if (typeof g === 'number') d.gasPpm = g
        }
        if (d.kind === 'button' && typeof obj.pressed === 'boolean') {
          d.pressed = obj.pressed
        }
      } catch {
        /* 非 JSON 忽略 */
      }
    },

    findByBaasDeviceId(baasDeviceId) {
      return this.findByMqttTopic(baasDeviceId)
    },

    applyBaasMessage(msg) {
      const deviceId = (msg?.device_id || '').trim()
      const payload = msg?.payload
      if (!deviceId || !payload || typeof payload !== 'object') return
      const d = this.findByBaasDeviceId(deviceId)
      if (!d) return
      if (msg.kind === 'status') {
        if (typeof payload.online === 'boolean') d.online = payload.online
        return
      }
      if (msg.kind === 'telemetry') {
        d.online = true
        this.applyMqttMessage(deviceId, JSON.stringify(payload))
      }
    },
  },
  persist: {
    key: 'wot-device-registry',
    storage: localStorage,
    pick: ['items'],
  },
})
