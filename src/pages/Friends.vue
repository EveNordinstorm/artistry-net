<script>
import PageHeader from "../components/PageHeader.vue";
import ScrollTopButton from "../components/ScrollTopButton.vue";
import Friend from "../components/Friend.vue";
import UserSearch from "../components/UserSearch.vue";
import axios from "../axios";
import { decodeToken } from "../utilities/JwtHelper";

export default {
  components: {
    ScrollTopButton,
    PageHeader,
    Friend,
    UserSearch,
  },
  data() {
    return {
      activeTab: "following",
      followingList: [],
      followersList: [],
      error: null,
      isLoading: true,
    };
  },
  async mounted() {
    const token = sessionStorage.getItem("authToken");
    if (token) {
      const decodedToken = decodeToken(token);
      if (decodedToken && decodedToken.userId) {
        await this.fetchFollowersAndFollowing(decodedToken.userId);
      } else {
        this.error = "User ID not found in token.";
        this.isLoading = false;
      }
    } else {
      this.error = "User is not authenticated.";
      this.isLoading = false;
    }
  },
  methods: {
    isFollowing(userName) {
      const followingUser = this.followingList.find(
        (friend) => friend.userName === userName,
      );
      return !!followingUser;
    },
    async fetchFollowersAndFollowing(userId) {
      try {
        const followersResponse = await axios.get(
          `/followers/${userId}/followersData`,
          {
            headers: {
              Authorization: `Bearer ${sessionStorage.getItem("authToken")}`,
            },
          },
        );
        this.followersList = followersResponse.data;

        const followingResponse = await axios.get(
          `/followers/${userId}/followingData`,
          {
            headers: {
              Authorization: `Bearer ${sessionStorage.getItem("authToken")}`,
            },
          },
        );
        this.followingList = followingResponse.data;
      } catch (error) {
        if (error.response && error.response.status === 404) {
          if (error.response.data.message.includes("No followers found")) {
            this.followersList = [];
          }
          if (error.response.data.message.includes("No following found")) {
            this.followingList = [];
          }
        } else {
          console.error("Error fetching followers and following data", error);
          this.error = "Error fetching followers and following data.";
        }
      } finally {
        this.isLoading = false;
      }
    },

    handleFollowChanged({ id, userName, profilePhoto, isFollowing }) {
      const listed = this.followingList.some((friend) => friend.id === id);
      if (isFollowing && !listed) {
        this.followingList = [
          ...this.followingList,
          { id, userName, profilePhoto },
        ];
      }
    },
    updateFollowList(followedId, isFollowing) {
      if (this.activeTab === "following" && !isFollowing) {
        this.followingList = this.followingList.filter(
          (friend) => friend.id !== followedId,
        );
      }
    },
    constructAbsoluteUrl(url) {
      if (!url) {
        return "";
      }
      const baseUrl = process.env.VUE_APP_API_URL || "https://localhost:5000";
      return url.startsWith("http") ? url : `${baseUrl}${url}`;
    },
    getTabClass(isActive) {
      return ["nb-tab", isActive ? "nb-tab-active" : "nb-tab-idle"];
    },
  },
};
</script>

<template>
  <PageHeader
    title="Friends"
    subtitle="The people you follow and the people who follow you."
    icon="user-group"
  />

  <UserSearch @followChanged="handleFollowChanged" />

  <div class="mb-6 border-b-2 border-slate-900 dark:border-slate-200">
    <ul class="flex flex-wrap gap-2" id="default-styled-tab" role="tablist">
      <li role="presentation">
        <button
          @click="activeTab = 'following'"
          :class="[getTabClass(activeTab === 'following')]"
          type="button"
          role="tab"
          aria-controls="styled-following"
          :aria-selected="activeTab === 'following'"
        >
          Following
        </button>
      </li>

      <li role="presentation">
        <button
          @click="activeTab = 'followers'"
          :class="[getTabClass(activeTab === 'followers')]"
          type="button"
          role="tab"
          aria-controls="styled-followers"
          :aria-selected="activeTab === 'followers'"
        >
          Followers
        </button>
      </li>
    </ul>
  </div>

  <!-- Following Tab -->
  <div
    v-if="activeTab === 'following'"
    role="tabpanel"
    aria-labelledby="following-tab"
  >
    <div v-if="followingList.length === 0">
      <p class="text-black dark:text-white">
        No users found that you're following.
      </p>
    </div>
    <div v-else>
      <Friend
        v-for="friend in followingList"
        :key="friend.id"
        :followedId="friend.id"
        :userName="friend.userName"
        :profilePhoto="constructAbsoluteUrl(friend.profilePhoto)"
        :isFollowing="isFollowing(friend.userName)"
      />
    </div>
  </div>

  <!-- Followers Tab -->
  <div
    v-if="activeTab === 'followers'"
    role="tabpanel"
    aria-labelledby="followers-tab"
  >
    <div v-if="followersList.length === 0">
      <p class="text-black dark:text-white">No followers found.</p>
    </div>
    <div v-else>
      <Friend
        v-for="friend in followersList"
        :key="friend.id"
        :followedId="friend.id"
        :userName="friend.userName"
        :profilePhoto="constructAbsoluteUrl(friend.profilePhoto)"
        :isFollowing="isFollowing(friend.userName)"
      />
    </div>
  </div>
  <ScrollTopButton />
</template>
