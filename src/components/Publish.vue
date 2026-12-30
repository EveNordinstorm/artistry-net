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
      tabs: [
        ["post", "Post"],
        ["sell", "Sell"],
      ],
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
  <div class="nb-card relative shadow-block shadow-red-500">
    <button
      v-if="collapsible"
      type="button"
      aria-label="Collapse"
      title="Collapse"
      class="absolute right-1 top-1 z-30 p-3 text-white hover:bg-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
      @click="$emit('collapse')"
    >
      <font-awesome-icon icon="chevron-down" class="block h-5 w-5" />
    </button>
    <div class="block w-full">
      <ul
        class="flex border-b-2 border-slate-900 bg-blue-600 font-display text-lg font-bold dark:border-slate-200"
        id="defaultTab"
        role="tablist"
      >
        <li v-for="[tab, label] in tabs" :key="tab">
          <button
            :id="`${tab}-tab`"
            type="button"
            role="tab"
            :aria-controls="tab"
            :aria-selected="activeTab === tab"
            @click="activeTab = tab"
            :class="[
              'border-r-2 border-slate-900 px-6 py-3 uppercase tracking-wide transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-blue-300 dark:border-slate-200',
              activeTab === tab
                ? 'bg-slate-50 text-blue-700 dark:bg-slate-900 dark:text-white'
                : 'text-white hover:bg-blue-500',
            ]"
          >
            {{ label }}
          </button>
        </li>
      </ul>
      <div
        aria-hidden="true"
        class="h-1.5 bg-gradient-to-r from-red-400 to-blue-500"
      ></div>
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
