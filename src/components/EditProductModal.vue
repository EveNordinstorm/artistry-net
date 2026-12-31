<script>
import axios from "../axios";
import FormMessage from "./FormMessage.vue";
import { getErrorMessage } from "../utilities/errors";
import { PRODUCT_CATEGORIES } from "../utilities/categories";

export default {
  name: "EditProductModal",
  components: { FormMessage },
  props: {
    product: { type: Object, required: true },
  },
  emits: ["close", "saved"],
  data() {
    return {
      title: this.product.title,
      category: this.product.category || "",
      price: this.product.price,
      categories: PRODUCT_CATEGORIES,
      message: "",
      saving: false,
    };
  },
  mounted() {
    this.$refs.title.focus();
  },
  methods: {
    async save() {
      if (this.saving) return;
      this.message = "";

      const title = this.title.trim();
      if (!title) {
        this.message = "Please add a title.";
        return;
      }
      if (!this.category) {
        this.message = "Please choose a category.";
        return;
      }
      if (this.price === "" || this.price < 0) {
        this.message = "Please enter a price of 0 or more.";
        return;
      }

      const changes = {
        title,
        category: this.category,
        price: Number(Number(this.price).toFixed(2)),
      };

      this.saving = true;
      try {
        await axios.put(`/products/${this.product.id}`, changes, {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("authToken")}`,
          },
        });
        this.$emit("saved", { id: this.product.id, ...changes });
      } catch (error) {
        console.error("Error updating product:", error);
        this.message =
          error.response?.status === 403
            ? "You can only edit your own products."
            : getErrorMessage(
                error,
                "Your product couldn't be updated. Please try again.",
              );
      } finally {
        this.saving = false;
      }
    },
  },
};
</script>

<template>
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
    @keydown.esc="$emit('close')"
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="editProductHeading"
      class="nb-card max-h-full w-96 max-w-full overflow-y-auto p-6 shadow-block shadow-blue-600 dark:shadow-blue-500"
    >
      <h2
        id="editProductHeading"
        class="mb-4 font-display text-2xl font-bold text-slate-900 dark:text-white"
      >
        Edit Product
      </h2>
      <form @submit.prevent="save">
        <label
          for="editProductTitle"
          class="nb-label mb-1.5 block text-slate-700 dark:text-slate-300"
          >Title</label
        >
        <textarea
          id="editProductTitle"
          ref="title"
          v-model="title"
          class="nb-input block w-full py-2 pl-3 sm:text-sm sm:leading-6"
        ></textarea>

        <label
          for="editProductCategory"
          class="nb-label mb-1.5 mt-4 block text-slate-700 dark:text-slate-300"
          >Category</label
        >
        <select
          id="editProductCategory"
          v-model="category"
          class="nb-input block w-full py-2 pl-3 pr-9 sm:text-sm sm:leading-6"
        >
          <option value="" disabled>Choose a category</option>
          <option v-for="option in categories" :key="option">
            {{ option }}
          </option>
        </select>

        <label
          for="editProductPrice"
          class="nb-label mb-1.5 mt-4 block text-slate-700 dark:text-slate-300"
          >Price (in £)</label
        >
        <input
          id="editProductPrice"
          v-model="price"
          type="number"
          min="0"
          step="0.01"
          class="nb-input block w-full py-2 pl-3 font-semibold sm:text-sm sm:leading-6"
        />

        <div class="mt-6 flex justify-end">
          <button
            type="button"
            class="nb-outline mr-3 px-4 py-2 font-bold text-slate-900 hover:bg-slate-200 dark:text-white dark:hover:bg-slate-800"
            @click="$emit('close')"
          >
            Cancel
          </button>
          <button
            type="submit"
            class="nb-btn bg-blue-600 px-4 py-2 hover:bg-blue-700 disabled:opacity-60"
            :disabled="saving"
          >
            Save
          </button>
        </div>
        <FormMessage v-if="message" :message="message" />
      </form>
    </div>
  </div>
</template>
