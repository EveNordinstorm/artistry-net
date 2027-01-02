<script>
import axios from "../axios";
import PageHeader from "../components/PageHeader.vue";
import { formatMoney } from "../utilities/money";

const CHECK_EVERY_MS = 1500;
const MAX_CHECKS = 8;

export default {
  name: "CheckoutResult",
  components: { PageHeader },
  props: {
    outcome: { type: String, required: true },
  },
  data() {
    return {
      state: "loading",
      order: null,
    };
  },
  computed: {
    orderId() {
      return this.$route.query.order;
    },
    total() {
      return this.order ? formatMoney(this.order.total) : "";
    },
  },
  created() {
    if (this.outcome === "cancelled") this.cancel();
    else this.confirm();
  },
  beforeUnmount() {
    clearTimeout(this.timer);
  },
  methods: {
    async cancel() {
      try {
        if (this.orderId) await axios.post(`/checkout/${this.orderId}/cancel`);
      } catch (error) {
        // The order also cancels itself when the Stripe page expires
        console.error("Error cancelling checkout:", error);
      }
      this.state = "cancelled";
    },
    async confirm(attempt = 1) {
      try {
        const { data } = await axios.get(`/orders/${this.orderId}`);
        this.order = data;
        if (data.status === "Paid") {
          this.state = "paid";
          this.$store.dispatch("fetchCart").catch(() => {});
          return;
        }
        if (data.status === "Cancelled") {
          this.state = "cancelled";
          return;
        }
      } catch (error) {
        console.error("Error checking order:", error);
        if (error.response?.status === 404) {
          this.state = "missing";
          return;
        }
      }

      if (attempt >= MAX_CHECKS) {
        this.state = "pending";
        return;
      }
      this.timer = setTimeout(() => this.confirm(attempt + 1), CHECK_EVERY_MS);
    },
  },
};
</script>

<template>
  <PageHeader
    title="Checkout"
    subtitle="Test payments only. No real money changes hands."
    icon="cart-shopping"
    tone="blue"
  />

  <div
    class="nb-card mt-6 p-6 text-center shadow-block shadow-blue-600 dark:shadow-blue-500"
    aria-live="polite"
  >
    <template v-if="state === 'loading'">
      <h2
        class="font-display text-2xl font-bold text-slate-900 dark:text-white"
      >
        {{
          outcome === "success" ? "Confirming your payment..." : "One moment..."
        }}
      </h2>
    </template>

    <template v-else-if="state === 'paid'">
      <font-awesome-icon
        icon="check-circle"
        class="h-12 w-12 text-green-600 dark:text-green-400"
      />
      <h2
        class="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-white"
      >
        Payment received
      </h2>
      <p class="mt-2 text-slate-700 dark:text-slate-300">
        Order #{{ order.id }} · {{ total }}
      </p>
      <ul class="mx-auto mt-4 max-w-md space-y-1 text-left">
        <li
          v-for="item in order.items"
          :key="item.title + item.sellerUserName"
          class="flex justify-between gap-4 text-slate-900 dark:text-white"
        >
          <span class="min-w-0 [overflow-wrap:anywhere]"
            >{{ item.quantity }} × {{ item.title }}</span
          >
          <span class="shrink-0 text-slate-600 dark:text-slate-400"
            >by {{ item.sellerUserName }}</span
          >
        </li>
      </ul>
      <router-link
        to="/orders"
        class="nb-btn mt-5 bg-blue-600 px-5 py-2 hover:bg-blue-700"
      >
        View my orders
      </router-link>
    </template>

    <template v-else-if="state === 'pending'">
      <h2
        class="font-display text-2xl font-bold text-slate-900 dark:text-white"
      >
        Still confirming your payment
      </h2>
      <p class="mt-2 text-slate-700 dark:text-slate-300">
        This is taking longer than usual. Your order will appear under My orders
        once the payment is confirmed.
      </p>
      <router-link
        to="/orders"
        class="nb-btn mt-5 bg-blue-600 px-5 py-2 hover:bg-blue-700"
      >
        View my orders
      </router-link>
    </template>

    <template v-else-if="state === 'cancelled'">
      <h2
        class="font-display text-2xl font-bold text-slate-900 dark:text-white"
      >
        Checkout cancelled
      </h2>
      <p class="mt-2 text-slate-700 dark:text-slate-300">
        You haven't been charged and your cart is just as you left it.
      </p>
      <router-link
        to="/cart"
        class="nb-btn mt-5 bg-blue-600 px-5 py-2 hover:bg-blue-700"
      >
        Back to cart
      </router-link>
    </template>

    <template v-else>
      <h2
        class="font-display text-2xl font-bold text-slate-900 dark:text-white"
      >
        We couldn't find that order
      </h2>
      <router-link
        to="/orders"
        class="nb-btn mt-5 bg-blue-600 px-5 py-2 hover:bg-blue-700"
      >
        View my orders
      </router-link>
    </template>
  </div>
</template>
