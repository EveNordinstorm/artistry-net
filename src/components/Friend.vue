<script>
import { mapGetters, mapActions } from "vuex";
import axios from "../axios";
import { decodeToken } from "../utilities/JwtHelper";

export default {
  name: "Friend",
  props: {
    followedId: String,
    userName: { type: String, required: true },
    profilePhoto: { type: String, required: true },
  },
  emits: ["followChanged"],
  computed: {
    // Use Vuex to get the follow state globally
    ...mapGetters(["isFollowing"]),
    isFollowingState() {
      return this.isFollowing(this.userName);
    },
  },
  created() {
    this.fetchFollowStatus();
  },
  methods: {
    // Use Vuex actions to update the follow state globally
    ...mapActions(["setFollowing", "updateFollowerCounts"]),
    async fetchFollowStatus() {
      const token = sessionStorage.getItem("authToken");
      const decodedToken = decodeToken(token);

      if (!decodedToken || !decodedToken.userId) {
        console.error("User ID not found in token");
        return;
      }

      try {
        const response = await axios.get(
          `/followers/check?followerId=${decodedToken.userId}&followedId=${this.followedId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        // Update Vuex store instead of local state
        this.setFollowing({
          userName: this.userName,
          isFollowing: response.data.exists,
        });
      } catch (error) {
        console.error("Error fetching follow status:", error);
      }
    },

    async toggleFollow() {
      const token = sessionStorage.getItem("authToken");
      const decodedToken = decodeToken(token);

      if (!decodedToken || !decodedToken.userId) {
        console.error("User ID not found in token");
        return;
      }

      const followedId = this.followedId;

      try {
        if (this.isFollowingState) {
          // Unfollow
          await axios.delete(`/followers/${followedId}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          this.setFollowing({ userName: this.userName, isFollowing: false });
          this.updateFollowerCounts({
            userName: this.userName,
            type: "decrement",
          });
          this.announceChange(false);
        } else {
          // Follow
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
          this.updateFollowerCounts({
            userName: this.userName,
            type: "increment",
          });
          this.announceChange(true);
        }
      } catch (error) {
        console.error("Error toggling follow status:", error);
      }
    },

    announceChange(isFollowing) {
      this.$emit("followChanged", {
        id: this.followedId,
        userName: this.userName,
        profilePhoto: this.profilePhoto,
        isFollowing,
      });
    },

    navigateToProfile() {
      this.$router.push({
        name: "VisitProfile",
        params: { userName: this.userName },
      });
    },
  },
};
</script>

<template>
  <div
    class="nb-card mb-4 flex items-center justify-between gap-3 p-2 shadow-block-sm sm:p-3 shadow-blue-600 dark:shadow-blue-500"
  >
    <div
      class="flex min-w-0 cursor-pointer items-center gap-3 sm:gap-4"
      @click="navigateToProfile"
    >
      <img
        class="nb-outline h-11 w-11 shrink-0 object-cover sm:h-14 sm:w-14"
        :src="profilePhoto"
        alt="profile picture"
      />
      <p
        class="min-w-0 font-display text-base font-bold text-slate-900 [overflow-wrap:anywhere] dark:text-white sm:text-xl"
      >
        {{ userName }}
      </p>
    </div>
    <button
      @click="toggleFollow"
      type="button"
      class="nb-btn mr-1 shrink-0 px-2.5 py-2 text-sm hover:bg-gradient-to-bl sm:px-4 sm:text-base"
      :class="
        isFollowingState
          ? 'bg-blue-600'
          : 'bg-gradient-to-br from-red-400 to-blue-500'
      "
    >
      {{ isFollowingState ? "Following" : "Follow" }}
    </button>
  </div>
</template>
