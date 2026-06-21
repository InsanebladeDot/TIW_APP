/** 云端接入方式 */
export const CLOUD_PROVIDERS = [
  {
    id: 'mqtt',
    label: 'MQTT 直连',
    description: 'WebSocket 连接 Mosquitto，按主题订阅/下发',
    fields: [
      { key: 'topic', label: 'MQTT 主题', placeholder: 'home/led', mono: true },
    ],
  },
  {
    id: 'aliyun',
    label: '阿里云 IoT',
    description: 'ProductKey + DeviceName 三元组接入',
    fields: [
      { key: 'productKey', label: 'ProductKey', placeholder: 'a1B2c3D4e5' },
      { key: 'deviceName', label: 'DeviceName', placeholder: 'living_led_01' },
      { key: 'deviceSecret', label: 'DeviceSecret', placeholder: '选填，云端鉴权用' },
    ],
  },
  {
    id: 'tencent',
    label: '腾讯云 IoT',
    description: '物联网开发平台设备信息',
    fields: [
      { key: 'productId', label: 'ProductId', placeholder: 'XXXXXXXX' },
      { key: 'deviceName', label: 'DeviceName', placeholder: 'device_001' },
      { key: 'deviceSecret', label: 'DeviceSecret', placeholder: '选填' },
    ],
  },
  {
    id: 'huawei',
    label: '华为云 IoTDA',
    description: '设备 ID 与密钥',
    fields: [
      { key: 'deviceId', label: 'DeviceId', placeholder: 'xxxxxxxx' },
      { key: 'secret', label: 'Secret', placeholder: '选填' },
    ],
  },
  {
    id: 'thingsboard',
    label: 'ThingsBoard',
    description: 'Access Token 接入',
    fields: [
      { key: 'host', label: '服务器地址', placeholder: 'https://demo.thingsboard.io' },
      { key: 'accessToken', label: 'Access Token', placeholder: 'xxxxxxxx' },
    ],
  },
  {
    id: 'aws',
    label: 'AWS IoT Core',
    description: 'Thing 名称与 Endpoint',
    fields: [
      { key: 'endpoint', label: 'Endpoint', placeholder: 'xxx.iot.region.amazonaws.com' },
      { key: 'thingName', label: 'Thing Name', placeholder: 'MyDevice' },
    ],
  },
  {
    id: 'custom',
    label: '自定义 HTTP',
    description: 'REST API 网关或私有云',
    fields: [
      { key: 'apiUrl', label: 'API 地址', placeholder: 'https://api.example.com/device' },
      { key: 'apiKey', label: 'API Key', placeholder: '选填' },
    ],
  },
]

/** 可注册 / 批量添加的元件模板 */
export const DEVICE_TEMPLATES = [
  { templateId: 'led', kind: 'led', component: '单色 LED / 灯带', defaultName: '客厅 LED', category: '照明' },
  { templateId: 'rgb', kind: 'rgb', component: 'WS2812 RGB 灯带', defaultName: '氛围 RGB', category: '照明' },
  { templateId: 'relay', kind: 'relay', component: '继电器模块 · 5V', defaultName: '继电器 A', category: '开关' },
  { templateId: 'servo', kind: 'servo', component: 'SG90 舵机', defaultName: '舵机云台', category: '执行器' },
  { templateId: 'sensor', kind: 'sensor', component: 'DHT22 温湿度', defaultName: '温湿度', category: '传感' },
  { templateId: 'buzzer', kind: 'buzzer', component: '有源蜂鸣器', defaultName: '门铃蜂鸣', category: '执行器' },
  { templateId: 'fan', kind: 'fan', component: 'PWM 散热风扇', defaultName: '机箱风扇', category: '执行器' },
  { templateId: 'motor', kind: 'motor', component: 'L298N 直流电机', defaultName: '小电机', category: '执行器' },
  { templateId: 'pir', kind: 'pir', component: 'PIR 人体红外', defaultName: '人体感应', category: '传感' },
  { templateId: 'ultrasonic', kind: 'ultrasonic', component: 'HC-SR04 超声波', defaultName: '测距模块', category: '传感' },
  { templateId: 'soil', kind: 'soil', component: '土壤湿度探头', defaultName: '花盆土壤', category: '传感' },
  { templateId: 'gas', kind: 'gas', component: 'MQ-2 烟雾/气体', defaultName: '烟雾报警', category: '传感' },
  { templateId: 'button', kind: 'button', component: '门磁 / 按键开关', defaultName: '门窗磁', category: '传感' },
  { templateId: 'curtain', kind: 'curtain', component: '电动窗帘电机', defaultName: '卧室窗帘', category: '执行器' },
]

