<script setup>
import { useRouter } from 'vue-router'
import logoUrl from '@/assets/icon/logo.jpg'
import HomeBackground from '@/components/home/HomeBackground.vue'
import HomeTitle from '@/components/home/HomeTitle.vue'

const router = useRouter()

const features = [
  { icon: '💡', text: 'LED 开关 / 调光' },
  { icon: '⚙️', text: '舵机四档控制' },
  { icon: '🌡️', text: '温湿度接收' },
  { icon: '☁️', text: '多云端接入' },
]

function goDashboard() {
  router.push({ name: 'dashboard-profile' })
}
</script>

<template>
  <div
    class="relative min-h-[100dvh] min-h-full w-full overflow-hidden bg-[#fff5f8] font-sans selection:bg-pink-200/60"
  >
    <HomeBackground />

    <div
      class="relative z-10 px-4 sm:px-6 pt-10 sm:pt-12 md:pt-14 pb-10 max-w-6xl mx-auto w-full pointer-events-auto"
    >
      <div class="flex flex-col gap-6 md:gap-8 max-w-5xl">
        <div class="flex flex-row items-start gap-4 sm:gap-6 md:gap-8">
          <div class="flex-1 min-w-0">
            <HomeTitle />
          </div>

          <!-- Logo 卡片 -->
          <div
            class="shrink-0 w-[30%] max-w-[200px] sm:max-w-[220px] md:max-w-[260px] pt-1 md:pt-2 animate-fade-in-up"
            style="animation-delay: 0.15s"
          >
            <div class="relative w-full aspect-square group">
              <div
                class="absolute inset-0 bg-gradient-to-t from-pink-300/40 to-rose-200/20 rounded-[2rem] blur-2xl scale-110 group-hover:scale-115 transition-transform"
                aria-hidden="true"
              />
              <div
                class="relative h-full rounded-[2rem] overflow-hidden border-[5px] border-white shadow-xl shadow-pink-200/70 bg-white ring-4 ring-pink-100/50"
              >
                <img
                  :src="logoUrl"
                  alt="Logo"
                  class="w-full h-full object-cover object-top select-none group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <span
                class="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-white border-2 border-pink-200 flex items-center justify-center text-sm shadow-md animate-wiggle"
              >♡</span>
            </div>
          </div>
        </div>

        <!-- 功能标签 -->
        <div
          class="flex flex-wrap gap-2 animate-fade-in-up"
          style="animation-delay: 0.25s"
        >
          <span
            v-for="f in features"
            :key="f.text"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 border border-pink-100 text-xs font-semibold text-pink-600/90 shadow-sm"
          >
            <span>{{ f.icon }}</span>
            {{ f.text }}
          </span>
        </div>

        <!-- 进入按钮 -->
        <div class="animate-fade-in-up" style="animation-delay: 0.35s">
          <button
            type="button"
            class="group relative w-full sm:w-auto px-12 py-4 rounded-[1.25rem] bg-gradient-to-r from-pink-400 via-rose-400 to-pink-500 text-white font-bold text-base shadow-lg shadow-pink-300/50 hover:shadow-pink-300/70 hover:brightness-105 active:scale-[0.98] transition-all overflow-hidden"
            @click="goDashboard"
          >
            <span
              class="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"
            />
            <span class="relative flex items-center justify-center gap-2">
              进入仪表盘
              <span class="text-lg group-hover:translate-x-0.5 transition-transform">→</span>
            </span>
          </button>
          <p class="text-pink-400/70 text-xs mt-3 pl-1">
            点击开始 · 柔和粉白主题 · 支持 MQTT 与主流云平台
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
