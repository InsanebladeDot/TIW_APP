<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import logoUrl from '@/assets/icon/logo.jpg'

const route = useRoute()
const router = useRouter()

const menuItems = [
  {
    id: 'profile',
    name: 'dashboard-profile',
    label: '个人信息',
    title: '个人信息',
    icon: 'user',
  },
  {
    id: 'preferences',
    name: 'dashboard-preferences',
    label: '偏好设置',
    title: '音量与语言',
    icon: 'settings',
  },
  {
    id: 'devices',
    name: 'dashboard-devices',
    label: '设备控制',
    title: '元件与开关',
    icon: 'chip',
  },
]

const activeId = computed(() => route.meta.menuId || 'profile')

function go(name) {
  router.push({ name })
}

function goHome() {
  router.push({ name: 'home' })
}
</script>

<template>
  <div
    class="h-full flex flex-col p-2 md:p-4 gap-2 overflow-hidden"
  >
    <div class="hidden md:flex items-center gap-2 px-3 py-4 mb-2 shrink-0">
      <div
        class="w-8 h-8 rounded-lg overflow-hidden border border-pink-100 shadow-md shrink-0 bg-white"
      >
        <img :src="logoUrl" alt="" class="w-full h-full object-cover" />
      </div>
      <h2 class="text-sm font-black text-slate-700 tracking-wider uppercase">
        Options
      </h2>
    </div>

    <nav class="flex flex-col gap-2 flex-1 min-h-0 overflow-hidden">
      <button
        v-for="item in menuItems"
        :key="item.id"
        type="button"
        :title="item.title"
        :class="[
          'flex items-center justify-center md:justify-start gap-3 px-3 py-3 md:px-4 md:py-3 rounded-xl font-bold text-sm transition-all duration-200 shrink-0',
          activeId === item.id
            ? 'text-pink-500 shadow-md border border-pink-100 bg-white'
            : 'text-slate-400 border border-transparent hover:bg-white/60 hover:text-slate-700',
        ]"
        @click="go(item.name)"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          class="shrink-0"
          aria-hidden="true"
        >
          <template v-if="item.icon === 'user'">
            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </template>
          <template v-else-if="item.icon === 'settings'">
            <path
              d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"
            />
            <circle cx="12" cy="12" r="3" />
          </template>
          <template v-else-if="item.icon === 'chip'">
            <rect x="4" y="4" width="16" height="16" rx="2" />
            <path d="M9 9h6v6H9z" />
            <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
          </template>
        </svg>
        <span class="hidden md:inline">{{ item.label }}</span>
      </button>
    </nav>

    <div class="mt-auto pt-4 border-t border-slate-100 shrink-0">
      <button
        type="button"
        class="w-full flex items-center justify-center md:justify-start gap-2 px-3 py-2 text-xs font-bold text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100/50"
        @click="goHome"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
        <span class="hidden md:inline">返回首页</span>
      </button>
    </div>
  </div>
</template>
