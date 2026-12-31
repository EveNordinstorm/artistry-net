<script>
export default {
  name: "Pagination",
  props: {
    page: { type: Number, required: true },
    totalPages: { type: Number, default: null },
    hasNext: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
  },
  emits: ["change"],
};
</script>

<template>
  <nav
    aria-label="Pages"
    class="mt-8 flex items-center justify-center gap-3 sm:gap-5"
  >
    <button
      type="button"
      class="nb-btn bg-blue-600 px-3 py-2 text-sm hover:bg-blue-700 disabled:pointer-events-none disabled:bg-slate-400 disabled:shadow-none dark:disabled:bg-slate-600 sm:px-4"
      :disabled="disabled || page <= 1"
      @click="$emit('change', page - 1)"
    >
      <font-awesome-icon icon="chevron-left" class="h-3 w-3" />
      Previous
    </button>
    <p
      class="nb-label text-slate-900 dark:text-white"
      aria-live="polite"
    >
      Page {{ page
      }}<template v-if="totalPages"> of {{ totalPages }}</template>
    </p>
    <button
      type="button"
      class="nb-btn bg-blue-600 px-3 py-2 text-sm hover:bg-blue-700 disabled:pointer-events-none disabled:bg-slate-400 disabled:shadow-none dark:disabled:bg-slate-600 sm:px-4"
      :disabled="disabled || !hasNext"
      @click="$emit('change', page + 1)"
    >
      Next
      <font-awesome-icon icon="chevron-right" class="h-3 w-3" />
    </button>
  </nav>
</template>
