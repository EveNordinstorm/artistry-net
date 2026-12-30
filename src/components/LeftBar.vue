<script setup>
import { defineProps } from "vue";

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
});
</script>

<template>
  <aside
    :class="{ '-translate-x-full': !props.open, 'translate-x-0': props.open }"
    class="fixed z-10 mt-16 sm:mt-32 w-64 transition-transform -translate-x-full sm:translate-x-0 bg-white dark:bg-gray-900"
    aria-label="Leftbar"
  >
    <div class="h-full px-3 py-4 overflow-y-auto">
      <ul class="space-y-2 font-medium">
        <li>
          <a
            href="/"
            class="flex items-center p-2 text-red-600 rounded-lg dark:text-white hover:bg-red-200 dark:hover:bg-gray-700 group"
          >
            <font-awesome-icon
              icon="house"
              class="flex-shrink-0 w-5 h-5 text-red-600 transition duration-75 dark:text-blue-400 group-hover:text-blue-900 dark:group-hover:text-white"
            />
            <span class="ms-3">Feed</span>
          </a>
        </li>
        <li>
          <a
            href="/market"
            class="flex items-center p-2 text-red-600 rounded-lg dark:text-white hover:bg-red-200 dark:hover:bg-gray-700 group"
          >
            <font-awesome-icon
              icon="store"
              class="flex-shrink-0 w-5 h-5 text-red-600 transition duration-75 dark:text-blue-400 group-hover:text-blue-900 dark:group-hover:text-white"
            />
            <span class="ms-3">Market</span>
          </a>
        </li>
      </ul>
      <ul
        class="pt-4 mt-4 space-y-2 font-medium border-t border-gray-200 dark:border-gray-700"
      >
        <li>
          <a
            href="/friends"
            class="flex items-center p-2 text-red-600 rounded-lg dark:text-white hover:bg-red-200 dark:hover:bg-gray-700 group"
          >
            <font-awesome-icon
              icon="user-group"
              class="w-5 h-5 text-red-600 transition duration-75 dark:text-blue-400 group-hover:text-blue-900 dark:group-hover:text-white"
            />
            <span class="ms-3">Friends</span>
          </a>
        </li>
        <li>
          <a
            href="/profile"
            class="flex items-center p-2 text-red-600 rounded-lg dark:text-white hover:bg-red-200 dark:hover:bg-gray-700 group"
          >
            <font-awesome-icon
              icon="user"
              class="flex-shrink-0 w-5 h-5 text-red-600 transition duration-75 dark:text-blue-400 group-hover:text-blue-900 dark:group-hover:text-white"
            />
            <span class="ms-3">Profile</span>
          </a>
        </li>
        <li>
          <a
            href="/saved"
            class="flex items-center p-2 text-red-600 rounded-lg dark:text-white hover:bg-red-200 dark:hover:bg-gray-700 group"
          >
            <font-awesome-icon
              icon="bookmark"
              class="flex-shrink-0 w-5 h-5 text-red-600 transition duration-75 dark:text-blue-400 group-hover:text-blue-900 dark:group-hover:text-white"
            />
            <span class="ms-3">Saved</span>
          </a>
        </li>
        <li>
          <a
            href="/likes"
            class="flex items-center p-2 text-red-600 rounded-lg dark:text-white hover:bg-red-200 dark:hover:bg-gray-700 group"
          >
            <font-awesome-icon
              icon="heart"
              class="flex-shrink-0 w-5 h-5 text-red-600 transition duration-75 dark:text-blue-400 group-hover:text-blue-900 dark:group-hover:text-white"
            />
            <span class="ms-3">Likes</span>
          </a>
        </li>
      </ul>
    </div>
  </aside>
</template>
