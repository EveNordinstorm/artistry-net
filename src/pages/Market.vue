<script>
import PageHeader from "../components/PageHeader.vue";
import ScrollTopButton from "../components/ScrollTopButton.vue";
import Product from "../components/Product.vue";
import ProductFilters from "../components/ProductFilters.vue";
import FormMessage from "../components/FormMessage.vue";
import Pagination from "../components/Pagination.vue";
import axios from "../axios";
import { getErrorMessage } from "../utilities/errors";
import { isHidden } from "../utilities/stock";
import { pageFromQuery, readPaging } from "../utilities/paging";

const PAGE_SIZE = 12;
const FILTERS = ["search", "category", "minPrice", "maxPrice"];

export default {
  name: "Market",
  components: {
    ScrollTopButton,
    PageHeader,
    Product,
    ProductFilters,
    FormMessage,
    Pagination,
  },
  data() {
    return {
      products: [],
      page: 1,
      totalPages: null,
      hasNext: false,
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
    viewKey() {
      return JSON.stringify([this.filters, pageFromQuery(this.$route.query)]);
    },
    hasFilters() {
      return Object.keys(this.filters).length > 0;
    },
  },
  watch: {
    viewKey() {
      if (this.$route.path === "/market") this.fetchProducts();
    },
  },
  created() {
    this.latestRequest = 0;
    this.fetchProducts();
  },
  methods: {
    async fetchProducts() {
      const page = pageFromQuery(this.$route.query);
      // Only the newest request may update the page
      const request = ++this.latestRequest;
      this.isLoading = true;
      this.error = null;

      try {
        const response = await axios.get("/products", {
          params: { ...this.filters, page, pageSize: PAGE_SIZE },
        });
        if (request !== this.latestRequest) return;

        const paging = readPaging(response, page, PAGE_SIZE);
        // A page past the end
        if (!response.data.length && page > 1) {
          this.changePage(Math.min(paging.totalPages || 1, page - 1));
          return;
        }

        const products = response.data
          .map((product) => ({
            ...product,
            profilePhoto: `${import.meta.env.VITE_API_BASE_URL}${
              product.profilePhoto
            }`,
            imageUrl: `${import.meta.env.VITE_API_BASE_URL}${product.imageUrl}`,
          }))
          .sort((a, b) => b.id - a.id);

        this.products = products;
        this.page = page;
        this.totalPages = paging.totalPages;
        this.hasNext = paging.hasNext;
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
    changePage(page) {
      this.$router.replace({
        query: { ...this.filters, ...(page > 1 ? { page } : {}) },
      });
      window.scrollTo({ top: 0 });
    },
    handleProductUpdated(changes) {
      this.products = this.products
        .map((product) =>
          product.id === changes.id ? { ...product, ...changes } : product,
        )
        .filter((product) => !isHidden(product));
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
      :quantity="product.quantity"
      :whenSoldOut="product.whenSoldOut"
      :isListed="product.isListed"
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

  <Pagination
    :page="page"
    :totalPages="totalPages"
    :hasNext="hasNext"
    :disabled="isLoading"
    @change="changePage"
  />
  <ScrollTopButton />
</template>
