<script>
const SHOW_AFTER = 300;

export default {
  name: "ScrollTopButton",
  props: {
    show: { type: Boolean, default: null },
    // Sits above another floating button
    raised: { type: Boolean, default: false },
  },
  data() {
    return { scrolled: false };
  },
  computed: {
    visible() {
      return this.show ?? this.scrolled;
    },
  },
  mounted() {
    this.onScroll();
    window.addEventListener("scroll", this.onScroll, { passive: true });
  },
  beforeUnmount() {
    window.removeEventListener("scroll", this.onScroll);
  },
  methods: {
    onScroll() {
      this.scrolled = window.scrollY > SHOW_AFTER;
    },
    scrollToTop() {
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    },
  },
};
</script>

<template>
  <Transition
    enter-active-class="transition duration-200 ease-out motion-reduce:transition-none"
    enter-from-class="translate-y-4 opacity-0"
    leave-active-class="transition duration-150 ease-in motion-reduce:transition-none"
    leave-to-class="translate-y-4 opacity-0"
  >
    <button
      v-if="visible"
      type="button"
      aria-label="Back to top"
      title="Back to top"
      class="nb-btn fixed right-5 z-40 h-12 w-12 bg-blue-600 !p-0 hover:bg-blue-700 sm:right-6"
      :class="raised ? 'bottom-24' : 'bottom-5 sm:bottom-6'"
      @click="scrollToTop"
    >
      <font-awesome-icon icon="arrow-up" class="h-5 w-5" />
    </button>
  </Transition>
</template>
