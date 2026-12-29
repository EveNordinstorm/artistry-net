<script>
import axios from "../axios";
import ImageCarousel from "./ImageCarousel.vue";
import { resolveImages } from "../utilities/images";

export default {
  name: "Product",
  components: { ImageCarousel },
  props: {
    userName: {
      type: String,
      required: true,
    },
    profilePhoto: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    imageUrl: {
      type: String,
      required: true,
    },
    imageUrls: {
      type: Array,
      default: null,
    },
    price: {
      type: Number,
      required: true,
    },
    productId: {
      type: Number,
      required: true,
    },
    userId: {
      type: String,
      required: true,
    },
    canDelete: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      user: null,
      showConfirm: false,
    };
  },
  computed: {
    images() {
      return resolveImages({
        imageUrls: this.imageUrls,
        imageUrl: this.imageUrl,
      });
    },
    formattedPrice() {
      return new Intl.NumberFormat("en-GB", {
        style: "currency",
        currency: "GBP",
      }).format(this.price);
    },
  },
  methods: {
    navigateToProfile(userName) {
      const storedUser = JSON.parse(sessionStorage.getItem("userData"));
      if (storedUser && storedUser.userName === userName) {
        this.$router.push({ path: "/profile" });
      } else {
        this.$router.push({ name: "VisitProfile", params: { userName } });
      }
    },

    confirmDelete() {
      this.showConfirm = true;
    },

    // Delete product
    async deleteProduct() {
      const token = sessionStorage.getItem("authToken");
      if (!token) {
        console.error("Auth token is missing.");
        return;
      }
      try {
        const response = await axios.delete(`/products/${this.productId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.status === 200) {
          this.$emit("productDeleted", this.productId);
          this.showConfirm = false;
        } else {
          console.error("Failed to delete the product");
        }
      } catch (error) {
        console.error("Error deleting product:", error);
      }
    },
  },
};
</script>

<template>
  <div class="bg-blue-600 rounded-xl my-5 p-2">
    <div
      class="bg-white border border-gray-200 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700 p-5"
    >
      <div class="flex" @click="navigateToProfile(userName)">
        <img
          class="w-14 h-14 object-cover rounded-full"
          :src="profilePhoto"
          alt="profile picture"
        />
        <span
          class="text-black dark:text-white pl-5 pt-2 text-3xl font-bold break-all"
          >{{ userName }}</span
        >
      </div>
      <p class="text-black dark:text-white pt-3 text-xl">{{ title }}</p>
      <ImageCarousel
        v-if="images.length"
        :images="images"
        alt="product photo"
      />
      <div class="inline-block bg-blue-700 rounded-full my-3 mr-3">
        <p class="py-1.5 px-4 text-xl font-bold text-white">
          {{ formattedPrice }}
        </p>
      </div>

      <button
        class="font-bold bg-gradient-to-br from-red-400 to-blue-700 text-white hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 rounded-lg text-sm px-5 py-2.5 text-center me-2 mb-2"
      >
        Shop Now
      </button>
      <!-- Delete Button -->
      <button
        v-if="canDelete"
        @click="confirmDelete"
        class="text-white bg-red-600 hover:bg-red-700 focus:ring-4 focus:outline-none focus:ring-red-300 dark:focus:ring-red-800 font-medium rounded-lg text-sm text-center px-4 py-2.5"
      >
        Delete
      </button>

      <!-- Confirmation Popup -->
      <div
        v-if="showConfirm"
        class="fixed inset-0 flex items-center justify-center z-50"
      >
        <div
          class="bg-white p-4 border rounded-lg shadow-lg dark:bg-gray-800 dark:border-gray-700"
        >
          <p class="text-gray-700 dark:text-gray-300">
            Are you sure you want to delete this product?
          </p>
          <div class="mt-4 flex justify-end">
            <button
              @click="deleteProduct"
              class="text-white bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg"
            >
              Delete
            </button>
            <button
              @click="showConfirm = false"
              class="text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg ml-2"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
