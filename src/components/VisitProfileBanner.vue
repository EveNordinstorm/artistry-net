<script>
import { mapState, mapActions } from "vuex";
import axios from "../axios";
import { decodeToken } from "../utilities/JwtHelper";

export default {
  name: "VisitProfileBanner",
  props: {
    userName: { type: String, required: true },
    profilePhoto: {
      type: String,
    },
    bannerPhoto: {
      type: String,
    },
  },
  computed: {
    ...mapState(["followerCounts"]),
    followingCount() {
      return this.followerCounts[this.userName]?.followingCount || 0;
    },
    followersCount() {
      return this.followerCounts[this.userName]?.followersCount || 0;
    },
    isFollowing() {
      return this.$store.getters.isFollowing(this.userName);
    },
  },
  created() {
    this.fetchUserCounts();
  },
  methods: {
    ...mapActions(["setFollowing", "setFollowerCounts"]),
    async toggleFollow() {
      if (!sessionStorage.getItem("authToken")) {
        this.$store.commit("showAccountToast", "follow people");
        return;
      }

      try {
        const token = sessionStorage.getItem("authToken");
        const decodedToken = decodeToken(token);

        if (!decodedToken || !decodedToken.userId) {
          throw new Error("User ID not found in token");
        }

        const response = await axios.get(
          `/account/getUserDetailsByUserName/${this.userName}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const followedId = response.data.id;

        if (this.following) {
          await axios.delete(`/followers/${followedId}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          this.setFollowing({ userName: this.userName, isFollowing: false });
          this.$store.dispatch("updateFollowerCounts", {
            userName: this.userName,
            type: "decrement",
          });
        } else {
          const existingFollowResponse = await axios.get(
            `/followers/check?followerId=${decodedToken.userId}&followedId=${followedId}`
          );
          if (!existingFollowResponse.data.exists) {
            await axios.post(
              `/followers`,
              { followedID: followedId },
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );
            this.setFollowing({ userName: this.userName, isFollowing: true });
            this.$store.dispatch("updateFollowerCounts", {
              userName: this.userName,
              type: "increment",
            });
          }
        }
        this.following = !this.following;
        this.$store.dispatch("setFollowing", {
          userName: this.userName,
          isFollowing: this.following,
        });
        sessionStorage.setItem(
          "followingStates",
          JSON.stringify(this.$store.state.followingStates)
        );
      } catch (error) {
        console.error("Error toggling follow status:", error);
      }
    },
    async fetchUserCounts() {
      try {
        const response = await axios.get(`/followers/${this.userName}/counts`, {
          headers: {
            Authorization: `Bearer ${this.authToken}`,
          },
        });
        this.setFollowerCounts({
          userName: this.userName,
          counts: response.data,
        });
      } catch (error) {
        console.error("Error fetching follow counts:", error);
      }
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
      <div class="min-w-0 flex-1 basis-40">
        <h1
          class="break-all font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl"
        >
          {{ userName }}
        </h1>
        <button
          class="nb-btn mt-3 px-5 py-2 hover:bg-gradient-to-bl"
          :class="
            $store.getters.isFollowing(userName)
              ? 'bg-blue-600'
              : 'bg-gradient-to-br from-red-400 to-blue-500'
          "
          @click="toggleFollow"
        >
          {{ $store.getters.isFollowing(userName) ? "Following" : "Follow" }}
        </button>
      </div>
      <div class="flex gap-3">
        <div class="nb-outline bg-slate-100 px-4 py-2 text-center text-slate-900 dark:bg-slate-950 dark:text-white">
          <p class="font-display text-2xl font-bold leading-none">
            {{ followingCount }}
          </p>
          <p class="nb-label mt-1">Following</p>
        </div>
        <div class="nb-outline bg-slate-100 px-4 py-2 text-center text-slate-900 dark:bg-slate-950 dark:text-white">
          <p class="font-display text-2xl font-bold leading-none">
            {{ followersCount }}
          </p>
          <p class="nb-label mt-1">Followers</p>
        </div>
      </div>
    </div>
  </div>
</template>
