<template>
  <div
    class="absolute inset-0 w-full h-full bg-gradient-to-br from-[#fff5f8] via-[#fff0f5] to-[#ffe4ec] overflow-hidden font-sans select-none pointer-events-none"
  >
    <!-- 柔和斜纹 -->
    <div
      class="absolute inset-0 opacity-[0.07]"
      style="
        background-image: linear-gradient(
          45deg,
          rgb(251, 182, 206) 25%,
          transparent 25%,
          transparent 50%,
          rgb(251, 182, 206) 50%,
          rgb(251, 182, 206) 75%,
          transparent 75%,
          transparent
        );
        background-size: 48px 48px;
      "
    />

    <!-- 大光晕 -->
    <div
      class="absolute -top-[20%] -right-[10%] w-[55%] h-[55%] rounded-full bg-pink-200/30 blur-3xl animate-float-slow"
    />
    <div
      class="absolute -bottom-[15%] -left-[10%] w-[50%] h-[50%] rounded-full bg-rose-100/40 blur-3xl animate-float-slower"
    />

    <!-- 装饰圆环 -->
    <div
      class="absolute top-[-8%] left-[-8%] w-[45%] h-[45%] rounded-full border-[16px] border-white/50 animate-spin-reverse"
    />
    <div
      class="absolute bottom-[10%] right-[5%] w-24 h-24 rounded-full border-4 border-pink-200/40 animate-float-slow"
    />

    <!-- 漂浮爱心 -->
    <span class="absolute top-[18%] right-[22%] text-2xl opacity-40 animate-float-heart">♡</span>
    <span class="absolute top-[42%] left-[8%] text-xl opacity-30 animate-float-heart-delay">♥</span>
    <span class="absolute bottom-[28%] right-[12%] text-lg opacity-25 animate-float-heart">♡</span>
    <span class="absolute top-[65%] left-[18%] text-sm opacity-20 animate-float-heart-delay">✦</span>

    <!-- 云朵 -->
    <div class="absolute top-[12%] left-[55%] animate-float-slow opacity-60">
      <div class="flex gap-1">
        <div class="w-10 h-10 rounded-full bg-white/70 shadow-sm" />
        <div class="w-14 h-12 -ml-4 mt-2 rounded-full bg-white/80 shadow-sm" />
        <div class="w-8 h-8 -ml-3 rounded-full bg-white/60 shadow-sm" />
      </div>
    </div>
    <div class="absolute bottom-[18%] left-[35%] animate-float-slower opacity-50 scale-75">
      <div class="flex gap-1">
        <div class="w-8 h-8 rounded-full bg-white/70" />
        <div class="w-12 h-10 -ml-3 mt-1 rounded-full bg-white/75" />
      </div>
    </div>
  </div>
</template>
