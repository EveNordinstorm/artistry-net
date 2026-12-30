<script>
export default {
  name: "PageHeader",
  props: {
    title: { type: String, required: true },
    subtitle: { type: String, default: "" },
    icon: { type: String, required: true },
    tone: { type: String, default: "red" },
  },
};
</script>

<template>
  <header
    class="nb-outline relative mb-8 overflow-hidden shadow-block"
    :class="
      tone === 'blue'
        ? 'bg-blue-600 shadow-red-500'
        : 'bg-red-600 shadow-blue-600 dark:shadow-blue-500'
    "
  >
    <font-awesome-icon
      :icon="icon"
      aria-hidden="true"
      class="absolute -right-6 -top-4 h-40 w-40 -rotate-12 text-white/20 sm:h-56 sm:w-56"
    />
    <div class="relative px-5 py-8 sm:px-8 sm:py-10">
      <p class="nb-label text-white/80">Artistry Net</p>
      <h1
        class="mt-1 font-display text-5xl font-bold uppercase leading-none tracking-tight text-white sm:text-7xl"
      >
        {{ title }}
      </h1>
      <p v-if="subtitle" class="mt-3 font-medium text-white">
        {{ subtitle }}
      </p>
    </div>
    <div
      aria-hidden="true"
      class="h-3 border-t-2 border-slate-900 bg-gradient-to-r from-red-400 to-blue-500 dark:border-slate-200"
    ></div>
  </header>
</template>
