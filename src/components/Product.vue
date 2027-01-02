<script>
import axios from "../axios";
import ImageCarousel from "./ImageCarousel.vue";
import EditProductModal from "./EditProductModal.vue";
import { resolveImages } from "../utilities/images";
import { isHidden } from "../utilities/stock";
import FormMessage from "./FormMessage.vue";
import { getErrorMessage } from "../utilities/errors";

export default {
  name: "Product",
  components: { EditProductModal, FormMessage, ImageCarousel },
  props: {
    userName: {
      type: String,
      required: true,
    },
    profilePhoto: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      default: "",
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
    quantity: {
      type: Number,
      default: null,
    },
    whenSoldOut: {
      type: String,
      default: "Hide",
    },
    isListed: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      user: null,
      showConfirm: false,
      showEdit: false,
      adding: false,
      cartError: "",
    };
  },
  computed: {
    images() {
      return resolveImages({
        imageUrls: this.imageUrls,
        imageUrl: this.imageUrl,
      });
    },
    stock() {
      return {
        quantity: this.quantity,
        whenSoldOut: this.whenSoldOut,
        isListed: this.isListed,
      };
    },
    hidden() {
      return isHidden(this.stock);
    },
    soldOut() {
      return this.quantity === 0;
    },
    takesPreOrders() {
      return this.soldOut && this.whenSoldOut === "PreOrder";
    },
    stockLabel() {
      if (this.hidden) return "Not listed";
      if (this.takesPreOrders) return "Pre-order";
      if (this.soldOut) return "Back in stock soon";
      if (this.quantity !== null && this.quantity <= 5) {
        return `Only ${this.quantity} left`;
      }
      return "";
    },
    allInCart() {
      return (
        !this.takesPreOrders &&
        this.quantity > 0 &&
        this.$store.getters.cartQuantity(this.productId) >= this.quantity
      );
    },
    buyLabel() {
      if (this.takesPreOrders) return "Pre-order";
      if (this.soldOut) return "Unavailable";
      return this.allInCart ? "In your cart" : "Add to cart";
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

    async addToCart() {
      if (!sessionStorage.getItem("authToken")) {
        this.$store.commit("showAccountToast", "add products to your cart");
        return;
      }
      if (this.adding) return;
      this.adding = true;
      this.cartError = "";
      try {
        await this.$store.dispatch("addToCart", this.productId);
        this.$store.commit("showToast", "Added to cart");
      } catch (error) {
        console.error("Error adding to cart:", error);
        this.cartError = getErrorMessage(
          error,
          "This couldn't be added to your cart. Please try again.",
        );
      } finally {
        this.adding = false;
      }
    },

    handleSaved(changes) {
      const wasHidden = this.hidden;
      const nowHidden = isHidden(changes);
      this.showEdit = false;
      this.$emit("productUpdated", changes);

      let message = "Product updated";
      if (wasHidden && !nowHidden) message = "Product re-listed";
      if (!wasHidden && nowHidden) {
        message = "Listing taken down. You can re-list it from your profile.";
      }
      this.$store.commit("showToast", message);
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
    class="nb-card flex h-full flex-col shadow-block"
    :class="
      hidden
        ? 'shadow-slate-400 dark:shadow-slate-600'
        : 'shadow-blue-600 dark:shadow-blue-500'
    "
  >
    <ImageCarousel
      v-if="images.length"
      :images="images"
      alt="product photo"
      class="border-0 border-b-2"
    />
    <div class="flex flex-1 flex-col p-4">
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <p
            v-if="category"
            class="nb-label mb-1 text-blue-700 dark:text-blue-300"
          >
            {{ category }}
          </p>
          <p
            class="break-words font-display text-xl font-bold leading-tight text-slate-900 dark:text-white"
          >
            {{ title }}
          </p>
        </div>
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

      <p
        v-if="stockLabel || (canDelete && quantity !== null)"
        class="nb-label mt-3 flex flex-wrap gap-x-3 gap-y-1"
      >
        <span
          v-if="stockLabel"
          :class="
            takesPreOrders
              ? 'text-blue-700 dark:text-blue-300'
              : 'text-red-700 dark:text-red-400'
          "
          >{{ stockLabel }}</span
        >
        <span
          v-if="canDelete && quantity !== null"
          class="text-slate-600 dark:text-slate-400"
          >{{ quantity }} in stock</span
        >
      </p>

      <div class="mt-auto flex flex-wrap gap-3 pt-4">
        <button
          v-if="!hidden && !canDelete"
          type="button"
          class="nb-btn bg-gradient-to-br from-red-400 to-blue-700 px-5 py-2 text-sm hover:bg-gradient-to-bl disabled:pointer-events-none disabled:bg-slate-400 disabled:bg-none disabled:shadow-none dark:disabled:bg-slate-600"
          :disabled="adding || allInCart || (soldOut && !takesPreOrders)"
          @click="addToCart"
        >
          <font-awesome-icon
            v-if="!soldOut || takesPreOrders"
            icon="cart-shopping"
            class="h-4 w-4"
          />
          {{ buyLabel }}
        </button>
        <button
          v-if="canDelete"
          type="button"
          class="nb-btn bg-blue-600 px-4 py-2 text-sm hover:bg-blue-700"
          @click="showEdit = true"
        >
          {{ hidden ? "Re-list" : "Edit" }}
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

      <FormMessage v-if="cartError" :message="cartError" />

      <EditProductModal
        v-if="showEdit"
        :product="{ id: productId, title, category, price, ...stock }"
        :relist="hidden"
        @close="showEdit = false"
        @saved="handleSaved"
      />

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
