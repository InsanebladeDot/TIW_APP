<script setup>
defineProps({
  device: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['toggle'])
</script>

<template>
  <article
    class="flex items-center gap-4 rounded-2xl bg-white border border-slate-100 shadow-sm p-4 md:p-5"
  >
    <div
      class="flex items-center justify-center w-14 h-14 rounded-xl shrink-0"
      :class="
        device.kind === 'led'
          ? 'bg-amber-50 text-amber-500'
          : device.kind === 'relay'
            ? 'bg-violet-50 text-violet-600'
            : device.kind === 'servo'
              ? 'bg-cyan-50 text-cyan-600'
              : 'bg-emerald-50 text-emerald-600'
      "
    >
      <svg
        v-if="device.kind === 'led'"
        viewBox="0 0 24 24"
        class="w-8 h-8"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          d="M12 2a7 7 0 0 0-4 12.74V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.26A7 7 0 0 0 12 2zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10z"
        />
        <circle
          cx="12"
          cy="9"
          r="2.5"
          :class="device.on ? 'opacity-100' : 'opacity-30'"
        />
      </svg>
      <svg
        v-else-if="device.kind === 'relay'"
        viewBox="0 0 24 24"
        class="w-8 h-8"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
      >
        <rect x="4" y="6" width="16" height="12" rx="2" />
        <path d="M9 10v4M15 10v4" />
        <circle cx="9" cy="12" r="1" fill="currentColor" />
        <circle cx="15" cy="12" r="1" fill="currentColor" />
      </svg>
      <svg
        v-else-if="device.kind === 'servo'"
        viewBox="0 0 24 24"
        class="w-8 h-8"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
      >
        <rect x="5" y="10" width="14" height="8" rx="1" />
        <path d="M12 10V6M9 6h6" />
        <circle cx="12" cy="14" r="2" />
      </svg>
      <svg
        v-else
        viewBox="0 0 24 24"
        class="w-8 h-8"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
      >
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <path d="M8 12h8M12 8v8" />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
      </svg>
    </div>

    <div class="flex-1 min-w-0">
      <h2 class="font-bold text-slate-800 truncate">{{ device.name }}</h2>
      <p class="text-xs text-slate-500 mt-0.5">{{ device.component }}</p>
      <p class="text-[11px] text-slate-400 mt-1">
        <span class="inline-flex items-center gap-1">
          <span
            class="inline-block w-2 h-2 rounded-full"
            :class="
              device.online
                ? 'bg-emerald-400 shadow-[0_0_6px_#34d399]'
                : 'bg-slate-300'
            "
          />
          {{ device.online ? '在线' : '离线' }}
        </span>
        <span class="mx-1.5 text-slate-300">·</span>
        <span
          class="inline-flex items-center gap-1"
        >
          <span
            class="inline-block w-2 h-2 rounded-full"
            :class="device.on ? 'bg-pink-400' : 'bg-slate-300'"
          />
          {{ device.on ? '通路' : '断开' }}
        </span>
      </p>
    </div>

    <button
      type="button"
      role="switch"
      :aria-checked="device.on"
      class="relative w-12 h-7 rounded-full transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-300"
      :class="device.on ? 'bg-pink-500' : 'bg-slate-200'"
      @click="emit('toggle', device.id)"
    >
      <span
        class="absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white shadow transition-transform"
        :class="device.on ? 'translate-x-5' : 'translate-x-0'"
      />
    </button>
  </article>
</template>
