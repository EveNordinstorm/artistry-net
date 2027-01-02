<script setup>
import { useRoute } from "vue-router";

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
});

const route = useRoute();

const groups = [
  [
    { label: "Feed", href: "/", icon: "house" },
    { label: "Explore", href: "/explore", icon: "compass" },
  ],
  [
    { label: "Market", href: "/market", icon: "store" },
    { label: "Cart", href: "/cart", icon: "cart-shopping" },
    { label: "Orders", href: "/orders", icon: "receipt" },
  ],
  [
    { label: "Friends", href: "/friends", icon: "user-group" },
    { label: "Profile", href: "/profile", icon: "user" },
    { label: "Saved", href: "/saved", icon: "bookmark" },
    { label: "Likes", href: "/likes", icon: "heart" },
  ],
];
</script>

<template>
  <aside
    :class="{ '-translate-x-full': !props.open, 'translate-x-0': props.open }"
    class="fixed z-10 mt-16 w-64 -translate-x-full border-b-2 border-r-2 border-slate-900 bg-slate-100 transition-transform dark:border-slate-200 dark:bg-slate-950 sm:mt-32 sm:translate-x-0 sm:border-0"
    aria-label="Leftbar"
  >
    <div class="h-full overflow-y-auto px-3 py-4">
      <ul
        v-for="(links, i) in groups"
        :key="i"
        class="space-y-2 font-bold"
        :class="
          i ? 'mt-4 border-t-2 border-slate-900 pt-4 dark:border-slate-200' : ''
        "
      >
        <li v-for="link in links" :key="link.href">
          <a
            :href="link.href"
            :aria-current="route.path === link.href ? 'page' : null"
            class="relative flex items-center border-2 p-2 text-slate-900 dark:text-white"
            :class="
              route.path === link.href
                ? 'border-slate-900 bg-slate-50 pl-4 shadow-block-sm shadow-red-500 dark:border-slate-200 dark:bg-slate-900 dark:shadow-blue-500'
                : 'border-transparent hover:border-slate-900 hover:bg-slate-50 dark:hover:border-slate-200 dark:hover:bg-slate-900'
            "
          >
            <span
              v-if="route.path === link.href"
              aria-hidden="true"
              class="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-red-400 to-blue-500"
            ></span>
            <font-awesome-icon
              :icon="link.icon"
              class="h-5 w-5 shrink-0 text-red-600 dark:text-blue-400"
            />
            <span class="ms-3">{{ link.label }}</span>
          </a>
        </li>
      </ul>
    </div>
  </aside>
</template>
