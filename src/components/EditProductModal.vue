<script>
import axios from "../axios";
import FormMessage from "./FormMessage.vue";
import { getErrorMessage } from "../utilities/errors";
import { PRODUCT_CATEGORIES } from "../utilities/categories";
import { SOLD_OUT_OPTIONS, isHidden } from "../utilities/stock";

export default {
  name: "EditProductModal",
  components: { FormMessage },
  props: {
    product: { type: Object, required: true },
    relist: { type: Boolean, default: false },
  },
  emits: ["close", "saved"],
  data() {
    return {
      title: this.product.title,
      category: this.product.category || "",
      price: this.product.price,
      quantity: this.product.quantity ?? 1,
      whenSoldOut: this.product.whenSoldOut || "Hide",
      isListed: this.relist || this.product.isListed !== false,
      soldOutOptions: SOLD_OUT_OPTIONS,
      categories: PRODUCT_CATEGORIES,
      message: "",
      saving: false,
    };
  },
  computed: {
    stock() {
      return {
        quantity: Number(this.quantity),
        whenSoldOut: this.whenSoldOut,
        isListed: this.isListed,
      };
    },
    willBeHidden() {
      return isHidden(this.stock);
    },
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

      if (this.quantity === "" || !Number.isInteger(this.stock.quantity) || this.stock.quantity < 0) {
        this.message = "Please enter a whole number of 0 or more for stock.";
        return;
      }
      if (this.relist && this.willBeHidden) {
        this.message = this.isListed
          ? "To re-list, add stock or choose what buyers see when it's sold out."
          : 'To re-list, tick "Show on Market".';
        return;
      }

      const changes = {
        title,
        category: this.category,
        price: Number(Number(this.price).toFixed(2)),
        ...this.stock,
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
        {{ relist ? "Re-list Product" : "Edit Product" }}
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

        <label for="editProductQuantity" class="nb-label mb-1.5 mt-4 block text-slate-700 dark:text-slate-300"
          >Stock</label
        >
        <input
          id="editProductQuantity"
          v-model="quantity"
          type="number"
          min="0"
          step="1"
          class="nb-input block w-full py-2 pl-3 font-semibold sm:text-sm sm:leading-6"
        />

        <label for="editProductSoldOut" class="nb-label mb-1.5 mt-4 block text-slate-700 dark:text-slate-300"
          >When sold out</label
        >
        <select
          id="editProductSoldOut"
          v-model="whenSoldOut"
          class="nb-input block w-full py-2 pl-3 pr-9 sm:text-sm sm:leading-6"
        >
          <option
            v-for="option in soldOutOptions"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </option>
        </select>

        <label
          class="mt-4 flex items-center gap-2 font-bold text-slate-900 dark:text-white"
        >
          <input
            id="editProductListed"
            v-model="isListed"
            type="checkbox"
            class="h-5 w-5 rounded-none border-2 border-slate-900 text-blue-600 focus:ring-blue-300 dark:border-slate-200"
          />
          Show on Market
        </label>
        <p
          v-if="willBeHidden && !relist"
          class="mt-2 text-sm text-slate-600 dark:text-slate-400"
        >
          This listing will be taken down. It stays in your profile, where
          only you can see it and re-list it.
        </p>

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
            {{ relist ? "Re-list" : "Save" }}
          </button>
        </div>
        <FormMessage v-if="message" :message="message" />
      </form>
    </div>
  </div>
</template>
