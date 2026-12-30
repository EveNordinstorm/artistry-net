<script>
import PageHeader from "../components/PageHeader.vue";
import Product from "../components/Product.vue";
import axios from "../axios";

export default {
  name: "Market",
  components: {
    PageHeader,
    Product,
  },
  data() {
    return {
      products: [],
      isLoading: true,
      error: null,
    };
  },
  async created() {
    await this.fetchProducts();
  },
  methods: {
    async fetchProducts() {
      try {
        const response = await axios.get("/products");
        this.products = response.data
          .map((product) => ({
            ...product,
            profilePhoto: `${import.meta.env.VITE_API_BASE_URL}${
              product.profilePhoto
            }`,
            imageUrl: `${import.meta.env.VITE_API_BASE_URL}${product.imageUrl}`,
          }))
          .sort((a, b) => b.id - a.id);

        this.isLoading = false;
      } catch (error) {
        console.error("Error fetching products:", error);
        this.error = "Error fetching products.";
        this.isLoading = false;
      }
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

  <div class="grid gap-6 xl:grid-cols-2">
    <Product
      v-for="product in products"
      :key="product.id"
      :userId="product.userId"
      :userName="product.userName"
      :profilePhoto="product.profilePhoto"
      :title="product.title"
      :imageUrl="product.imageUrl"
      :imageUrls="product.imageUrls"
      :price="product.price"
      :productId="product.id"
      :canDelete="currentUser && product.userName === currentUser.userName"
      @productDeleted="handleProductDeleted"
    />
  </div>
</template>
