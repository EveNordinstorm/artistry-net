<script>
export default {
  name: "ImageCarousel",
  props: {
    images: { type: Array, required: true },
    alt: { type: String, required: true },
  },
  data() {
    return {
      index: 0,
    };
  },
  beforeUnmount() {
    clearTimeout(this.settleTimer);
  },
  methods: {
    goTo(index) {
      const target = Math.min(Math.max(index, 0), this.images.length - 1);
      this.target = target;
      const { track } = this.$refs;
      track.scrollTo({
        left: target * track.clientWidth,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
    },
    step(change) {
      this.goTo((this.target ?? this.index) + change);
    },
    handleScroll() {
      const { track } = this.$refs;
      this.index = Math.round(track.scrollLeft / track.clientWidth);
      clearTimeout(this.settleTimer);
      this.settleTimer = setTimeout(() => (this.target = undefined), 150);
    },
  },
};
</script>

<template>
  <div
    class="relative mt-5 overflow-hidden rounded-lg border-2 border-gray-200 bg-gray-100 dark:border-gray-700 dark:bg-gray-900"
    :role="images.length > 1 ? 'group' : null"
    :aria-roledescription="images.length > 1 ? 'carousel' : null"
    :aria-label="images.length > 1 ? `${alt}s` : null"
  >
    <div
      ref="track"
      class="flex aspect-square max-h-[36rem] w-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden sm:aspect-[4/3] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      @scroll.passive="handleScroll"
    >
      <div
        v-for="(image, i) in images"
        :key="image"
        class="relative h-full w-full shrink-0 snap-center snap-always overflow-hidden"
      >
        <!-- A blurred copy fills the background -->
        <img
          :src="image"
          alt=""
          aria-hidden="true"
          loading="lazy"
          class="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-xl"
        />
        <img
          :src="image"
          :alt="images.length > 1 ? `${alt} ${i + 1} of ${images.length}` : alt"
          loading="lazy"
          class="relative h-full w-full object-contain"
        />
      </div>
    </div>

    <template v-if="images.length > 1">
      <p
        aria-hidden="true"
        class="absolute right-3 top-3 rounded-full bg-black/60 px-3 py-1 text-sm font-medium text-white"
      >
        {{ index + 1 }} / {{ images.length }}
      </p>

      <button
        v-for="{ label, change, position, path } in [
          {
            label: 'Previous image',
            change: -1,
            position: 'left-3',
            path: 'M5 1 1 5l4 4',
          },
          {
            label: 'Next image',
            change: 1,
            position: 'right-3',
            path: 'm1 9 4-4-4-4',
          },
        ]"
        :key="label"
        type="button"
        :aria-label="label"
        :disabled="!images[index + change]"
        class="absolute top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg transition hover:bg-blue-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-300 disabled:pointer-events-none disabled:opacity-0"
        :class="position"
        @click="step(change)"
      >
        <svg
          class="h-4 w-4"
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 6 10"
        >
          <path
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            :d="path"
          />
        </svg>
      </button>

      <div
        class="absolute bottom-3 left-1/2 flex -translate-x-1/2 rounded-full bg-black/60 px-1"
      >
        <button
          v-for="(image, i) in images"
          :key="image"
          type="button"
          :aria-label="`Go to image ${i + 1}`"
          :aria-current="i === index"
          class="group rounded-full p-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
          @click="goTo(i)"
        >
          <span
            class="block h-2.5 w-2.5 rounded-full transition"
            :class="
              i === index ? 'bg-white' : 'bg-white/40 group-hover:bg-white/70'
            "
          ></span>
        </button>
      </div>
    </template>
  </div>
</template>
