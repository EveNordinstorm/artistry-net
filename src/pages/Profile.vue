<script>
import { mapGetters, mapMutations } from "vuex";
import ProfileBanner from "../components/ProfileBanner.vue";
import Product from "../components/Product.vue";
import Post from "../components/Post.vue";
import SharedPost from "../components/SharedPost.vue";
import axios from "../axios";
import { isHidden } from "../utilities/stock";

export default {
  name: "Profile",
  components: {
    ProfileBanner,
    Product,
    Post,
    SharedPost,
  },
  data() {
    return {
      currentUser: null,
      products: [],
      userPosts: [],
      isLoading: true,
      error: null,
    };
  },
  computed: {
    productGroups() {
      const listed = this.products.filter((product) => !isHidden(product));
      const hidden = this.products.filter((product) => isHidden(product));
      const groups = [];
      if (listed.length) groups.push({ key: "listed", items: listed });
      if (hidden.length) {
        groups.push({
          key: "hidden",
          heading: "Not listed",
          note: "Only you can see these. Re-list them, or delete them for good.",
          items: hidden,
        });
      }
      return groups;
    },
    ...mapGetters(["user"]),
    bio() {
      return this.user.bio;
    },
  },
  created() {
    this.initUserAndFetchPosts();
    this.fetchUserProducts();
  },
  methods: {
    ...mapMutations(["setUser"]),
    constructAbsoluteUrl(relativePath) {
      if (!relativePath.startsWith("http") && relativePath.startsWith("/")) {
        return `${import.meta.env.VITE_API_BASE_URL}${relativePath}`;
      }
      return relativePath;
    },
    async initUserAndFetchPosts() {
      let userData;
      try {
        userData = JSON.parse(sessionStorage.getItem("userData"));
      } catch (error) {
        this.error = "Error parsing user data from session storage.";
        this.isLoading = false;
        return;
      }

      if (userData && userData.userName) {
        this.setUser(userData);
        await this.$store.dispatch("fetchFollowerCounts", userData.userName);
      } else {
        this.error = "User data is not available or incomplete.";
        this.isLoading = false;
        return;
      }

      await this.fetchUserPosts();
    },
    async fetchUserPosts() {
      const token = sessionStorage.getItem("authToken");
      if (!token) {
        // If there's no auth token, just return early
        this.isLoading = false; // Stop loading
        return;
      }
      try {
        const [postsResponse, sharesResponse] = await Promise.all([
          axios.get("/posts/user", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get("/shares/user", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const posts = postsResponse.data.map((post) => ({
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

        const shares = sharesResponse.data
          .map((share) => {
            if (!share || !share.id) {
              console.warn("Share data is missing or invalid:", share);
              return null;
            }
            return {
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
                    share.originalPost?.description ||
                    "No description available",
                  postDateTime: share.originalPost?.postDateTime
                    ? new Date(share.originalPost?.postDateTime).toISOString()
                    : "",
                },
              },
              date: new Date(share.shareDateTime),
              shareDateTime: new Date(share.shareDateTime).toISOString(),
            };
          })
          .filter((share) => share !== null);

        this.userPosts = [...posts, ...shares].sort((a, b) => b.date - a.date);
        this.isLoading = false;
      } catch (error) {
        console.error("Error fetching user posts or shares:", error);
        this.error = "Error fetching posts or shares.";
        this.isLoading = false;
      }
    },
    async fetchUserProducts() {
      const token = sessionStorage.getItem("authToken");
      if (!token) {
        return;
      }
      try {
        const productsResponse = await axios.get("/products/user", {
          headers: { Authorization: `Bearer ${token}` },
        });

        this.products = productsResponse.data.map((product) => ({
          ...product,
          profilePhoto: this.constructAbsoluteUrl(product.profilePhoto),
          imageUrl: this.constructAbsoluteUrl(product.imageUrl),
        }));
        this.isLoading = false;
      } catch (error) {
        console.error("Error fetching user products:", error);
        this.error = "Error fetching products.";
        this.isLoading = false;
      }
    },
    handleProductUpdated(changes) {
      this.products = this.products.map((product) =>
        product.id === changes.id ? { ...product, ...changes } : product
      );
    },
    handleProductDeleted(productId) {
      this.products = this.products.filter((item) => item.id !== productId);
    },
    handlePostDeleted(postId) {
      this.userPosts = this.userPosts.filter((item) => {
        if (item.type === "share") {
          return item.data.postDetails.id !== postId;
        } else {
          return item.data.id !== postId;
        }
      });
    },
    handleShareRemoved(postId) {
      this.userPosts = this.userPosts.filter(
        (item) =>
          !(item.type === "share" && item.data.postDetails.id === postId)
      );
    },
  },
  mounted() {
    const authToken = sessionStorage.getItem("authToken");
    const userData = JSON.parse(sessionStorage.getItem("userData"));
    if (!authToken || !userData) {
      return;
    }
    if (userData?.userName) {
      this.currentUser = {
        token: authToken,
        userName: userData.userName,
      };
    }
  },
};
</script>

<template>
  <ProfileBanner />

  <div class="mb-6 border-b-2 border-slate-900 dark:border-slate-200">
    <ul
      class="flex flex-wrap gap-2"
      id="default-styled-tab"
      data-tabs-toggle="#default-styled-tab-content"
      data-tabs-active-classes="nb-tab-active"
      data-tabs-inactive-classes="nb-tab-idle"
      role="tablist"
    >
      <li role="presentation">
        <button
          class="nb-tab"
          id="profile-styled-tab"
          data-tabs-target="#styled-profile"
          type="button"
          role="tab"
          aria-controls="profile"
          aria-selected="false"
        >
          Profile
        </button>
      </li>
      <li role="presentation">
        <button
          class="nb-tab"
          id="products-styled-tab"
          data-tabs-target="#styled-products"
          type="button"
          role="tab"
          aria-controls="products"
          aria-selected="false"
        >
          Products
        </button>
      </li>
      <li role="presentation">
        <button
          class="nb-tab"
          id="posts-styled-tab"
          data-tabs-target="#styled-posts"
          type="button"
          role="tab"
          aria-controls="posts"
          aria-selected="false"
        >
          Posts
        </button>
      </li>
    </ul>
  </div>
  <div id="default-styled-tab-content">
    <div
      class="hidden"
      id="styled-profile"
      role="tabpanel"
      aria-labelledby="profile-tab"
    >
      <div class="nb-card p-5">
        <h3 class="nb-label text-blue-700 dark:text-blue-300">Bio</h3>
        <p class="pt-3 text-slate-900 dark:text-white">{{ bio }}</p>
      </div>
    </div>

    <div
      class="hidden"
      id="styled-products"
      role="tabpanel"
      aria-labelledby="products-tab"
    >
      <template v-for="group in productGroups" :key="group.key">
        <div v-if="group.heading" class="mb-4 mt-10">
          <h2
            class="font-display text-2xl font-bold text-slate-900 dark:text-white"
          >
            {{ group.heading }}
          </h2>
          <p class="mt-1 text-slate-600 dark:text-slate-400">
            {{ group.note }}
          </p>
        </div>
        <div class="grid gap-6 xl:grid-cols-2">
          <div v-for="product in group.items" :key="product.id">
            <Product
              :userId="product.userId"
              :userName="product.userName"
              :profilePhoto="product.profilePhoto"
              :title="product.title"
              :category="product.category"
              :imageUrl="product.imageUrl"
              :imageUrls="product.imageUrls"
              :price="product.price"
              :productId="product.id"
              :quantity="product.quantity"
              :whenSoldOut="product.whenSoldOut"
              :isListed="product.isListed"
              :canDelete="
                currentUser && product.userName === currentUser.userName
              "
              @productDeleted="handleProductDeleted"
              @productUpdated="handleProductUpdated"
            />
          </div>
        </div>
      </template>
      <p v-if="!products.length" class="text-black dark:text-white">
        No products available.
      </p>
    </div>

    <div
      class="hidden"
      id="styled-posts"
      role="tabpanel"
      aria-labelledby="posts-tab"
    >
      <div v-if="userPosts.length">
        <div v-for="item in userPosts" :key="item.data.id">
          <Post
            v-if="item.type === 'post'"
            :userName="item.data.userName"
            :profilePhoto="item.data.profilePhoto"
            :postDateTime="item.data.postDateTime"
            :description="item.data.description"
            :imageUrl="item.data.imageUrl"
            :imageUrls="item.data.imageUrls"
            :postId="item.data.id"
            :canDelete="
              currentUser && item.data.userName === currentUser.userName
            "
            @postDeleted="handlePostDeleted"
            @shareRemoved="handleShareRemoved"
          />

          <SharedPost
            v-else-if="item.type === 'share'"
            :shareId="item.data.id"
            :shareUserName="item.data.sharer.userName"
            :shareUserPhoto="item.data.sharer.profilePhoto"
            :shareDateTime="item.data.shareDateTime"
            :originalPostUserName="item.data.postDetails.userName"
            :originalPostProfilePhoto="item.data.postDetails.profilePhoto"
            :originalPostDateTime="item.data.postDetails.postDateTime"
            :originalPostDescription="item.data.postDetails.description"
            :originalPostImageUrl="item.data.postDetails.imageUrl"
            :originalPostImageUrls="item.data.postDetails.imageUrls"
            :originalPostId="item.data.postDetails.id"
            @postDeleted="removePost(item.data.postDetails.id)"
            @shareRemoved="removeShare(item.data.id)"
          />
        </div>
      </div>
      <div v-else>
        <p class="text-black dark:text-white">No posts or shares yet.</p>
      </div>
    </div>
  </div>
</template>
