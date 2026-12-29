<script>
import CreatePost from "../components/CreatePost.vue";
import CreateProduct from "../components/CreateProduct.vue";

export default {
  name: "Publish",
  components: {
    CreatePost,
    CreateProduct,
  },
  props: {
    collapsible: {
      type: Boolean,
      default: false,
    },
  },
  emits: ["postCreated", "productCreated", "collapse"],
  data() {
    return {
      activeTab: "post",
    };
  },
  methods: {
    handlePostCreated(newPost) {
      this.$emit("postCreated", {
        id: newPost.id,
        userName: newPost.userName,
        description: newPost.description,
        profilePhoto: newPost.profilePhoto,
        imageUrl: newPost.imageUrl,
        imageUrls: newPost.imageUrls,
      });
    },
  },
};
</script>

<template>
  <div class="relative flex items-center justify-center bg-blue-600 rounded-xl">
    <button
      v-if="collapsible"
      type="button"
      aria-label="Collapse"
      title="Collapse"
      class="absolute right-3 top-5 z-30 rounded-lg p-3 text-white hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-white"
      @click="$emit('collapse')"
    >
      <svg
        class="h-5 w-5"
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 10 6"
      >
        <path
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="1.5"
          d="m1 1 4 4 4-4"
        />
      </svg>
    </button>
    <div class="block w-full z-0 md:z-20">
      <ul
        class="flex flex-wrap text-xl font-medium text-center p-3 text-gray-500 border-b border-gray-200 rounded-t-lg bg-blue-600 dark:border-gray-700 dark:text-gray-400"
        id="defaultTab"
        role="tablist"
      >
        <li class="me-2">
          <button
            id="post-tab"
            type="button"
            role="tab"
            aria-controls="post"
            :aria-selected="activeTab === 'post'"
            @click="activeTab = 'post'"
            :class="[
              'inline-block py-4 px-6 rounded-ss-lg transition',
              activeTab === 'post'
                ? 'bg-white text-blue-600'
                : 'bg-blue-600 text-white hover:bg-blue-500',
            ]"
          >
            Post
          </button>
        </li>
        <li class="me-2">
          <button
            id="sell-tab"
            type="button"
            role="tab"
            aria-controls="sell"
            :aria-selected="activeTab === 'sell'"
            @click="activeTab = 'sell'"
            :class="[
              'inline-block py-4 px-6 transition',
              activeTab === 'sell'
                ? 'bg-white text-blue-600'
                : 'bg-blue-600 text-white hover:bg-blue-500',
            ]"
          >
            Sell
          </button>
        </li>
      </ul>
      <div id="defaultTabContent">
        <div
          :class="{ hidden: activeTab !== 'post', block: activeTab === 'post' }"
          id="post"
          role="tabpanel"
          aria-labelledby="post-tab"
        >
          <CreatePost @postCreated="handlePostCreated" />
        </div>
        <div
          :class="{ hidden: activeTab !== 'sell', block: activeTab === 'sell' }"
          id="sell"
          role="tabpanel"
          aria-labelledby="sell-tab"
        >
          <CreateProduct @productCreated="$emit('productCreated')" />
        </div>
      </div>
    </div>
  </div>
</template>
