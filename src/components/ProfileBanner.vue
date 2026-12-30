<script>
import { mapState, mapActions } from "vuex";
import axios from "../axios";
import EditProfileModal from "../components/EditProfileModal.vue";

export default {
  name: "ProfileBanner",
  components: {
    EditProfileModal,
  },
  data() {
    return {
      isModalOpen: false,
    };
  },
  computed: {
    ...mapState(["user", "followerCounts"]),
    userName() {
      return this.user.userName || "Unknown User";
    },
    profilePhoto() {
      const profilePhotoPath =
        this.user.profilePhoto || "/images/profiles/artistry-net-logo-11.jpg";
      return `${import.meta.env.VITE_API_BASE_URL}${profilePhotoPath}`;
    },
    bannerPhoto() {
      if (this.user.bannerPhoto && this.user.bannerPhoto !== "null") {
        return `${import.meta.env.VITE_API_BASE_URL}/${this.user.bannerPhoto}`;
      }
      return `${
        import.meta.env.VITE_API_BASE_URL
      }/images/banners/david-pisnoy-46juD4zY1XA-unsplash.jpg`;
    },
    followingCount() {
      return this.followerCounts[this.userName]?.followingCount || 0;
    },
    followersCount() {
      return this.followerCounts[this.userName]?.followersCount || 0;
    },
  },
  created() {
    this.fetchUserCounts();
  },
  methods: {
    ...mapActions(["setFollowerCounts"]),
    async fetchUserCounts() {
      const token = sessionStorage.getItem("authToken");

      if (!token) {
        console.error("Token is missing.");
        return;
      }

      try {
        const response = await axios.get(`/followers/${this.userName}/counts`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        this.setFollowerCounts({
          userName: this.userName,
          counts: response.data,
        });
      } catch (error) {
        console.error("Error fetching follower counts:", error);
      }
    },
    openModal() {
      this.isModalOpen = true;
    },
    closeModal() {
      this.isModalOpen = false;
    },
    updateUser(updatedUser) {
      this.$store.commit("setUser", updatedUser);
    },
  },
};
</script>

<template>
  <div class="nb-card mb-8 shadow-block shadow-red-500">
    <div class="relative">
      <img
        class="h-40 w-full object-cover sm:h-56"
        :src="bannerPhoto"
        alt="banner image"
      />
      <div class="absolute right-4 top-4">
        <button
          @click="openModal"
          type="button"
          class="nb-btn bg-blue-600 px-4 py-2 hover:bg-blue-700"
        >
          Edit Profile
        </button>
      </div>
    </div>
    <div
      aria-hidden="true"
      class="h-3 border-y-2 border-slate-900 bg-gradient-to-r from-red-400 to-blue-500 dark:border-slate-200"
    ></div>
    <div class="flex flex-wrap items-end gap-x-5 gap-y-4 p-5">
      <img
        class="nb-outline relative -mt-16 h-28 w-28 shrink-0 bg-slate-50 object-cover shadow-block-sm shadow-slate-900 dark:shadow-slate-200 sm:-mt-20 sm:h-36 sm:w-36"
        :src="profilePhoto"
        alt="profile picture"
      />
      <h1
        class="min-w-0 flex-1 basis-40 break-all font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl"
      >
        {{ userName }}
      </h1>
      <div class="flex gap-3">
        <a href="/friends" class="nb-outline bg-slate-100 px-4 py-2 text-center text-slate-900 dark:bg-slate-950 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-800">
          <p class="font-display text-2xl font-bold leading-none">
            {{ followingCount }}
          </p>
          <p class="nb-label mt-1">Following</p>
        </a>
        <a href="/friends" class="nb-outline bg-slate-100 px-4 py-2 text-center text-slate-900 dark:bg-slate-950 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-800">
          <p class="font-display text-2xl font-bold leading-none">
            {{ followersCount }}
          </p>
          <p class="nb-label mt-1">Followers</p>
        </a>
      </div>
    </div>

    <EditProfileModal
      :isOpen="isModalOpen"
      :user="user"
      @close="closeModal"
      @updateUser="updateUser"
    />
  </div>
</template>
