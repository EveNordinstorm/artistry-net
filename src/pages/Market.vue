<script>
import PageHeader from "../components/PageHeader.vue";
import Product from "../components/Product.vue";
import ProductFilters from "../components/ProductFilters.vue";
import FormMessage from "../components/FormMessage.vue";
import axios from "../axios";
import { getErrorMessage } from "../utilities/errors";

const PAGE_SIZE = 12;
const FILTERS = ["search", "category", "minPrice", "maxPrice"];

export default {
  name: "Market",
  components: {
    PageHeader,
    Product,
    ProductFilters,
    FormMessage,
  },
  data() {
    return {
      products: [],
      page: 1,
      hasMore: false,
      isLoading: true,
      error: null,
      currentUser: null,
    };
  },
  computed: {
    // The address bar holds the filters for sharing
    filters() {
      const filters = {};
      FILTERS.forEach((name) => {
        const value = this.$route.query[name];
        if (typeof value === "string" && value.trim()) {
          filters[name] = value.trim();
        }
      });
      return filters;
    },
    filterKey() {
      return JSON.stringify(this.filters);
    },
    hasFilters() {
      return Object.keys(this.filters).length > 0;
    },
  },
  watch: {
    filterKey() {
      if (this.$route.path === "/market") this.fetchProducts();
    },
  },
  created() {
    this.latestRequest = 0;
    this.fetchProducts();
  },
  methods: {
    async fetchProducts(page = 1) {
      // Only the newest request may update the page
      const request = ++this.latestRequest;
      this.isLoading = true;
      this.error = null;

      try {
        const { data } = await axios.get("/products", {
          params: { ...this.filters, page, pageSize: PAGE_SIZE },
        });
        if (request !== this.latestRequest) return;

        const products = data
          .map((product) => ({
            ...product,
            profilePhoto: `${import.meta.env.VITE_API_BASE_URL}${
              product.profilePhoto
            }`,
            imageUrl: `${import.meta.env.VITE_API_BASE_URL}${product.imageUrl}`,
          }))
          .sort((a, b) => b.id - a.id);

        this.products =
          page === 1
            ? products
            : [
                ...this.products,
                ...products.filter(
                  (product) =>
                    !this.products.some((shown) => shown.id === product.id),
                ),
              ];
        this.page = page;
        this.hasMore = data.length === PAGE_SIZE;
      } catch (error) {
        if (request !== this.latestRequest) return;
        console.error("Error fetching products:", error);
        this.error = getErrorMessage(
          error,
          "Products couldn't be loaded. Please try again.",
        );
      } finally {
        if (request === this.latestRequest) this.isLoading = false;
      }
    },
    applyFilters(filters) {
      this.$router.replace({ query: filters });
    },
    handleProductUpdated(changes) {
      this.products = this.products.map((product) =>
        product.id === changes.id ? { ...product, ...changes } : product,
      );
    },
    handleProductDeleted(productId) {
      this.products = this.products.filter((item) => item.id !== productId);
    },
  },
  mounted() {
    const authToken = sessionStorage.getItem("authToken");
    const userData = JSON.parse(sessionStorage.getItem("userData"));
    if (authToken && userData?.userName) {
      this.currentUser = {
        token: authToken,
        userName: userData.userName,
      };
    }
  },
};
</script>

<template>
  <PageHeader
    title="Market"
    subtitle="Buy art directly from the people who make it."
    icon="store"
    tone="blue"
  />

  <ProductFilters :modelValue="filters" @update:modelValue="applyFilters" />

  <FormMessage v-if="error" :message="error" class="mb-6" />

  <div
    v-if="products.length"
    class="grid gap-6 xl:grid-cols-2"
    :aria-busy="isLoading"
  >
    <Product
      v-for="product in products"
      :key="product.id"
      :userId="product.userId"
      :userName="product.userName"
      :profilePhoto="product.profilePhoto"
      :title="product.title"
      :category="product.category"
      :imageUrl="product.imageUrl"
      :imageUrls="product.imageUrls"
      :price="product.price"
      :productId="product.id"
      :canDelete="currentUser && product.userName === currentUser.userName"
      @productDeleted="handleProductDeleted"
      @productUpdated="handleProductUpdated"
    />
  </div>
  <p
    v-else-if="!isLoading && !error"
    class="nb-card p-5 text-center font-medium text-slate-900 dark:text-white"
  >
    {{
      hasFilters
        ? "No products match your search."
        : "No products have been listed yet."
    }}
  </p>

  <p
    v-if="isLoading"
    role="status"
    class="mt-6 text-center font-medium text-slate-900 dark:text-white"
  >
    Loading...
  </p>
  <div v-else-if="hasMore" class="mt-8 flex justify-center">
    <button
      type="button"
      class="nb-btn bg-blue-600 px-6 py-2.5 hover:bg-blue-700"
      @click="fetchProducts(page + 1)"
    >
      Load more
    </button>
  </div>
</template>