export const KIND_LABEL = {
  led: 'LED',
  rgb: 'RGB',
  relay: '继电器',
  servo: '舵机',
  sensor: '温湿度',
  buzzer: '蜂鸣器',
  fan: '风扇',
  motor: '电机',
  pir: '人体红外',
  ultrasonic: '超声波',
  soil: '土壤湿度',
  gas: '气体',
  button: '门磁',
  curtain: '窗帘',
}

export const KIND_COLORS = {
  led: 'bg-amber-50 text-amber-500',
  rgb: 'bg-fuchsia-50 text-fuchsia-500',
  relay: 'bg-violet-50 text-violet-600',
  servo: 'bg-cyan-50 text-cyan-600',
  sensor: 'bg-emerald-50 text-emerald-600',
  buzzer: 'bg-orange-50 text-orange-500',
  fan: 'bg-sky-50 text-sky-600',
  motor: 'bg-indigo-50 text-indigo-600',
  pir: 'bg-rose-50 text-rose-500',
  ultrasonic: 'bg-teal-50 text-teal-600',
  soil: 'bg-lime-50 text-lime-600',
  gas: 'bg-red-50 text-red-500',
  button: 'bg-slate-100 text-slate-600',
  curtain: 'bg-purple-50 text-purple-600',
}

/** @typedef {'switch'|'dimmer'} LedMode */
/** @typedef {'cw'|'ccw'} ServoDirection */

/** 各类型默认运行时状态 */
export function defaultStateForKind(kind, options = {}) {
  const base = { on: false, online: false }
  switch (kind) {
    case 'led':
      return {
        ...base,
        ledMode: options.ledMode || 'switch',
        brightness: options.brightness ?? 0,
      }
    case 'servo':
      return {
        ...base,
        on: true,
        online: true,
        servoGear: options.servoGear ?? 1,
        servoDirection: options.servoDirection || 'cw',
      }
    case 'sensor':
      return { ...base, temperature: null, humidity: null }
    case 'pir':
      return { ...base, motion: false }
    case 'ultrasonic':
      return { ...base, distance: null }
    case 'soil':
      return { ...base, soilMoisture: null }
    case 'gas':
      return { ...base, gasPpm: null }
    case 'button':
      return { ...base, pressed: false }
    default:
      return base
  }
}

/** 补全旧版持久化设备字段 */
export function normalizeDevice(raw) {
  if (!raw || typeof raw !== 'object') return raw
  const kind = raw.kind || 'led'
  const defaults = defaultStateForKind(kind, raw)
  return {
    ...defaults,
    ...raw,
    cloudProvider: raw.cloudProvider || 'mqtt',
    cloudConfig: raw.cloudConfig && typeof raw.cloudConfig === 'object' ? raw.cloudConfig : {},
    remoteDeviceId: raw.remoteDeviceId ?? null,
  }
}

export function isTelemetryKind(kind) {
  return ['sensor', 'pir', 'ultrasonic', 'soil', 'gas', 'button'].includes(kind)
}

export function getCloudProvider(id) {
  return CLOUD_PROVIDERS.find((p) => p.id === id) || CLOUD_PROVIDERS[0]
}

/** 从注册表单解析 MQTT 主题 */
export function resolveTopicFromCloud(cloudProvider, cloudConfig, fallbackTopic) {
  if (cloudProvider === 'mqtt') {
    const t = (cloudConfig?.topic || fallbackTopic || '').trim()
    return t || null
  }
  return fallbackTopic?.trim() || null
}

/** 构造 MQTT 下发载荷 */
export function buildMqttPayload(device, command) {
  const kind = device.kind
  if (kind === 'led') {
    if (device.ledMode === 'dimmer') {
      return { mode: 'dimmer', brightness: command.brightness ?? device.brightness ?? 0 }
    }
    const on = command.on ?? device.on
    return on ? 'on' : 'off'
  }
  if (kind === 'servo') {
    return {
      gear: command.gear ?? device.servoGear ?? 1,
      direction: command.direction ?? device.servoDirection ?? 'cw',
    }
  }
  if (command.on !== undefined) {
    return command.on ? 'on' : 'off'
  }
  return command
}
