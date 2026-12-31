<script>
import axios from "../axios";
import Friend from "./Friend.vue";
import FormMessage from "./FormMessage.vue";

const PAGE_SIZE = 20;
const TYPING_DELAY = 350;

export default {
  name: "UserSearch",
  components: { Friend, FormMessage },
  emits: ["followChanged"],
  data() {
    return {
      query:
        typeof this.$route.query.search === "string"
          ? this.$route.query.search
          : "",
      term: "",
      users: [],
      page: 1,
      hasMore: false,
      isLoading: false,
      error: "",
      typingDelay: TYPING_DELAY,
    };
  },
  created() {
    this.latestRequest = 0;
    if (this.query.trim()) this.search();
  },
  beforeUnmount() {
    clearTimeout(this.timer);
  },
  methods: {
    schedule(delay = 0) {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.search(), delay);
    },
    async search(page = 1) {
      const term = this.query.trim();
      const request = ++this.latestRequest;
      this.error = "";

      if (page === 1) {
        this.$router.replace({ query: term ? { search: term } : {} });
      }
      if (!term) {
        this.term = "";
        this.users = [];
        this.hasMore = false;
        this.isLoading = false;
        return;
      }

      this.isLoading = true;
      try {
        const { data } = await axios.get("/account/search", {
          params: { query: term, page, pageSize: PAGE_SIZE },
        });
        if (request !== this.latestRequest) return;

        const ownName = JSON.parse(
          sessionStorage.getItem("userData"),
        )?.userName;
        const found = data
          .filter((user) => user.userName !== ownName)
          .map((user) => ({
            ...user,
            profilePhoto: `${import.meta.env.VITE_API_BASE_URL}${
              user.profilePhoto
            }`,
          }));

        this.users =
          page === 1
            ? found
            : [
                ...this.users,
                ...found.filter(
                  (user) => !this.users.some((shown) => shown.id === user.id),
                ),
              ];
        this.term = term;
        this.page = page;
        this.hasMore = data.length === PAGE_SIZE;
      } catch (error) {
        if (request !== this.latestRequest) return;
        console.error("Error searching for people:", error);
        this.error = "People couldn't be searched. Please try again.";
      } finally {
        if (request === this.latestRequest) this.isLoading = false;
      }
    },
  },
};
</script>

<template>
  <section
    aria-labelledby="userSearchHeading"
    class="nb-card mb-8 p-3 shadow-block-sm sm:p-4 shadow-slate-900 dark:shadow-slate-200"
  >
    <h2
      id="userSearchHeading"
      class="nb-label mb-2 text-blue-700 dark:text-blue-300"
    >
      Find people to follow
    </h2>
    <form
      role="search"
      class="nb-field flex items-center"
      @submit.prevent="schedule()"
    >
      <font-awesome-icon
        icon="magnifying-glass"
        class="ml-3 h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400"
      />
      <input
        v-model="query"
        type="search"
        aria-label="Search by username"
        placeholder="Search by username"
        autocomplete="off"
        class="block w-full flex-1 border-0 bg-transparent py-2 pl-3 text-slate-900 placeholder:text-slate-500 focus:ring-0 dark:text-white dark:placeholder:text-slate-400"
        @input="schedule(typingDelay)"
      />
    </form>

    <FormMessage v-if="error" :message="error" />

    <div v-if="term" class="mt-5 pr-1" :aria-busy="isLoading">
      <Friend
        v-for="user in users"
        :key="user.id"
        :followedId="user.id"
        :userName="user.userName"
        :profilePhoto="user.profilePhoto"
        @followChanged="$emit('followChanged', $event)"
      />
      <p
        v-if="!users.length && !isLoading && !error"
        class="font-medium text-slate-900 dark:text-white"
      >
        No one found for "{{ term }}".
      </p>
    </div>

    <p
      v-if="isLoading"
      role="status"
      class="mt-4 font-medium text-slate-900 dark:text-white"
    >
      Searching...
    </p>
    <div v-else-if="hasMore" class="mt-4 flex justify-center">
      <button
        type="button"
        class="nb-btn bg-blue-600 px-6 py-2 hover:bg-blue-700"
        @click="search(page + 1)"
      >
        Load more
      </button>
    </div>
  </section>
</template>
