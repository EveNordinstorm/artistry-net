<script>
import axios from "../axios";
import PageHeader from "../components/PageHeader.vue";
import FormMessage from "../components/FormMessage.vue";
import { getErrorMessage } from "../utilities/errors";
import { resolveImages } from "../utilities/images";
import { isHidden } from "../utilities/stock";
import { formatMoney } from "../utilities/money";

const MAX_PRE_ORDER = 99;

export default {
  name: "Cart",
  components: { PageHeader, FormMessage },
  data() {
    return {
      isLoading: true,
      error: "",
      busyId: null,
      checkingOut: false,
    };
  },
  computed: {
    lines() {
      return this.$store.state.cart.map(({ productId, quantity, product }) => {
        const preOrder =
          product.quantity === 0 && product.whenSoldOut === "PreOrder";
        const unavailable =
          isHidden(product) || (product.quantity === 0 && !preOrder);
        const max = preOrder ? MAX_PRE_ORDER : product.quantity;

        let notice = "";
        if (unavailable) notice = "No longer available";
        else if (quantity > max) notice = `Only ${max} left. Lower the quantity.`;

        return {
          productId,
          quantity,
          product,
          preOrder,
          unavailable,
          max,
          notice,
          image: resolveImages(product)[0],
          price: formatMoney(product.price),
          total: formatMoney(product.price * quantity),
        };
      });
    },
    buyable() {
      return this.lines.filter((line) => !line.unavailable);
    },
    itemCount() {
      return this.buyable.reduce((sum, line) => sum + line.quantity, 0);
    },
    subtotal() {
      return formatMoney(
        this.buyable.reduce(
          (sum, line) => sum + line.product.price * line.quantity,
          0,
        ),
      );
    },
    hasProblems() {
      return this.lines.some((line) => line.notice);
    },
  },
  async created() {
    try {
      await this.$store.dispatch("fetchCart");
    } catch (error) {
      console.error("Error fetching cart:", error);
      this.error = "Your cart couldn't be loaded. Please try again.";
    } finally {
      this.isLoading = false;
    }
  },
  methods: {
    async change(line, action, payload) {
      if (this.busyId) return;
      this.busyId = line.productId;
      this.error = "";
      try {
        await this.$store.dispatch(action, payload);
      } catch (error) {
        console.error("Error updating cart:", error);
        this.error = getErrorMessage(
          error,
          "Your cart couldn't be updated. Please try again.",
        );
      } finally {
        this.busyId = null;
      }
    },
    async checkout() {
      if (this.checkingOut) return;
      this.checkingOut = true;
      this.error = "";
      try {
        const { data } = await axios.post("/checkout");
        // Payment happens on Stripe's own page
        window.location.href = data.url;
      } catch (error) {
        console.error("Error starting checkout:", error);
        this.error = getErrorMessage(
          error,
          "Checkout couldn't be started. Please try again.",
        );
        this.checkingOut = false;
        // Stock may have changed since the cart was loaded
        this.$store.dispatch("fetchCart").catch(() => {});
      }
    },
    setQuantity(line, quantity) {
      this.change(line, "setCartQuantity", {
        productId: line.productId,
        quantity,
      });
    },
    remove(line) {
      this.change(line, "removeFromCart", line.productId);
    },
  },
};
</script>

