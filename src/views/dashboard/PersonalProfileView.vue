<script setup>
import { ref } from 'vue'
import logoUrl from '@/assets/icon/logo.jpg'

const nickname = ref('主人')
const email = ref('')
const bio = ref('物联网控制台 · 柔和 Gal 风格')
</script>

<template>
  <div class="max-w-2xl mx-auto p-4 md:p-8 pb-12">
    <h1 class="text-xl font-bold text-slate-800 mb-6">个人信息</h1>

    <div
      class="rounded-2xl bg-white border border-slate-100 shadow-sm p-6 md:p-8 space-y-6"
    >
      <div class="flex flex-col sm:flex-row items-center gap-6">
        <div
          class="w-28 h-28 rounded-2xl overflow-hidden border-4 border-white shadow-lg ring-2 ring-pink-100 shrink-0 bg-white"
        >
          <img
            :src="logoUrl"
            alt="头像"
            class="w-full h-full object-cover object-top"
          />
        </div>
        <div class="flex-1 text-center sm:text-left space-y-1">
          <p class="text-sm text-slate-500">当前头像使用应用图标</p>
          <p class="text-xs text-slate-400">可后续替换为上传图片</p>
        </div>
      </div>

      <div>
        <label class="block text-sm font-semibold text-slate-700 mb-2"
          >昵称</label
        >
        <input
          v-model="nickname"
          type="text"
          class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/80 focus:outline-none focus:ring-2 focus:ring-pink-200/80"
        />
      </div>

      <div>
        <label class="block text-sm font-semibold text-slate-700 mb-2"
          >邮箱</label
        >
        <input
          v-model="email"
          type="email"
          placeholder="选填"
          class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/80 focus:outline-none focus:ring-2 focus:ring-pink-200/80 placeholder:text-slate-400"
        />
      </div>

      <div>
        <label class="block text-sm font-semibold text-slate-700 mb-2"
          >简介</label
        >
        <textarea
          v-model="bio"
          rows="3"
          class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/80 focus:outline-none focus:ring-2 focus:ring-pink-200/80 resize-y"
        />
      </div>

      <div class="flex justify-end pt-2">
        <button
          type="button"
          class="px-6 py-2.5 rounded-xl bg-pink-500 text-white text-sm font-semibold shadow-md hover:bg-pink-600 transition-colors"
        >
          保存
        </button>
      </div>
    </div>
  </div>
</template>
