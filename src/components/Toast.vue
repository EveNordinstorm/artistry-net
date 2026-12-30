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
        class="pointer-events-auto flex w-full max-w-sm items-start gap-3 nb-card p-4 shadow-block shadow-blue-600 dark:shadow-blue-500"
        @mouseenter="stopTimer"
        @mouseleave="startTimer"
        @focusin="stopTimer"
        @focusout="startTimer"
      >
        <div class="min-w-0 flex-1">
          <p
            v-if="toast.requiresAccount"
            class="font-display text-lg font-bold text-blue-700 dark:text-blue-300"
          >
            Account required
          </p>
          <p class="font-medium text-slate-900 dark:text-white">{{ toast.message }}</p>
          <button
            v-if="toast.requiresAccount"
            type="button"
            class="nb-btn mt-3 bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 px-4 py-2 text-sm hover:bg-gradient-to-br"
            @click="goToLogin"
          >
            Login or register
          </button>
        </div>
        <button
          type="button"
          aria-label="Dismiss"
          class="-mr-1 -mt-1 shrink-0 p-2 text-slate-600 hover:bg-slate-200 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          @click="hideToast"
        >
          <font-awesome-icon
            icon="xmark"
            class="block h-3 w-3"
          />
        </button>
      </div>
    </Transition>
  </div>
</template>
