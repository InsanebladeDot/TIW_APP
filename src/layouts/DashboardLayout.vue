<script setup>
import DashboardSidebar from '@/components/dashboard/DashboardSidebar.vue'
import { useMqttBridge } from '@/composables/useMqttBridge'
import { useDeviceStore } from '@/stores/device'

useMqttBridge()
useDeviceStore().hydrateItems()
</script>

<template>
  <div
    class="h-full min-h-[100dvh] flex flex-row bg-[#f3f2f5] text-slate-700 overflow-hidden"
  >
    <!-- Sidebar：固定高度，内部不滚动 -->
    <aside
      class="h-full min-h-0 w-16 md:w-64 shrink-0 flex flex-col overflow-hidden border-r border-slate-100 bg-slate-50/80"
    >
      <DashboardSidebar />
    </aside>

    <!-- Main：仅主区域可纵向滚动 -->
    <main class="flex-1 min-h-0 min-w-0 flex flex-col">
      <div
        class="flex-1 overflow-y-auto overflow-x-hidden overscroll-y-contain"
      >
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </main>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
