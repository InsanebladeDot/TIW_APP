<template>
  <div class="animate-fade-in-up pointer-events-auto w-full min-w-0">
    <div
      class="flex flex-col items-start relative select-none scale-[0.52] xs:scale-[0.6] sm:scale-[0.75] md:scale-100 origin-top-left transition-transform duration-500"
    >
      <!-- 顶部标签 -->
      <div
        class="text-pink-400 font-bold tracking-[0.25em] text-xs sm:text-sm mb-3 md:mb-4 ml-1 flex items-center gap-2"
      >
        <span class="text-lg animate-wiggle">🌸</span>
        <span class="h-[1px] w-6 md:w-8 bg-pink-300/80" />
        <span class="text-pink-500/90">IoT 可爱控制台</span>
        <span class="h-[1px] w-6 md:w-8 bg-pink-300/80" />
        <span class="text-lg animate-wiggle-delay">✨</span>
      </div>

      <!-- 主标题：粉白渐变 -->
      <div class="relative transform -rotate-2 hover:rotate-0 transition-transform duration-500">
        <h1
          class="font-sans font-black text-5xl sm:text-6xl md:text-[5.5rem] lg:text-[6.5rem] leading-[0.85] tracking-tight relative z-10"
        >
          <span
            class="block text-transparent bg-clip-text bg-gradient-to-br from-[#fda4af] via-[#fb7185] to-[#f43f5e] drop-shadow-[3px_3px_0px_rgba(255,228,235,1)]"
            style="-webkit-text-stroke: 3px white; paint-order: stroke"
          >
            Web
          </span>
          <span
            class="block ml-8 sm:ml-12 md:ml-16 mt-1 text-transparent bg-clip-text bg-gradient-to-br from-[#fbcfe8] via-[#f9a8d4] to-[#ec4899] drop-shadow-[3px_3px_0px_rgba(255,240,245,1)]"
            style="-webkit-text-stroke: 3px white; paint-order: stroke"
          >
            Things
          </span>
        </h1>

        <!-- 装饰爱心 -->
        <div
          class="absolute top-[20%] left-[72%] md:left-[68%] z-20 transform rotate-12 animate-bounce-soft"
        >
          <span
            class="text-4xl sm:text-5xl md:text-6xl text-pink-300 drop-shadow-[2px_2px_0_white]"
          >♥</span>
        </div>

        <!-- 小贴纸 -->
        <div
          class="absolute -bottom-2 left-[40%] px-3 py-1 rounded-full bg-white/90 border-2 border-pink-200 text-[10px] sm:text-xs font-bold text-pink-500 shadow-sm rotate-3"
        >
          kawaii mode ♡
        </div>
      </div>

      <p class="mt-6 md:mt-8 text-sm md:text-base text-pink-400/80 font-medium max-w-xs leading-relaxed pl-1">
        粉粉白白的物联网小助手<br />
        连接云端 · 控制元件 · 接收传感数据
      </p>
    </div>
  </div>
</template>
