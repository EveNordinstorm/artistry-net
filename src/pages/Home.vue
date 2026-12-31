<script>
import FloatingPublish from "../components/FloatingPublish.vue";
import Post from "../components/Post.vue";
import SharedPost from "../components/SharedPost.vue";
import FormMessage from "../components/FormMessage.vue";
import Pagination from "../components/Pagination.vue";
import axios from "../axios";
import { getErrorMessage } from "../utilities/errors";
import { pageFromQuery, readPaging } from "../utilities/paging";

const PAGE_SIZE = 12;

export default {
  name: "Home",
  components: {
    FloatingPublish,
    FormMessage,
    Pagination,
    Post,
    SharedPost,
  },
  data() {
    return {
      currentUser: null,
      postsAndShares: [],
      page: 1,
      totalPages: null,
      hasNext: false,
      isLoading: true,
      error: null,
    };
  },
  async created() {
    try {
      await this.fetchPostsAndShares(pageFromQuery(this.$route.query));
    } catch (error) {
      console.error("Error during component creation:", error);
      this.error = "Error initializing component.";
      this.isLoading = false;
    }
  },
  methods: {
    async fetchPostsAndShares(page = 1) {
      this.isLoading = true;
      this.error = null;
      try {
        const response = await axios.get("/feed", {
          params: { page, pageSize: PAGE_SIZE },
        });

        const paging = readPaging(response, page, PAGE_SIZE);
        // A page past the end
        if (!response.data.length && page > 1) {
          await this.changePage(Math.min(paging.totalPages || 1, page - 1));
          return;
        }
        this.page = page;
        this.totalPages = paging.totalPages;
        this.hasNext = paging.hasNext;

        const feedPosts = response.data
          .filter((item) => item.type === "post")
          .map((item) => item.post);
        const feedShares = response.data
          .filter((item) => item.type === "share")
          .map((item) => item.share);

        const posts = feedPosts.map((post) => ({
          type: "post",
          data: {
            ...post,
            profilePhoto: `${import.meta.env.VITE_API_BASE_URL}${
              post.profilePhoto
            }`,
            imageUrl: `${import.meta.env.VITE_API_BASE_URL}${post.imageUrl}`,
            postDateTime: post.postDateTime
              ? new Date(post.postDateTime).toISOString()
              : "",
          },
          date: new Date(post.postDateTime),
        }));

        const shares = feedShares.map((share) => ({
          type: "share",
          data: {
            ...share,
            sharer: {
              userName: share.sharer?.userName || "Unknown",
              profilePhoto: `${import.meta.env.VITE_API_BASE_URL}${
                share.sharer?.profilePhoto
              }`,
            },
            postDetails: {
              ...share.originalPost,
              profilePhoto: `${import.meta.env.VITE_API_BASE_URL}${
                share.originalPost?.profilePhoto
              }`,
              imageUrl: `${import.meta.env.VITE_API_BASE_URL}${
                share.originalPost?.imageUrl
              }`,
              userName: share.originalPost?.userName || "Unknown",
              description:
                share.originalPost?.description || "No description available",
              postDateTime: share.originalPost?.postDateTime
                ? new Date(share.originalPost?.postDateTime).toISOString()
                : "",
            },
          },
          date: new Date(share.shareDateTime),
          shareDateTime: new Date(share.shareDateTime).toISOString(),
        }));

        this.postsAndShares = [...posts, ...shares].sort(
          (a, b) => b.date - a.date,
        );
        this.isLoading = false;
      } catch (error) {
        console.error("Error fetching posts or shares:", error);
        this.error = getErrorMessage(
          error,
          "Your feed couldn't be loaded. Please try again.",
        );
        this.isLoading = false;
      }
    },
    async changePage(page) {
      this.$router.replace({ query: page > 1 ? { page } : {} });
      await this.fetchPostsAndShares(page);
      window.scrollTo({ top: 0 });
    },
    handlePostCreated(newPost) {
      const post = {
        type: "post",
        data: {
          id: newPost.id,
          userName: newPost.userName,
          description: newPost.description,
          profilePhoto: newPost.profilePhoto,
          imageUrl: newPost.imageUrl,
          imageUrls: newPost.imageUrls,
          postDateTime: new Date().toISOString(),
        },
        date: new Date(),
      };
      this.postsAndShares.unshift(post);
    },
    handlePostDeleted(postId) {
      this.postsAndShares = this.postsAndShares.filter((item) => {
        if (item.type === "share") {
          return item.data.postDetails.id !== postId;
        } else {
          return item.data.id !== postId;
        }
      });
    },
    handleShareCreated(newShare) {
      const share = {
        type: "share",
        data: {
          id: newShare.id,
          sharer: {
            userName: newShare.sharer.userName,
            profilePhoto: newShare.sharer.profilePhoto,
          },
          postDetails: {
            id: newShare.postDetails.id,
            userName: newShare.postDetails.userName,
            description: newShare.postDetails.description,
            profilePhoto: newShare.postDetails.profilePhoto,
            imageUrl: newShare.postDetails.imageUrl,
            imageUrls: newShare.postDetails.imageUrls,
            postDateTime: newShare.postDetails.postDateTime,
          },
          shareDateTime: new Date(newShare.shareDateTime).toISOString(),
        },
        date: new Date(newShare.shareDateTime).toISOString(),
      };
      this.postsAndShares.unshift(share);
    },
    handleShareRemoved(postId) {
      this.postsAndShares = this.postsAndShares.filter(
        (item) =>
          !(item.type === "share" && item.data.postDetails.id === postId),
      );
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
  <FloatingPublish @postCreated="handlePostCreated" />
  <div class="text-black dark:text-white mt-5 text-center" v-if="isLoading">
    Loading...
  </div>
  <FormMessage v-else-if="error" :message="error" />
  <div
    v-else-if="!postsAndShares.length"
    class="nb-card mt-6 p-5 text-center text-slate-900 dark:text-white"
  >
    <p class="font-display text-xl font-bold">Your feed is empty</p>
    <p class="mt-2">Posts from you and the people you follow appear here.</p>
    <div class="mt-4 flex flex-wrap justify-center gap-3">
      <router-link
        to="/explore"
        class="nb-btn bg-gradient-to-br from-red-400 to-blue-500 px-4 py-2 text-sm hover:bg-gradient-to-bl"
      >
        Explore posts
      </router-link>
      <router-link
        to="/friends"
        class="nb-btn bg-blue-600 px-4 py-2 text-sm hover:bg-blue-700"
      >
        Find people to follow
      </router-link>
    </div>
  </div>
  <div v-else>
    <div v-for="item in postsAndShares" :key="item.data.id">
      <Post
        v-if="item.type === 'post'"
        :postId="item.data.id"
        :userName="item.data.userName"
        :profilePhoto="item.data.profilePhoto"
        :postDateTime="item.data.postDateTime"
        :description="item.data.description"
        :imageUrl="item.data.imageUrl"
        :imageUrls="item.data.imageUrls"
        :canDelete="currentUser && item.data.userName === currentUser.userName"
        @postDeleted="handlePostDeleted"
        @shareCreated="handleShareCreated"
        @shareRemoved="handleShareRemoved"
      />
      <SharedPost
        v-else-if="item.type === 'share'"
        :shareId="item.data.id"
        :originalPostId="item.data.postDetails.id"
        :shareUserName="item.data.sharer.userName"
        :shareUserPhoto="item.data.sharer.profilePhoto"
        :shareDateTime="item.data.shareDateTime"
        :originalPostUserName="item.data.postDetails.userName"
        :originalPostProfilePhoto="item.data.postDetails.profilePhoto"
        :originalPostDateTime="item.data.postDetails.postDateTime"
        :originalPostDescription="item.data.postDetails.description"
        :originalPostImageUrl="item.data.postDetails.imageUrl"
        :originalPostImageUrls="item.data.postDetails.imageUrls"
        :canDelete="currentUser && item.data.userName === currentUser.userName"
        @postDeleted="handlePostDeleted"
        @shareCreated="handleShareCreated"
        @shareRemoved="handleShareRemoved"
      />
    </div>
  </div>
  <Pagination
    :page="page"
    :totalPages="totalPages"
    :hasNext="hasNext"
    :disabled="isLoading"
    @change="changePage"
  />
</template>
