<script>
export default {
  name: "AccordionItem",
  props: {
    id: { type: String, required: true },
    title: { type: String, required: true },
    subtitle: { type: String, default: "" },
    open: { type: Boolean, default: false },
  },
  emits: ["open"],
};
</script>

<template>
  <section
    class="overflow-hidden rounded-xl border-2 bg-white shadow-sm transition-colors dark:bg-gray-800"
    :class="
      open
        ? 'border-blue-600 dark:border-blue-500'
        : 'border-gray-200 hover:border-blue-400 dark:border-gray-700 dark:hover:border-blue-500'
    "
  >
    <h2>
      <button
        :id="`${id}-header`"
        type="button"
        class="flex w-full items-center justify-between gap-4 px-5 py-4 text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-blue-300 dark:focus-visible:ring-blue-800"
        :class="
          open ? 'cursor-default' : 'hover:bg-blue-50 dark:hover:bg-gray-700'
        "
        :aria-expanded="open"
        :aria-disabled="open"
        :aria-controls="`${id}-panel`"
        @click="$emit('open')"
      >
        <span>
          <span
            class="block text-xl font-bold text-blue-700 dark:text-blue-300"
            >{{ title }}</span
          >
          <span
            v-if="subtitle"
            class="block text-sm text-gray-600 dark:text-gray-300"
            >{{ subtitle }}</span
          >
        </span>
        <svg
          class="h-4 w-4 shrink-0 text-blue-700 transition-transform duration-300 motion-reduce:transition-none dark:text-blue-300"
          :class="{ 'rotate-180': open }"
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 10 6"
        >
          <path
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="m1 1 4 4 4-4"
          />
        </svg>
      </button>
    </h2>

    <div
      :id="`${id}-panel`"
      role="region"
      :aria-labelledby="`${id}-header`"
      :inert="!open"
      class="grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none"
      :class="open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'"
    >
      <div class="min-h-0 overflow-hidden">
        <div class="px-5 pb-5">
          <slot />
        </div>
      </div>
    </div>
  </section>
</template>
