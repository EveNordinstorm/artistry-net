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
  <article
    class="nb-card flex h-full flex-col shadow-block shadow-blue-600 dark:shadow-blue-500"
  >
    <ImageCarousel
      v-if="images.length"
      :images="images"
      alt="product photo"
      class="border-0 border-b-2"
    />
    <div class="flex flex-1 flex-col p-4">
      <div class="flex items-start justify-between gap-3">
        <p
          class="min-w-0 break-words font-display text-xl font-bold leading-tight text-slate-900 dark:text-white"
        >
          {{ title }}
        </p>
        <p
          class="nb-outline shrink-0 bg-blue-600 px-3 py-1 font-display text-lg font-bold text-white"
        >
          {{ formattedPrice }}
        </p>
      </div>
      <div
        class="mt-3 flex cursor-pointer items-center gap-3"
        @click="navigateToProfile(userName)"
      >
        <img
          class="nb-outline h-9 w-9 shrink-0 object-cover"
          :src="profilePhoto"
          alt="profile picture"
        />
        <span class="break-all font-bold text-slate-900 dark:text-white">{{
          userName
        }}</span>
      </div>

      <div class="mt-auto flex flex-wrap gap-3 pt-4">
        <button
          class="nb-btn bg-gradient-to-br from-red-400 to-blue-700 px-5 py-2 text-sm hover:bg-gradient-to-bl"
        >
          Shop Now
        </button>
        <!-- Delete Button -->
        <button
          v-if="canDelete"
          @click="confirmDelete"
          class="nb-btn bg-red-600 px-4 py-2 text-sm hover:bg-red-700"
        >
          Delete
        </button>
      </div>

      <!-- Confirmation Popup -->
      <div
        v-if="showConfirm"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      >
        <div class="nb-card p-5 shadow-block shadow-red-500">
          <p class="font-bold text-slate-900 dark:text-white">
            Are you sure you want to delete this product?
          </p>
          <div class="mt-5 flex justify-end gap-3">
            <button
              @click="deleteProduct"
              class="nb-btn bg-red-600 px-4 py-2 hover:bg-red-700"
            >
              Delete
            </button>
            <button
              @click="showConfirm = false"
              class="nb-outline px-4 py-2 font-bold text-slate-900 hover:bg-slate-200 dark:text-white dark:hover:bg-slate-800"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  </article>
</template>
