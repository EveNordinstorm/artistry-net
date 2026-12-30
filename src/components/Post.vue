<script>
import axios from "../axios";
import ImageCarousel from "./ImageCarousel.vue";
import { resolveImages } from "../utilities/images";

const PREVIEW_COMMENTS = 2;

export default {
  name: "Post",
  components: { ImageCarousel },
  props: {
    userName: {
      type: String,
      required: true,
    },
    profilePhoto: {
      type: String,
      required: true,
    },
    postDateTime: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    imageUrl: {
      type: String,
      default: null,
    },
    imageUrls: {
      type: Array,
      default: null,
    },
    postId: {
      type: Number,
      required: true,
    },
    canDelete: {
      type: Boolean,
      default: false,
    },
  },

  data() {
    return {
      liked: false,
      shared: false,
      saved: false,
      counts: {},
      busy: false,
      showCommentsSection: false,
      comments: [],
      newComment: "",
      user: null,
      error: null,
      showConfirm: false,
    };
  },

  computed: {
    images() {
      return resolveImages({
        imageUrls: this.imageUrls,
        imageUrl: this.imageUrl,
      });
    },
    formattedDateTime() {
      if (!this.postDateTime) return "Invalid Date";
      const date = new Date(this.postDateTime);
      if (isNaN(date.getTime())) return "Invalid Date";
      return new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
    },
    newestComments() {
      return [...this.comments].sort((a, b) => b.id - a.id);
    },
    visibleComments() {
      return this.showCommentsSection
        ? this.newestComments
        : this.newestComments.slice(0, PREVIEW_COMMENTS);
    },
    hasHiddenComments() {
      return this.comments.length > this.visibleComments.length;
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

    getAuthToken(action) {
      const token = sessionStorage.getItem("authToken");
      if (!token && action) {
        this.$store.commit("showAccountToast", action);
        return null;
      }
      return token;
    },

    formatCount(count) {
      return new Intl.NumberFormat("en-GB", { notation: "compact" }).format(
        count,
      );
    },

    actionLabel(action, count) {
      return count === undefined ? action : `${action} (${count})`;
    },

    // Ignore repeat clicks while a request is running, so nothing counts twice
    async runOnce(action) {
      if (this.busy) return;
      this.busy = true;
      try {
        await action();
      } finally {
        this.busy = false;
      }
    },

    async fetchCounts() {
      try {
        const { data } = await axios.get(`/posts/${this.postId}/counts`);
        this.counts = data;
      } catch (error) {
        console.error("Error fetching post counts:", error);
      }
    },

    adjustCount(name, change) {
      if (this.counts[name] === undefined) return;
      this.counts[name] = Math.max(0, this.counts[name] + change);
    },

    // Toggle like
    async toggleLike() {
      const token = this.getAuthToken("like posts");
      if (!token) return;

      try {
        if (this.liked) {
          const response = await axios.delete(`/likes/${this.postId}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (response.status === 200) {
            this.liked = false;
            this.adjustCount("likes", -1);
          }
        } else {
          const response = await axios.post(
            `/likes`,
            { postId: this.postId },
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          if (response.status === 200) {
            this.liked = true;
            this.adjustCount("likes", 1);
          }
        }
      } catch (error) {
        console.error("Error toggling like:", error);
      }
    },

    async fetchLikeStatus() {
      const token = this.getAuthToken();
      if (!token || !this.postId) {
        this.liked = false;
        console.log("Login or Sign Up to view your likes");
        return;
      }

      try {
        const response = await axios.get(`/likes/${this.postId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        this.liked = response.data.isLikedByUser;
      } catch (error) {
        console.error("Error fetching like status:", error);
      }
    },

    // Toggle share
    async toggleShare() {
      if (!this.postId) {
        console.error("Post ID is undefined");
        return;
      }

      const token = this.getAuthToken("share posts");
      if (!token) {
        return; // Exit if no token available
      }

      try {
        if (this.shared) {
          // If the post is already shared, unshare it
          const response = await axios.delete(`/shares/${this.postId}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (response.status === 200 || response.status === 204) {
            this.shared = false;
            this.adjustCount("shares", -1);
            this.$store.commit("showToast", "Post unshared");
            this.$emit("shareRemoved", this.postId);
          } else {
            console.error("Failed to unshare the post");
          }
        } else {
          const response = await axios.post(
            `/shares`,
            { postId: this.postId },
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );

          if (response.status === 200) {
            this.shared = true;
            this.adjustCount("shares", 1);
            this.$store.commit("showToast", "Post shared");

            const shareId = response.data.id;
            if (!shareId) {
              console.error("Share ID is missing from the response");
              return;
            }

            try {
              const shareResponse = await axios.get(`/shares/${shareId}`);
              const shareData = shareResponse.data;

              if (shareData) {
                const newShare = {
                  id: shareData.id,
                  sharer: {
                    userName: shareData.sharer.userName,
                    profilePhoto: `${import.meta.env.VITE_API_BASE_URL}${
                      shareData.sharer.profilePhoto
                    }`,
                  },
                  postDetails: {
                    id: shareData.originalPost.id,
                    userName: shareData.originalPost.userName,
                    description: shareData.originalPost.description,
                    profilePhoto: `${import.meta.env.VITE_API_BASE_URL}${
                      shareData.originalPost.profilePhoto
                    }`,
                    imageUrl: shareData.originalPost.imageUrl
                      ? `${import.meta.env.VITE_API_BASE_URL}${
                          shareData.originalPost.imageUrl
                        }`
                      : null,
                    imageUrls: shareData.originalPost.imageUrls,
                    postDateTime: shareData.originalPost.postDateTime,
                  },
                  shareDateTime: shareData.shareDateTime,
                };

                this.$emit("shareCreated", {
                  ...newShare,
                  shareDateTime: new Date(newShare.shareDateTime).toISOString(),
                });
              } else {
                console.error("No share data received from the server");
              }
            } catch (fetchError) {
              console.error("Error fetching share details:", fetchError);
            }
          } else {
            console.error("Failed to share the post");
          }
        }
      } catch (error) {
        console.error("Error toggling share:", error);
      }
    },

    async fetchShareStatus() {
      const token = this.getAuthToken();
      if (!token || !this.postId) {
        this.shared = false;
        console.log("Login or Sign Up to view your shares");
        return;
      }
      try {
        const response = await axios.get(
          `/shares/share-status/${this.postId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        this.shared = response.data.isSharedByUser;
      } catch (error) {
        console.error("Error fetching share status:", error);
      }
    },

    // Toggle save
    async toggleSave() {
      const token = this.getAuthToken("save posts");
      if (!token) return;

      try {
        if (this.saved) {
          const response = await axios.delete(`/saves/${this.postId}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (response.status === 200) {
            this.saved = false;
            this.adjustCount("saves", -1);
          }
        } else {
          const response = await axios.post(
            `/saves`,
            { postId: this.postId },
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          if (response.status === 200) {
            this.saved = true;
            this.adjustCount("saves", 1);
          }
        }
      } catch (error) {
        console.error("Error toggling save:", error);
      }
    },

    async fetchSaveStatus() {
      const token = this.getAuthToken();
      if (!token || !this.postId) {
        this.saved = false;
        console.log("Login or Sign Up to view your saves");
        return;
      }
      try {
        const response = await axios.get(`/saves/${this.postId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        this.saved = response.data.isSavedByUser;
      } catch (error) {
        console.error("Error fetching save status:", error);
      }
    },

    // Toggle comments section
    toggleCommentsSection() {
      this.showCommentsSection = !this.showCommentsSection;
    },

    // Fetch comments
    async fetchComments() {
      if (!this.postId) {
        console.error("Post ID is undefined");
        return;
      }
      try {
        const response = await axios.get(`/posts/${this.postId}/comments`);
        this.comments = response.data;
      } catch (error) {
        console.error("Error fetching comments:", error);
      }
    },

    // Add comment
    async addComment() {
      const token = this.getAuthToken("comment on posts");
      if (!token) return;

      try {
        const response = await axios.post(
          `/posts/${this.postId}/comments`,
          {
            commentText: this.newComment,
          },
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        if (response.status === 200) {
          const commentsResponse = await axios.get(
            `/posts/${this.postId}/comments`,
          );
          this.comments = commentsResponse.data;
          this.newComment = "";
        }
      } catch (error) {
        console.error("Error adding comment:", error);
      }
    },

    // Confirm delete
    confirmDelete() {
      this.showConfirm = true;
    },

    // Delete post
    async deletePost() {
      const token = sessionStorage.getItem("authToken");
      if (!token) {
        console.error("Auth token is missing.");
        return;
      }
      try {
        const response = await axios.delete(`/posts/${this.postId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.status === 200) {
          this.$emit("postDeleted", this.postId);
          this.showConfirm = false;
        } else {
          console.error("Failed to delete the post");
        }
      } catch (error) {
        console.error("Error deleting post:", error);
      }
    },
  },

  // Check postId and fetch initial data
  mounted() {
    if (this.postId) {
      this.fetchComments();
      this.fetchCounts();
      const token = this.getAuthToken();
      if (token) {
        this.fetchLikeStatus();
        this.fetchShareStatus();
        this.fetchSaveStatus();
      }
    } else {
      console.error("Post ID is undefined during mounted");
    }
  },
};
</script>

<template>
  <div class="bg-blue-600 rounded-xl my-5 p-2">
    <div class="bg-white dark:bg-gray-800 border-gray-200 rounded-lg p-5">
      <div class="flex" @click="navigateToProfile(userName)">
        <img
          class="w-14 h-14 object-cover rounded-full"
          :src="profilePhoto"
          alt="profile picture"
        />
        <span
          class="text-black dark:text-white pl-5 pt-2 text-3xl font-bold break-all"
          >{{ userName }}</span
        >
      </div>
      <p class="text-black dark:text-white text-right font-bold">
        {{ formattedDateTime }}
      </p>
      <p class="text-black dark:text-white pt-3">{{ description }}</p>
      <ImageCarousel v-if="images.length" :images="images" alt="post photo" />

      <div class="flex flex-wrap items-center gap-x-2">
        <button
          type="button"
          @click="runOnce(toggleLike)"
          :aria-label="actionLabel('Like', counts.likes)"
          :aria-pressed="liked"
          :class="
            liked ? 'bg-red-600' : 'bg-gradient-to-br from-red-400 to-blue-500'
          "
          class="mt-3 text-white hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 inline-flex items-center gap-1.5 font-medium rounded-lg text-sm px-2.5 sm:px-4 py-2.5"
        >
          <font-awesome-icon
            icon="heart"
            class="flex-shrink-0 w-5 h-5 text-white"
          />
          <span v-if="counts.likes !== undefined">{{
            formatCount(counts.likes)
          }}</span>
        </button>

        <button
          type="button"
          @click="toggleCommentsSection"
          :aria-label="actionLabel('Comments', comments.length)"
          :aria-expanded="showCommentsSection"
          :class="
            showCommentsSection
              ? 'bg-blue-600'
              : 'bg-gradient-to-br from-red-400 to-blue-500'
          "
          class="mt-3 text-white hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 inline-flex items-center gap-1.5 font-medium rounded-lg text-sm px-2.5 sm:px-4 py-2.5"
        >
          <font-awesome-icon
            icon="comment"
            class="flex-shrink-0 w-5 h-5 text-white"
          />
          <span>{{ formatCount(comments.length) }}</span>
        </button>

        <button
          type="button"
          @click="runOnce(toggleShare)"
          :aria-label="actionLabel('Share', counts.shares)"
          :aria-pressed="shared"
          :class="
            shared
              ? 'bg-blue-600'
              : 'bg-gradient-to-br from-red-400 to-blue-500'
          "
          class="mt-3 text-white hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 inline-flex items-center gap-1.5 font-medium rounded-lg text-sm px-2.5 sm:px-4 py-2.5"
        >
          <font-awesome-icon
            icon="share"
            class="flex-shrink-0 w-5 h-5 text-white"
          />
          <span v-if="counts.shares !== undefined">{{
            formatCount(counts.shares)
          }}</span>
        </button>

        <button
          type="button"
          @click="runOnce(toggleSave)"
          :aria-label="actionLabel('Save', counts.saves)"
          :aria-pressed="saved"
          :class="
            saved ? 'bg-blue-600' : 'bg-gradient-to-br from-red-400 to-blue-500'
          "
          class="mt-3 text-white hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 inline-flex items-center gap-1.5 font-medium rounded-lg text-sm px-2.5 sm:px-4 py-2.5"
        >
          <font-awesome-icon
            icon="bookmark"
            class="flex-shrink-0 w-5 h-5 text-white"
          />
          <span v-if="counts.saves !== undefined">{{
            formatCount(counts.saves)
          }}</span>
        </button>

        <!-- Delete Button -->
        <button
          v-if="canDelete"
          @click="confirmDelete"
          class="mt-3 text-white bg-red-600 hover:bg-red-700 focus:ring-4 focus:outline-none focus:ring-red-300 dark:focus:ring-red-800 font-medium rounded-lg text-sm text-center px-4 py-2.5"
        >
          Delete
        </button>

        <!-- Confirmation Popup -->
        <div
          v-if="showConfirm"
          class="fixed inset-0 flex items-center justify-center z-50"
        >
          <div
            class="bg-white p-3 border rounded-lg shadow-lg dark:bg-gray-800 dark:border-gray-700"
          >
            <p class="text-gray-700 dark:text-gray-300">
              Are you sure you want to delete this post?
            </p>
            <div class="mt-4 flex justify-end">
              <button
                @click="deletePost"
                class="text-white bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg"
              >
                Delete
              </button>
              <button
                @click="showConfirm = false"
                class="text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg ml-2"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>

      <section
        v-if="showCommentsSection || comments.length"
        aria-label="Comments"
        class="mt-4 rounded-lg bg-gray-100 p-4 dark:bg-gray-700"
      >
        <h3 class="font-bold text-blue-700 dark:text-blue-300">Comments</h3>

        <p
          v-if="comments.length === 0"
          class="my-3 text-gray-600 dark:text-gray-300"
        >
          No comments yet
        </p>

        <ul
          v-else
          class="mt-3 space-y-2"
          :class="{ 'max-h-64 overflow-y-auto': showCommentsSection }"
        >
          <li
            v-for="comment in visibleComments"
            :key="comment.id"
            class="break-words rounded-lg bg-white px-3 py-2 text-black dark:bg-gray-800 dark:text-white"
          >
            <span class="font-semibold">{{ comment.userName }}:</span>
            {{ comment.commentText }}
          </li>
        </ul>

        <form
          v-if="showCommentsSection"
          @submit.prevent="runOnce(addComment)"
          class="mt-3 flex items-center"
        >
          <input
            v-model="newComment"
            type="text"
            placeholder="Add a comment..."
            aria-label="Add a comment"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:outline-none focus:ring focus:border-blue-300"
          />
          <button
            type="submit"
            class="ml-2 text-white bg-blue-600 hover:bg-blue-700 font-medium rounded-lg text-sm px-4 py-2 focus:outline-none focus:ring focus:ring-blue-300"
          >
            Add
          </button>
        </form>

        <button
          type="button"
          class="group mt-3 flex items-center gap-2 rounded font-medium text-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 dark:text-blue-300"
          :aria-expanded="showCommentsSection"
          @click="toggleCommentsSection"
        >
          <span
            v-if="!showCommentsSection && hasHiddenComments"
            aria-hidden="true"
            class="text-xl font-bold leading-none"
            >•••</span
          >
          <span class="group-hover:underline">
            <template v-if="showCommentsSection">Show less</template>
            <template v-else-if="hasHiddenComments"
              >View all {{ comments.length }} comments</template
            >
            <template v-else>Add a comment</template>
          </span>
        </button>
      </section>
    </div>
  </div>
</template>
