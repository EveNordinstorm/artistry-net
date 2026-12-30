<script>
import Post from "./Post.vue";
import axios from "../axios";

export default {
  name: "SharedPost",
  components: { Post },
  props: {
    shareId: { type: Number, required: true },
    shareUserName: { type: String, required: true },
    shareUserPhoto: { type: String, required: true },
    shareDateTime: { type: String, required: true },
    originalPostUserName: { type: String, required: true },
    originalPostProfilePhoto: { type: String, required: true },
    originalPostDateTime: { type: String, required: true },
    originalPostDescription: { type: String, required: true },
    originalPostImageUrl: { type: String, required: true },
    originalPostImageUrls: { type: Array, default: null },
    originalPostId: { type: Number },
  },
  data() {
    return {
      showConfirm: false,
    };
  },
  computed: {
    formattedShareDateTime() {
      if (!this.shareDateTime) return "Invalid Date";
      const date = new Date(this.shareDateTime);
      if (isNaN(date.getTime())) return "Invalid Date";
      return new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
    },
  },
  methods: {
    navigateToProfile(userName) {
      const storedUser = JSON.parse(sessionStorage.getItem("userData"));
      if (storedUser && storedUser.userName === userName) {
        this.$router.push({ path: "/profile" });
      } else {
        this.$router.push({ name: "VisitProfile", params: { userName } });
      }
    },
  },
};
</script>

<template>
  <div class="nb-card my-6 p-5 shadow-block shadow-red-500">
    <div
      class="flex cursor-pointer items-center gap-4"
      @click="navigateToProfile(shareUserName)"
    >
      <img
        :src="shareUserPhoto"
        class="nb-outline h-14 w-14 shrink-0 object-cover"
        alt="Profile photo"
      />
      <div class="min-w-0">
        <span
          class="block break-all font-display text-2xl font-bold leading-tight text-slate-900 dark:text-white"
          >{{ shareUserName }}</span
        >
        <p class="nb-label mt-1 text-slate-500 dark:text-slate-400">
          <font-awesome-icon icon="share" class="mr-1 text-red-500" />
          Shared this post on {{ formattedShareDateTime }}
        </p>
      </div>
    </div>
    <Post
      embedded
      :userName="originalPostUserName"
      :profilePhoto="originalPostProfilePhoto"
      :postDateTime="originalPostDateTime"
      :description="originalPostDescription"
      :imageUrl="originalPostImageUrl"
      :imageUrls="originalPostImageUrls"
      :postId="originalPostId"
    />
  </div>
</template>
