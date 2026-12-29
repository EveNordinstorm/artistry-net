<script>
import { mapState, mapMutations } from "vuex";

export default {
  name: "Toast",
  computed: {
    ...mapState(["toast"]),
  },
  watch: {
    "toast.id"() {
      this.startTimer();
    },
    "$route.path"() {
      this.hideToast();
    },
  },
  beforeUnmount() {
    this.stopTimer();
  },
  methods: {
    ...mapMutations(["hideToast"]),
    startTimer() {
      this.stopTimer();
      if (this.toast) {
        this.timer = setTimeout(
          this.hideToast,
          this.toast.requiresAccount ? 7000 : 4000,
        );
      }
    },
    stopTimer() {
      clearTimeout(this.timer);
    },
    goToLogin() {
      this.$router.push({
        path: "/login",
        query: { redirect: this.$route.fullPath },
      });
    },
  },
};
</script>

<template>
  <div
    role="status"
    class="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex justify-center p-4 sm:justify-end sm:p-6"
  >
    <Transition
      enter-active-class="transition duration-300 ease-out motion-reduce:transition-none"
      enter-from-class="translate-y-4 opacity-0"
      leave-active-class="transition duration-500 ease-in motion-reduce:transition-none"
      leave-to-class="opacity-0"
    >
      <div
        v-if="toast"
        class="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border-2 border-blue-600 bg-white p-4 shadow-lg dark:border-blue-500 dark:bg-gray-800"
        @mouseenter="stopTimer"
        @mouseleave="startTimer"
        @focusin="stopTimer"
        @focusout="startTimer"
      >
        <div class="min-w-0 flex-1">
          <p
            v-if="toast.requiresAccount"
            class="text-lg font-bold text-blue-700 dark:text-blue-300"
          >
            Account required
          </p>
          <p class="text-gray-900 dark:text-white">{{ toast.message }}</p>
          <button
            v-if="toast.requiresAccount"
            type="button"
            class="mt-3 rounded-lg bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-gradient-to-br focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800"
            @click="goToLogin"
          >
            Login or register
          </button>
        </div>
        <button
          type="button"
          aria-label="Dismiss"
          class="-mr-1 -mt-1 shrink-0 rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-300 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white dark:focus:ring-blue-800"
          @click="hideToast"
        >
          <svg
            class="h-3 w-3"
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 14 14"
          >
            <path
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="m1 1 12 12M13 1 1 13"
            />
          </svg>
        </button>
      </div>
    </Transition>
  </div>
</template>