<template>
  <PageHeader
    title="Cart"
    subtitle="Art you've picked out, ready for checkout."
    icon="cart-shopping"
    tone="blue"
  />

  <p v-if="isLoading" class="mt-5 text-center text-black dark:text-white">
    Loading...
  </p>
  <template v-else>
    <FormMessage v-if="error" :message="error" />

    <div v-if="!lines.length && !error" class="nb-card mt-6 p-6 text-center">
      <h2
        class="font-display text-2xl font-bold text-slate-900 dark:text-white"
      >
        Your cart is empty
      </h2>
      <p class="mt-2 text-slate-700 dark:text-slate-300">
        Find something you love in the Market.
      </p>
      <router-link
        to="/market"
        class="nb-btn mt-4 bg-gradient-to-br from-red-400 to-blue-700 px-5 py-2 hover:bg-gradient-to-bl"
      >
        Browse the Market
      </router-link>
    </div>

    <div v-if="lines.length" class="mt-6 grid gap-8 xl:grid-cols-3">
      <ul class="space-y-5 xl:col-span-2">
        <li
          v-for="line in lines"
          :key="line.productId"
          class="nb-card flex gap-4 p-3 shadow-block-sm shadow-blue-600 dark:shadow-blue-500 sm:p-4"
          :class="line.unavailable && 'opacity-70'"
        >
          <img
            v-if="line.image"
            :src="line.image"
            alt=""
            class="nb-outline h-20 w-20 shrink-0 object-cover sm:h-28 sm:w-28"
          />
          <div class="flex min-w-0 flex-1 flex-col">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <p
                  class="break-words font-display text-lg font-bold leading-tight text-slate-900 dark:text-white"
                >
                  {{ line.product.title }}
                </p>
                <p
                  class="text-sm text-slate-600 [overflow-wrap:anywhere] dark:text-slate-400"
                >
                  by {{ line.product.userName }} · {{ line.price }} each
                </p>
              </div>
              <p
                class="shrink-0 font-display text-lg font-bold text-slate-900 dark:text-white"
              >
                {{ line.total }}
              </p>
            </div>

            <p
              v-if="line.notice || line.preOrder"
              class="nb-label mt-2"
              :class="
                line.notice
                  ? 'text-red-700 dark:text-red-400'
                  : 'text-blue-700 dark:text-blue-300'
              "
            >
              {{ line.notice || "Pre-order" }}
            </p>

            <div class="mt-auto flex flex-wrap items-center gap-3 pt-3">
              <div
                v-if="!line.unavailable"
                class="nb-outline flex items-center bg-white dark:bg-slate-950"
              >
                <button
                  type="button"
                  class="px-3 py-1.5 text-slate-900 hover:bg-slate-200 disabled:pointer-events-none disabled:opacity-40 dark:text-white dark:hover:bg-slate-800"
                  :aria-label="`Decrease quantity of ${line.product.title}`"
                  :disabled="busyId !== null || line.quantity <= 1"
                  @click="setQuantity(line, line.quantity - 1)"
                >
                  <font-awesome-icon icon="minus" class="h-3 w-3" />
                </button>
                <span
                  class="min-w-[2.5rem] border-x-2 border-slate-900 px-2 py-1.5 text-center font-bold text-slate-900 dark:border-slate-200 dark:text-white"
                  aria-live="polite"
                  >{{ line.quantity }}</span
                >
                <button
                  type="button"
                  class="px-3 py-1.5 text-slate-900 hover:bg-slate-200 disabled:pointer-events-none disabled:opacity-40 dark:text-white dark:hover:bg-slate-800"
                  :aria-label="`Increase quantity of ${line.product.title}`"
                  :disabled="busyId !== null || line.quantity >= line.max"
                  @click="setQuantity(line, line.quantity + 1)"
                >
                  <font-awesome-icon icon="plus" class="h-3 w-3" />
                </button>
              </div>
              <button
                type="button"
                class="font-bold text-red-700 underline underline-offset-2 hover:text-red-900 disabled:opacity-40 dark:text-red-400 dark:hover:text-red-300"
                :disabled="busyId !== null"
                @click="remove(line)"
              >
                Remove
              </button>
            </div>
          </div>
        </li>
      </ul>

      <section
        aria-labelledby="cartSummaryHeading"
        class="nb-card h-fit p-5 shadow-block shadow-red-500"
      >
        <h2
          id="cartSummaryHeading"
          class="font-display text-2xl font-bold text-slate-900 dark:text-white"
        >
          Summary
        </h2>
        <dl class="mt-4 space-y-2 text-slate-900 dark:text-white">
          <div class="flex justify-between">
            <dt>Items</dt>
            <dd class="font-bold">{{ itemCount }}</dd>
          </div>
          <div
            class="flex justify-between border-t-2 border-slate-900 pt-2 font-display text-xl font-bold dark:border-slate-200"
          >
            <dt>Subtotal</dt>
            <dd>{{ subtotal }}</dd>
          </div>
        </dl>
        <p
          v-if="hasProblems"
          class="mt-3 text-sm font-bold text-red-700 dark:text-red-400"
        >
          Fix the items marked in red before checking out.
        </p>
        <button
          type="button"
          class="nb-btn mt-5 w-full bg-gradient-to-r from-red-400 to-red-600 px-5 py-2.5 disabled:pointer-events-none disabled:bg-slate-400 disabled:bg-none disabled:shadow-none dark:disabled:bg-slate-600"
          :disabled="checkingOut || hasProblems || !buyable.length"
          @click="checkout"
        >
          {{ checkingOut ? "Opening checkout..." : "Checkout" }}
        </button>
        <p class="mt-2 text-center text-sm text-slate-600 dark:text-slate-400">
          You pay on Stripe's secure test page.
        </p>
      </section>
    </div>
  </template>
</template>
