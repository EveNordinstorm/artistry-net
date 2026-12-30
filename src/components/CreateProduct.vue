<script>
import axios from "../axios";
import FormMessage from "./FormMessage.vue";
import { getErrorMessage } from "../utilities/errors";
import ImagePicker from "./ImagePicker.vue";

export default {
  name: "CreateProduct",
  components: { FormMessage, ImagePicker },
  data() {
    return {
      title: "",
      images: [],
      price: "",
      message: "",
      published: false,
    };
  },
  methods: {
    clearForm() {
      this.title = "";
      this.images = [];
      this.price = "";
    },
    async createProduct() {
      this.message = "";
      this.published = false;

      if (!sessionStorage.getItem("authToken")) {
        this.$store.commit("showAccountToast", "list products");
        return;
      }

      if (!this.images.length) {
        this.message = "Please add at least one image.";
        return;
      }

      try {
        const formattedPrice = parseFloat(this.price).toFixed(2);

        const formData = new FormData();
        formData.append("Title", this.title);
        this.images.forEach((image) => formData.append("ImageUrl", image));
        formData.append("Price", formattedPrice);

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
  <div class="bg-white dark:bg-blue-800 rounded-lg p-5 m-2">
    <div class="my-3">
      <label
        class="block text-xl font-bold leading-6 text-blue-800 dark:text-white mb-3"
        >List a Product</label
      >
      <div
        class="flex bg-white dark:bg-blue-900 rounded-md shadow-sm ring-2 ring-inset ring-gray-300 focus-within:ring-2 focus-within:ring-inset focus-within:ring-indigo-600 sm:max-w-md"
      >
        <textarea
          class="block flex-1 border-0 bg-transparent py-1.5 pl-3 text-gray-900 dark:text-white focus:ring-0 sm:text-sm sm:leading-6"
          v-model="title"
          placeholder="Title"
        ></textarea>
      </div>
    </div>
    <div class="my-3">
      <p
        class="block text-md font-medium leading-6 text-gray-900 dark:text-white mb-1"
        >Product images:</p
      >
      <ImagePicker v-model="images" />
    </div>
    <div class="my-3 mt-5">
      <label
        class="block text-md font-medium leading-6 text-gray-900 dark:text-white mb-1"
        >Price (in £):</label
      >
      <input
        type="number"
        step="0.01"
        class="block flex-1 w-full sm:max-w-md font-semibold border-2 border-gray-300 bg-white dark:bg-blue-900 dark:text-white rounded py-1.5 pl-3 text-gray-900 focus:ring-0 sm:text-sm sm:leading-6"
        v-model="price"
        placeholder="Price"
      />
    </div>
    <div class="flex justify-end">
      <button
        @click="createProduct"
        class="text-white font-bold bg-gradient-to-r from-red-400 to-red-600 hover:bg-gradient-to-br focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 rounded-lg text-md px-5 py-2.5 text-center mt-2"
      >
        Create Listing
      </button>
    </div>

    <FormMessage v-if="message" :message="message" :success="published" />
  </div>
</template>
