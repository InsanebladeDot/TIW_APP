import { watch, onMounted, onUnmounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useMqttStore } from '@/stores/mqtt'
import { useDeviceStore } from '@/stores/device'
import {
  startMqttBridge,
  stopMqttBridge,
  reconnectMqttBridge,
  resubscribeMqttTopics,
} from '@/services/mqttClient'

/** Dashboard 挂载时启停 MQTT 桥接 */
export function useMqttBridge() {
  const mqttStore = useMqttStore()
  const deviceStore = useDeviceStore()
  const { syncEnabled, defaultTopic } = storeToRefs(mqttStore)

  watch([syncEnabled, defaultTopic], () => {
    if (syncEnabled.value) reconnectMqttBridge()
    else stopMqttBridge()
  })

  watch(
    () => deviceStore.items.map((d) => mqttStore.resolveDeviceTopic(d)).join(','),
    () => resubscribeMqttTopics(),
  )

  onMounted(() => {
    if (syncEnabled.value) startMqttBridge()
  })

  onUnmounted(() => stopMqttBridge())
}
