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
    class="nb-card"
    :class="
      open
        ? 'shadow-block shadow-blue-600 dark:shadow-blue-500'
        : 'shadow-block-sm shadow-slate-900 dark:shadow-slate-200'
    "
  >
    <h2>
      <button
        :id="`${id}-header`"
        type="button"
        class="flex w-full items-center justify-between gap-4 px-5 py-4 text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-blue-300 dark:focus-visible:ring-blue-800"
        :class="
          open ? 'cursor-default' : 'hover:bg-slate-200 dark:hover:bg-slate-800'
        "
        :aria-expanded="open"
        :aria-disabled="open"
        :aria-controls="`${id}-panel`"
        @click="$emit('open')"
      >
        <span>
          <span
            class="block font-display text-2xl font-bold text-blue-700 dark:text-blue-300"
            >{{ title }}</span
          >
          <span
            v-if="subtitle"
            class="block text-sm text-slate-600 dark:text-slate-300"
            >{{ subtitle }}</span
          >
        </span>
        <font-awesome-icon
          icon="chevron-down"
          class="h-4 w-4 shrink-0 text-blue-700 transition-transform duration-300 motion-reduce:transition-none dark:text-blue-300"
          :class="{ 'rotate-180': open }"
        />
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
