<script>
import axios from "../axios";
import FormMessage from "./FormMessage.vue";
import { getErrorMessage } from "../utilities/errors";
import ImagePicker from "./ImagePicker.vue";
import { PRODUCT_CATEGORIES } from "../utilities/categories";
import { SOLD_OUT_OPTIONS } from "../utilities/stock";

export default {
  name: "CreateProduct",
  components: { FormMessage, ImagePicker },
  data() {
    return {
      title: "",
      category: "",
      categories: PRODUCT_CATEGORIES,
      images: [],
      price: "",
      quantity: 1,
      whenSoldOut: "Hide",
      soldOutOptions: SOLD_OUT_OPTIONS,
      message: "",
      published: false,
    };
  },
  methods: {
    clearForm() {
      this.title = "";
      this.category = "";
      this.images = [];
      this.price = "";
      this.quantity = 1;
      this.whenSoldOut = "Hide";
    },
    async createProduct() {
      this.message = "";
      this.published = false;

      if (!sessionStorage.getItem("authToken")) {
        this.$store.commit("showAccountToast", "list products");
        return;
      }

      if (!this.category) {
        this.message = "Please choose a category.";
        return;
      }

      if (!this.images.length) {
        this.message = "Please add at least one image.";
        return;
      }

      const quantity = Number(this.quantity);
      if (this.quantity === "" || !Number.isInteger(quantity) || quantity < 1) {
        this.message = "Please enter a stock of 1 or more.";
        return;
      }

      try {
        const formattedPrice = parseFloat(this.price).toFixed(2);

        const formData = new FormData();
        formData.append("Title", this.title);
        formData.append("Category", this.category);
        this.images.forEach((image) => formData.append("ImageUrl", image));
        formData.append("Price", formattedPrice);
        formData.append("Quantity", quantity);
        formData.append("WhenSoldOut", this.whenSoldOut);

        const response = await axios.post("/products", formData, {
          timeout: 60000, // Several photos can take a while to upload
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });

        if (response.status === 200) {
          this.message = "Product listing added to Market";
          this.published = true;
          this.clearForm();
          this.$emit("productCreated");
        } else {
          this.message = "Your product couldn't be listed. Please try again.";
        }
      } catch (error) {
        this.published = false;
        console.error("Error creating product listing:", error);
        this.message = getErrorMessage(
          error,
          "Your product couldn't be listed. Please try again."
        );
      }
    },
  },
};
</script>

<template>
  <div class="p-5">
    <div class="mb-4">
      <label
        class="mb-3 block font-display text-2xl font-bold text-slate-900 dark:text-white"
        >List a Product</label
      >
      <div class="nb-field flex sm:max-w-md">
        <textarea
          class="block flex-1 border-0 bg-transparent py-2 pl-3 text-slate-900 placeholder:text-slate-500 focus:ring-0 dark:text-white dark:placeholder:text-slate-400 sm:text-sm sm:leading-6"
          v-model="title"
          placeholder="Title"
        ></textarea>
      </div>
    </div>
    <div class="my-4">
      <label
        for="productCategory"
        class="nb-label mb-2 block text-slate-700 dark:text-slate-300"
        >Category</label
      >
      <select
        id="productCategory"
        v-model="category"
        class="nb-input block w-full py-2 pl-3 pr-9 sm:max-w-md sm:text-sm sm:leading-6"
      >
        <option value="" disabled>Choose a category</option>
        <option v-for="option in categories" :key="option">
          {{ option }}
        </option>
      </select>
    </div>
    <div class="my-4">
      <p class="nb-label mb-2 text-slate-700 dark:text-slate-300">
        Product images
      </p>
      <ImagePicker v-model="images" />
    </div>
    <div class="my-4">
      <label class="nb-label mb-2 block text-slate-700 dark:text-slate-300"
        >Price (in £)</label
      >
      <input
        type="number"
        step="0.01"
        class="nb-input block w-full py-2 pl-3 font-semibold sm:max-w-md sm:text-sm sm:leading-6"
        v-model="price"
        placeholder="Price"
      />
    </div>
    <div class="my-4 grid gap-4 sm:max-w-md sm:grid-cols-2">
      <div>
        <label
          for="productQuantity"
          class="nb-label mb-2 block text-slate-700 dark:text-slate-300"
          >Stock</label
        >
        <input
          id="productQuantity"
          type="number"
          min="1"
          step="1"
          class="nb-input block w-full py-2 pl-3 font-semibold sm:text-sm sm:leading-6"
          v-model="quantity"
        />
      </div>
      <div>
        <label
          for="productSoldOut"
          class="nb-label mb-2 block text-slate-700 dark:text-slate-300"
          >When sold out</label
        >
        <select
          id="productSoldOut"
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
      </div>
    </div>
    <div class="flex justify-end">
      <button
        @click="createProduct"
        class="nb-btn mt-2 bg-gradient-to-r from-red-400 to-red-600 px-5 py-2.5 hover:bg-gradient-to-br"
      >
        Create Listing
      </button>
    </div>

    <FormMessage v-if="message" :message="message" :success="published" />
  </div>
</template>
