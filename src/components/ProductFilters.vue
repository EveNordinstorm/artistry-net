<script>
import { PRODUCT_CATEGORIES } from "../utilities/categories";

const EMPTY = { search: "", category: "", minPrice: "", maxPrice: "" };
const TYPING_DELAY = 350;

export default {
  name: "ProductFilters",
  props: {
    modelValue: { type: Object, required: true },
  },
  emits: ["update:modelValue"],
  data() {
    return {
      form: { ...EMPTY, ...this.modelValue },
      categories: PRODUCT_CATEGORIES,
      typingDelay: TYPING_DELAY,
    };
  },
  computed: {
    priceError() {
      const { minPrice, maxPrice } = this.form;
      if (minPrice < 0 || maxPrice < 0) return "Prices can't be negative.";
      if (minPrice !== "" && maxPrice !== "" && minPrice > maxPrice) {
        return "The minimum price can't be more than the maximum.";
      }
      return "";
    },
    isActive() {
      return Object.values(this.form).some((value) => value !== "");
    },
  },
  watch: {
    modelValue(filters) {
      if (JSON.stringify(filters) !== JSON.stringify(this.cleaned())) {
        clearTimeout(this.timer);
        this.form = { ...EMPTY, ...filters };
      }
    },
  },
  beforeUnmount() {
    clearTimeout(this.timer);
  },
  methods: {
    cleaned() {
      const filters = {};
      Object.entries(this.form).forEach(([key, value]) => {
        const text = String(value ?? "").trim();
        if (text) filters[key] = text;
      });
      return filters;
    },
    update(delay = 0) {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        if (!this.priceError) this.$emit("update:modelValue", this.cleaned());
      }, delay);
    },
    clear() {
      this.form = { ...EMPTY };
      this.update();
    },
  },
};
</script>

<template>
  <form
    role="search"
    aria-label="Search and filter products"
    class="nb-card mb-8 p-4 shadow-block-sm shadow-slate-900 dark:shadow-slate-200"
    @submit.prevent="update()"
  >
    <div class="nb-field flex items-center">
      <font-awesome-icon
        icon="magnifying-glass"
        class="ml-3 h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400"
      />
      <input
        v-model="form.search"
        type="search"
        aria-label="Search products"
        placeholder="Search by title or artist"
        class="block w-full flex-1 border-0 bg-transparent py-2 pl-3 text-slate-900 placeholder:text-slate-500 focus:ring-0 dark:text-white dark:placeholder:text-slate-400"
        @input="update(typingDelay)"
      />
    </div>

    <div class="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
      <label class="col-span-2">
        <span class="nb-label mb-1.5 block text-slate-700 dark:text-slate-300"
          >Category</span
        >
        <select
          v-model="form.category"
          class="nb-input block w-full py-2 pl-3 pr-9 text-sm"
          @change="update()"
        >
          <option value="">All categories</option>
          <option v-for="category in categories" :key="category">
            {{ category }}
          </option>
        </select>
      </label>
      <label
        v-for="[field, label, placeholder] in [
          ['minPrice', 'Min price (£)', '0'],
          ['maxPrice', 'Max price (£)', 'Any'],
        ]"
        :key="field"
      >
        <span
          class="nb-label mb-1.5 block text-slate-700 dark:text-slate-300"
          >{{ label }}</span
        >
        <input
          v-model="form[field]"
          type="number"
          min="0"
          step="0.01"
          inputmode="decimal"
          :placeholder="placeholder"
          class="nb-input block w-full py-2 pl-3 text-sm"
          @input="update(typingDelay)"
        />
      </label>
    </div>

    <p
      v-if="priceError"
      role="alert"
      class="mt-3 text-sm text-red-600 dark:text-red-400"
    >
      {{ priceError }}
    </p>

    <button
      v-if="isActive"
      type="button"
      class="mt-4 font-bold text-blue-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 dark:text-blue-300"
      @click="clear"
    >
      Clear filters
    </button>
  </form>
</template>
