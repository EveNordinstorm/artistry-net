<script>
import Publish from "./Publish.vue";

export default {
  name: "FloatingPublish",
  components: {
    Publish,
  },
  emits: ["postCreated"],
  data() {
    return {
      scrolledPast: false,
      open: false,
      placeholderHeight: 0,
    };
  },
  mounted() {
    this.observer = new IntersectionObserver(
      ([entry]) => {
        this.scrolledPast =
          !entry.isIntersecting && entry.boundingClientRect.top < 0;
        if (!this.scrolledPast) this.open = false;
      },
      { rootMargin: "-64px 0px 0px 0px" },
    );
    this.observer.observe(this.$refs.placeholder);
  },
  beforeUnmount() {
    this.observer.disconnect();
  },
  methods: {
    async expand() {
      if (!sessionStorage.getItem("authToken")) {
        this.$store.commit(
          "showAccountToast",
          "publish posts or list products",
        );
        return;
      }
      this.placeholderHeight = this.$refs.placeholder.offsetHeight;
      this.open = true;
      await this.$nextTick();
      [...this.$refs.panel.querySelectorAll("textarea")]
        .find((field) => field.offsetParent)
        ?.focus({ preventScroll: true });
    },
    async collapse() {
      if (!this.open) return;
      this.open = false;
      await this.$nextTick();
      this.$refs.createButton?.focus({ preventScroll: true });
    },
    handlePostCreated(post) {
      this.$emit("postCreated", post);
      this.confirm("Post published");
    },
    handleProductCreated() {
      this.confirm("Product listing added to Market");
    },
    confirm(message) {
      if (!this.open) return;
      this.collapse();
      this.$store.commit("showToast", message);
    },
  },
};
</script>

<template>
  <div
    ref="placeholder"
    :style="open ? { height: `${placeholderHeight}px` } : null"
  >
    <div
      id="publish-panel"
      ref="panel"
      :class="
        open &&
        'fixed inset-x-4 bottom-4 z-40 max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-xl shadow-2xl ring-4 ring-white motion-safe:animate-slide-up dark:ring-gray-900 sm:left-auto sm:right-6 sm:bottom-6 sm:w-[28rem]'
      "
      @keydown.esc="collapse"
    >
      <Publish
        :collapsible="open"
        @collapse="collapse"
        @postCreated="handlePostCreated"
        @productCreated="handleProductCreated"
      />
    </div>
  </div>

  <Transition
    enter-active-class="transition duration-200 ease-out motion-reduce:transition-none"
    enter-from-class="translate-y-4 opacity-0"
    leave-active-class="transition duration-150 ease-in motion-reduce:transition-none"
    leave-to-class="translate-y-4 opacity-0"
  >
    <button
      v-if="scrolledPast && !open"
      ref="createButton"
      type="button"
      aria-controls="publish-panel"
      aria-expanded="false"
      class="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full bg-gradient-to-r from-red-400 to-red-600 px-5 py-3 text-lg font-bold text-white shadow-lg hover:bg-gradient-to-br focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800 sm:bottom-6 sm:right-6"
      @click="expand"
    >
      <svg
        class="h-4 w-4"
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 18 18"
      >
        <path
          stroke="currentColor"
          stroke-linecap="round"
          stroke-width="3"
          d="M9 2v14M2 9h14"
        />
      </svg>
      Create
    </button>
  </Transition>
</template>
