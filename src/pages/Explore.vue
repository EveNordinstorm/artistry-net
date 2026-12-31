<script>
import PageHeader from "../components/PageHeader.vue";
import ScrollTopButton from "../components/ScrollTopButton.vue";
import Post from "../components/Post.vue";
import FormMessage from "../components/FormMessage.vue";
import Pagination from "../components/Pagination.vue";
import axios from "../axios";
import { getErrorMessage } from "../utilities/errors";
import { pageFromQuery, readPaging } from "../utilities/paging";

const PAGE_SIZE = 24;
const TYPING_DELAY = 350;

export default {
  name: "Explore",
  components: {
    ScrollTopButton,
    PageHeader,
    Post,
    FormMessage,
    Pagination,
  },
  data() {
    const { search } = this.$route.query;
    return {
      query: typeof search === "string" ? search : "",
      // The text the posts below belong to
      term: "",
      posts: [],
      page: 1,
      totalPages: null,
      hasNext: false,
      isLoading: true,
      error: "",
      typingDelay: TYPING_DELAY,
    };
  },
  computed: {
    // From the store, so signing out on this page updates it straight away
    currentUserName() {
      const { isLoggedIn, user } = this.$store.state;
      return isLoggedIn ? user.userName : null;
    },
  },
  created() {
    this.latestRequest = 0;
    this.fetchPosts(pageFromQuery(this.$route.query));
  },
  beforeUnmount() {
    clearTimeout(this.timer);
  },
  methods: {
    schedule(delay = 0) {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.fetchPosts(), delay);
    },
    async fetchPosts(page = 1) {
      const term = this.query.trim();
      // Only the newest request may update the page
      const request = ++this.latestRequest;
      this.isLoading = true;
      this.error = "";
      this.$router.replace({
        query: {
          ...(term ? { search: term } : {}),
          ...(page > 1 ? { page } : {}),
        },
      });

      try {
        const response = await axios.get("/posts", {
          params: { search: term || undefined, page, pageSize: PAGE_SIZE },
        });
        if (request !== this.latestRequest) return;

        const paging = readPaging(response, page, PAGE_SIZE);
        // A page past the end
        if (!response.data.length && page > 1) {
          this.fetchPosts(Math.min(paging.totalPages || 1, page - 1));
          return;
        }

        const found = response.data
          .map((post) => ({
            ...post,
            profilePhoto: `${import.meta.env.VITE_API_BASE_URL}${
              post.profilePhoto
            }`,
            imageUrl: `${import.meta.env.VITE_API_BASE_URL}${post.imageUrl}`,
            postDateTime: post.postDateTime
              ? new Date(post.postDateTime).toISOString()
              : "",
          }))
          .sort((a, b) => new Date(b.postDateTime) - new Date(a.postDateTime));

        this.posts = found;
        this.term = term;
        this.page = page;
        this.totalPages = paging.totalPages;
        this.hasNext = paging.hasNext;
      } catch (error) {
        if (request !== this.latestRequest) return;
        console.error("Error fetching posts:", error);
        this.error = getErrorMessage(
          error,
          "Posts couldn't be loaded. Please try again.",
        );
      } finally {
        if (request === this.latestRequest) this.isLoading = false;
      }
    },
    changePage(page) {
      this.fetchPosts(page);
      window.scrollTo({ top: 0 });
    },
    handlePostDeleted(postId) {
      this.posts = this.posts.filter((post) => post.id !== postId);
    },
  },
};
</script>

<template>
  <PageHeader
    title="Explore"
    subtitle="Discover new work from artists across Artistry Net."
    icon="compass"
  />

  <div
    v-if="!currentUserName"
    class="nb-card mb-8 flex flex-wrap items-center justify-between gap-3 p-4"
  >
    <p class="font-bold text-slate-900 dark:text-white">
      Join Artistry Net to post, follow artists and sell your work.
    </p>
    <router-link
      to="/login"
      class="nb-btn bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 px-4 py-2 text-sm hover:bg-gradient-to-br"
    >
      Login or register
    </router-link>
  </div>

  <form
    role="search"
    aria-label="Search posts"
    class="nb-card mb-2 p-3 shadow-block-sm shadow-slate-900 dark:shadow-slate-200 sm:p-4"
    @submit.prevent="schedule()"
  >
    <div class="nb-field flex items-center">
      <font-awesome-icon
        icon="magnifying-glass"
        class="ml-3 h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400"
      />
      <input
        v-model="query"
        type="search"
        aria-label="Search posts"
        placeholder="Search posts or artists"
        autocomplete="off"
        class="block w-full flex-1 border-0 bg-transparent py-2 pl-3 text-slate-900 placeholder:text-slate-500 focus:ring-0 dark:text-white dark:placeholder:text-slate-400"
        @input="schedule(typingDelay)"
      />
    </div>
  </form>

  <FormMessage v-if="error" :message="error" />

  <div
    v-if="posts.length"
    :key="currentUserName"
    class="mt-6 grid gap-6 xl:grid-cols-2"
    :aria-busy="isLoading"
  >
    <Post
      v-for="post in posts"
      :key="post.id"
      class="!my-0 min-w-0"
      compact
      :postId="post.id"
      :userName="post.userName"
      :profilePhoto="post.profilePhoto"
      :postDateTime="post.postDateTime"
      :description="post.description"
      :imageUrl="post.imageUrl"
      :imageUrls="post.imageUrls"
      :canDelete="post.userName === currentUserName"
      @postDeleted="handlePostDeleted"
    />
  </div>
  <p
    v-else-if="!isLoading && !error"
    class="nb-card mt-6 p-5 text-center font-medium text-slate-900 dark:text-white"
  >
    {{ term ? `No posts found for "${term}".` : "No posts yet." }}
  </p>

  <p
    v-if="isLoading"
    role="status"
    class="mt-6 text-center font-medium text-slate-900 dark:text-white"
  >
    Loading...
  </p>

  <Pagination
    :page="page"
    :totalPages="totalPages"
    :hasNext="hasNext"
    :disabled="isLoading"
    @change="changePage"
  />
  <ScrollTopButton />
</template>
