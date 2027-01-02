<script>
import axios from "../axios";
import PageHeader from "../components/PageHeader.vue";
import FormMessage from "../components/FormMessage.vue";
import { resolveImages } from "../utilities/images";
import { formatDate, formatMoney } from "../utilities/money";

function image({ imageUrl }) {
  if (!imageUrl) return undefined;
  const path = imageUrl.includes("/")
    ? imageUrl
    : `/images/products/${imageUrl}`;
  return resolveImages({ imageUrl: path })[0];
}

export default {
  name: "Orders",
  components: { PageHeader, FormMessage },
  data() {
    return {
      tab: this.$route.query.tab === "sales" ? "sales" : "purchases",
      orders: [],
      sales: [],
      isLoading: true,
      error: "",
    };
  },
  computed: {
    tabs() {
      return [
        { key: "purchases", label: "Purchases" },
        { key: "sales", label: "Sales" },
      ];
    },
    salesTotal() {
      return formatMoney(
        this.sales.reduce(
          (sum, sale) => sum + sale.unitPrice * sale.quantity,
          0,
        ),
      );
    },
  },
  async created() {
    try {
      const [orders, sales] = await Promise.all([
        axios.get("/orders"),
        axios.get("/orders/sales"),
      ]);
      this.orders = orders.data.map((order) => ({
        ...order,
        date: formatDate(order.paidAt || order.createdAt),
        totalText: formatMoney(order.total),
        items: order.items.map((item) => ({
          ...item,
          image: image(item),
          lineTotal: formatMoney(item.unitPrice * item.quantity),
        })),
      }));
      this.sales = sales.data.map((sale) => ({
        ...sale,
        image: image(sale),
        date: formatDate(sale.paidAt),
        lineTotal: formatMoney(sale.unitPrice * sale.quantity),
      }));
    } catch (error) {
      console.error("Error fetching orders:", error);
      this.error = "Your orders couldn't be loaded. Please try again.";
    } finally {
      this.isLoading = false;
    }
  },
  methods: {
    show(tab) {
      this.tab = tab;
      this.$router.replace({ query: tab === "sales" ? { tab } : {} });
    },
  },
};
</script>

<template>
  <PageHeader
    title="Orders"
    subtitle="What you've bought and what you've sold."
    icon="receipt"
  />

  <div class="mb-6 border-b-2 border-slate-900 dark:border-slate-200">
    <div class="flex gap-2" role="tablist">
      <button
        v-for="option in tabs"
        :key="option.key"
        :id="`${option.key}-tab`"
        type="button"
        role="tab"
        :aria-selected="tab === option.key"
        :aria-controls="`${option.key}-panel`"
        class="nb-tab"
        :class="tab === option.key ? 'nb-tab-active' : 'nb-tab-idle'"
        @click="show(option.key)"
      >
        {{ option.label }}
      </button>
    </div>
  </div>

  <p v-if="isLoading" class="mt-5 text-center text-black dark:text-white">
    Loading...
  </p>
  <FormMessage v-else-if="error" :message="error" />

  <div
    v-else-if="tab === 'purchases'"
    id="purchases-panel"
    role="tabpanel"
    aria-labelledby="purchases-tab"
  >
    <div v-if="!orders.length" class="nb-card p-6 text-center">
      <p class="font-bold text-slate-900 dark:text-white">
        You haven't bought anything yet.
      </p>
      <router-link
        to="/market"
        class="nb-btn mt-4 bg-gradient-to-br from-red-400 to-blue-700 px-5 py-2 hover:bg-gradient-to-bl"
      >
        Browse the Market
      </router-link>
    </div>
    <ul v-else class="space-y-6">
      <li
        v-for="order in orders"
        :key="order.id"
        class="nb-card shadow-block-sm shadow-blue-600 dark:shadow-blue-500"
      >
        <div
          class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b-2 border-slate-900 px-4 py-3 dark:border-slate-200"
        >
          <h2
            class="font-display text-lg font-bold text-slate-900 dark:text-white"
          >
            Order #{{ order.id }}
          </h2>
          <p class="text-sm text-slate-600 dark:text-slate-400">
            {{ order.date }}
          </p>
          <p
            class="w-full font-display text-lg font-bold text-slate-900 dark:text-white sm:w-auto"
          >
            {{ order.totalText }}
          </p>
        </div>
        <ul class="divide-y-2 divide-slate-200 dark:divide-slate-700">
          <li
            v-for="(item, i) in order.items"
            :key="i"
            class="flex items-center gap-3 p-3 sm:px-4"
          >
            <img
              v-if="item.image"
              :src="item.image"
              alt=""
              class="nb-outline h-14 w-14 shrink-0 object-cover"
            />
            <div class="min-w-0 flex-1">
              <p
                class="font-bold text-slate-900 [overflow-wrap:anywhere] dark:text-white"
              >
                {{ item.title }}
              </p>
              <p
                class="text-sm text-slate-600 [overflow-wrap:anywhere] dark:text-slate-400"
              >
                {{ item.quantity }} × by {{ item.sellerUserName }}
                <span
                  v-if="item.isPreOrder"
                  class="nb-label ml-1 text-blue-700 dark:text-blue-300"
                  >Pre-order</span
                >
              </p>
            </div>
            <p class="shrink-0 font-bold text-slate-900 dark:text-white">
              {{ item.lineTotal }}
            </p>
          </li>
        </ul>
      </li>
    </ul>
  </div>

  <div v-else id="sales-panel" role="tabpanel" aria-labelledby="sales-tab">
    <div v-if="!sales.length" class="nb-card p-6 text-center">
      <p class="font-bold text-slate-900 dark:text-white">
        You haven't sold anything yet.
      </p>
    </div>
    <template v-else>
      <p
        class="mb-4 font-display text-xl font-bold text-slate-900 dark:text-white"
      >
        Total sales: {{ salesTotal }}
      </p>
      <ul
        class="nb-card divide-y-2 divide-slate-200 shadow-block-sm shadow-red-500 dark:divide-slate-700"
      >
        <li
          v-for="(sale, i) in sales"
          :key="i"
          class="flex items-center gap-3 p-3 sm:px-4"
        >
          <img
            v-if="sale.image"
            :src="sale.image"
            alt=""
            class="nb-outline h-14 w-14 shrink-0 object-cover"
          />
          <div class="min-w-0 flex-1">
            <p
              class="font-bold text-slate-900 [overflow-wrap:anywhere] dark:text-white"
            >
              {{ sale.title }}
            </p>
            <p
              class="text-sm text-slate-600 [overflow-wrap:anywhere] dark:text-slate-400"
            >
              {{ sale.quantity }} × to {{ sale.buyerUserName }} ·
              {{ sale.date }} · Order #{{ sale.orderId }}
              <span
                v-if="sale.isPreOrder"
                class="nb-label ml-1 text-blue-700 dark:text-blue-300"
                >Pre-order</span
              >
            </p>
          </div>
          <p class="shrink-0 font-bold text-slate-900 dark:text-white">
            {{ sale.lineTotal }}
          </p>
        </li>
      </ul>
    </template>
  </div>
</template>
