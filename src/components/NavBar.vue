<script>
import { mapGetters, mapActions } from "vuex";

export default {
  data() {
    return {
      dropdownOpen: false,
      isLoading: true,
      isDarkMode: false,
    };
  },
  computed: {
    ...mapGetters(["isLoggedIn", "user", "cartCount"]),
    userName() {
      return this.user.userName || "Unknown User";
    },
    email() {
      return this.user.email || "unknown@example.com";
    },
    profilePhoto() {
      const profilePhotoPath =
        this.user.profilePhoto || "images/profiles/artistry-net-logo-11.jpg";
      return `${import.meta.env.VITE_API_BASE_URL}${profilePhotoPath}`;
    },
  },
  watch: {
    isLoggedIn: {
      immediate: true,
      handler(loggedIn) {
        if (!loggedIn) return;
        this.$store
          .dispatch("fetchCart")
          .catch((error) => console.error("Error fetching cart:", error));
      },
    },
  },
  mounted() {
    this.fetchUserData().then(() => {
      this.isLoading = false;
    });
    this.isDarkMode = localStorage.getItem("theme") === "dark";
    if (this.isDarkMode) {
      document.documentElement.classList.add("dark");
    }
  },
  methods: {
    ...mapActions(["logout"]),
    async fetchUserData() {
      try {
        const token = sessionStorage.getItem("authToken");
        if (!token) {
          this.$store.commit("setLoginState", false);
          return;
        }

        const userData = JSON.parse(sessionStorage.getItem("userData"));

        if (userData) {
          this.$store.dispatch("login", {
            token,
            userName: userData.userName,
            email: userData.email,
            profilePhoto: userData.profilePhoto,
          });
        } else {
          this.$store.commit("setLoginState", false);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
        this.$store.commit("setLoginState", false);
      }
    },
    toggleDropdown() {
      this.dropdownOpen = !this.dropdownOpen;
    },
    goToLogin() {
      this.$router.push("/login");
    },
    async logout() {
      this.dropdownOpen = false;
      try {
        await this.$store.dispatch("logout");
        sessionStorage.removeItem("authToken");
        sessionStorage.removeItem("userData");
        this.$router.push("/explore");
      } catch (error) {
        console.error("Logout failed:", error);
      }
    },

    toggleDarkMode() {
      this.isDarkMode = !this.isDarkMode;
      if (this.isDarkMode) {
        document.documentElement.classList.add("dark");
        localStorage.setItem("theme", "dark");
      } else {
        document.documentElement.classList.remove("dark");
        localStorage.setItem("theme", "light");
      }
    },
  },
};
</script>

<template>
  <header class="antialiased">
    <nav
      class="fixed z-50 h-16 w-full border-b-2 border-slate-900 bg-slate-100 px-4 py-2 dark:border-slate-200 dark:bg-slate-950 sm:pointer-events-none sm:h-auto sm:border-b-0 sm:bg-transparent sm:py-2.5 dark:sm:bg-transparent lg:px-6"
    >
      <div class="flex justify-between sm:flex-wrap">
        <div class="pointer-events-auto flex justify-start items-center">
          <button
            @click="$emit('toggle-leftbar')"
            id="toggleLeftbar"
            class="nb-outline mr-3 cursor-pointer p-2 text-slate-900 hover:bg-slate-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-300 dark:text-white dark:hover:bg-slate-800 lg:hidden"
          >
            <font-awesome-icon
              icon="bars"
              class="block w-[18px] h-[18px] dark:text-white"
            />
            <span class="sr-only">Toggle sidebar</span>
          </button>
          <a href="/" class="flex mr-4">
            <img
              src="../assets/Artistry-net_logo-red.png"
              class="mr-3 h-12 dark:hidden sm:h-28"
              alt="Artistry Net Logo Light"
            />
            <img
              src="../assets/Artistry-net_logo-blue.png"
              class="mr-3 h-12 hidden dark:block sm:h-28"
              alt="Artistry Net Logo Dark"
            />
          </a>
        </div>

        <div
          class="pointer-events-auto flex items-start self-start ml-auto sm:mt-3 space-x-2"
        >
          <!-- Dark Mode Button -->
          <button
            @click="toggleDarkMode"
            type="button"
            class="nb-btn bg-blue-600 p-2 hover:bg-blue-700"
          >
            <font-awesome-icon
              icon="moon"
              class="block w-6 h-6 text-white"
            />
          </button>

          <router-link
            v-if="isLoggedIn"
            to="/cart"
            class="nb-btn relative bg-blue-600 p-2 hover:bg-blue-700"
            :aria-label="`Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`"
          >
            <font-awesome-icon
              icon="cart-shopping"
              class="block h-6 w-6 text-white"
            />
            <span
              v-if="cartCount"
              class="absolute -right-2 -top-2 min-w-[1.5rem] border-2 border-slate-900 bg-red-600 px-1 text-center text-xs font-bold leading-5 text-white dark:border-slate-200"
              >{{ cartCount > 99 ? "99+" : cartCount }}</span
            >
          </router-link>

          <!-- Login Button -->
          <button
            v-if="!isLoggedIn"
            type="button"
            class="nb-btn bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 px-5 py-2 hover:bg-gradient-to-br"
            @click="goToLogin"
          >
            <span class="sr-only">Login</span>
            Login
          </button>

          <!-- User Profile Button -->
          <button
            v-else
            type="button"
            class="nb-outline bg-slate-900 shadow-block-sm shadow-slate-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-300 dark:shadow-slate-200"
            id="user-menu-button"
            @click="toggleDropdown"
            aria-expanded="dropdownOpen"
            aria-controls="dropdown"
          >
            <span class="sr-only">Open user menu</span>
            <img
              class="block h-10 w-10 object-cover"
              :src="profilePhoto"
              alt="profile photo"
            />
          </button>

          <!-- Dropdown Menu -->
          <div
            v-if="dropdownOpen"
            class="dropdown-menu nb-card absolute right-0 w-56 list-none divide-y-2 divide-slate-900 text-base shadow-block shadow-blue-600 dark:divide-slate-200 dark:shadow-blue-500"
            id="dropdown"
          >
            <div class="py-3 px-4">
              <span
                class="block font-display text-base font-bold text-slate-900 dark:text-white"
                >{{ userName }}</span
              >
              <span
                class="block truncate text-sm text-slate-500 dark:text-slate-400"
                >{{ email }}</span
              >
            </div>
            <ul class="py-1 font-medium text-slate-700 dark:text-slate-300">
              <li>
                <a
                  href="/profile"
                  class="block py-2 px-4 text-sm hover:bg-slate-200 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  My profile
                </a>
              </li>
              <li>
                <a
                  href="/likes"
                  class="flex items-center py-2 px-4 text-sm hover:bg-slate-200 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <font-awesome-icon
                    icon="heart"
                    class="mr-2 h-4 w-4 text-red-600 dark:text-blue-400"
                  />
                  My likes
                </a>
              </li>
              <li>
                <a
                  href="/saved"
                  class="flex items-center py-2 px-4 text-sm hover:bg-slate-200 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <font-awesome-icon
                    icon="bookmark"
                    class="mr-2 h-4 w-4 text-red-600 dark:text-blue-400"
                  />
                  My saved
                </a>
              </li>
              <li>
                <a
                  href="/orders"
                  class="flex items-center py-2 px-4 text-sm hover:bg-slate-200 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <font-awesome-icon
                    icon="receipt"
                    class="mr-2 h-4 w-4 text-red-600 dark:text-blue-400"
                  />
                  My orders
                </a>
              </li>
              <li>
                <a
                  @click="logout"
                  class="block cursor-pointer py-2 px-4 text-sm hover:bg-slate-200 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  Sign out
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </nav>
  </header>
</template>

<style scoped>
.dropdown-menu {
  margin-top: 50px;
}
</style>
