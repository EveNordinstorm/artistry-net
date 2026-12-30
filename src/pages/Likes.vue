<script>
import PageHeader from "../components/PageHeader.vue";
import axios from "../axios";
import Post from "../components/Post.vue";

export default {
  name: "Likes",
  components: {
    PageHeader,
    Post,
  },
  data() {
    return {
      likedPosts: [],
      message: "",
    };
  },
  methods: {
    constructAbsoluteUrl(relativePath) {
      if (!relativePath.startsWith("http") && relativePath.startsWith("/")) {
        return `${import.meta.env.VITE_API_BASE_URL}${relativePath}`;
      }
      return relativePath;
    },
    async fetchLikedPosts() {
      const token = sessionStorage.getItem("authToken");
      if (!token) {
        this.message = "Create an account to like posts."; // Message for no token
        return;
      }
      try {
        const response = await axios.get("/likes/user", {
          headers: { Authorization: `Bearer ${token}` },
        });

        this.likedPosts = response.data
          .map((post) => ({
            ...post,
            profilePhoto: this.constructAbsoluteUrl(post.profilePhoto),
            imageUrl: this.constructAbsoluteUrl(post.imageUrl),
            postDateTime: post.postDateTime
              ? new Date(post.postDateTime).toISOString()
              : "",
          }))
          .sort((a, b) => new Date(b.postDateTime) - new Date(a.postDateTime));

        // Set message if no liked posts are found
        if (this.likedPosts.length === 0) {
          this.message = "You haven't liked any posts yet.";
        } else {
          this.message = ""; // Clear message if posts are found
        }
      } catch (error) {
        console.error("Error fetching liked posts:", error);
      }
    },
  },
  mounted() {
    this.fetchLikedPosts();
  },
};
</script>

<template>
  <PageHeader
    title="Likes"
    subtitle="Posts you have liked."
    icon="heart"
    tone="red"
  />

  <div v-if="likedPosts.length">
    <Post
      v-for="post in likedPosts"
      :key="post.id"
      :userName="post.userName"
      :profilePhoto="post.profilePhoto"
      :postDateTime="post.postDateTime"
      :description="post.description"
      :imageUrl="post.imageUrl"
      :imageUrls="post.imageUrls"
      :postId="post.id"
      :canDelete="false"
    />
  </div>

  <p
    v-else
    class="nb-card p-5 text-center font-medium text-slate-900 dark:text-white"
  >
    {{ message }}
  </p>
</template>
