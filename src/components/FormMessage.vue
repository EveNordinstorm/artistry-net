<script>
export default {
  name: "FormMessage",
  props: {
    message: { type: String, required: true },
    success: { type: Boolean, default: false },
  },
};
</script>

<template>
  <p
    :role="success ? 'status' : 'alert'"
    class="nb-outline mt-5 flex items-center gap-3 px-4 py-3 font-bold text-white"
    :class="success ? 'bg-green-600' : 'bg-red-600'"
  >
    <font-awesome-icon
      :icon="success ? 'check-circle' : 'circle-xmark'"
      class="shrink-0 text-xl"
    />
    <span class="min-w-0 break-words">{{ message }}</span>
  </p>
</template>
