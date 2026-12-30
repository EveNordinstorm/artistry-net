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
    ...mapGetters(["isLoggedIn", "user"]),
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
      try {
        await this.$store.dispatch("logout");
        sessionStorage.removeItem("authToken");
        sessionStorage.removeItem("userData");
        this.$router.push("/");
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
      class="fixed z-50 h-16 w-full border-b border-gray-200 bg-white px-4 py-2 dark:border-gray-700 dark:bg-gray-900 sm:pointer-events-none sm:h-auto sm:border-b-0 sm:bg-transparent sm:py-2.5 dark:sm:bg-transparent lg:px-6"
    >
      <div class="flex justify-between sm:flex-wrap">
        <div class="pointer-events-auto flex justify-start items-center">
          <button
            @click="$emit('toggle-leftbar')"
            id="toggleLeftbar"
            class="p-2 mr-2 text-red rounded-lg cursor-pointer lg:hidden hover:text-white hover:bg-red-800 dark:hover:bg-blue-800 focus:bg-gray-300 dark:focus:bg-gray-700 focus:ring-4 focus:ring-gray-300 dark:focus:ring-gray-600"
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
            class="p-2.5 bg-blue-600 rounded-lg hover:bg-blue-900 focus:ring-2 focus:ring-blue-800"
          >
            <font-awesome-icon
              icon="moon"
              class="block w-6 h-6 text-white"
            />
          </button>

          <!-- Login Button -->
          <button
            v-if="!isLoggedIn"
            type="button"
            class="text-white bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 hover:bg-gradient-to-br focus:ring-2 focus:outline-none focus:ring-blue-800 font-medium rounded-lg text-md px-5 py-2.5"
            @click="goToLogin"
          >
            <span class="sr-only">Login</span>
            Login
          </button>

          <!-- User Profile Button -->
          <button
            v-else
            type="button"
            class="text-sm bg-gray-800 rounded-full focus:ring-4 focus:ring-gray-300 dark:focus:ring-gray-600"
            id="user-menu-button"
            @click="toggleDropdown"
            aria-expanded="dropdownOpen"
            aria-controls="dropdown"
          >
            <span class="sr-only">Open user menu</span>
            <img
              class="w-10 h-10 object-cover rounded-full"
              :src="profilePhoto"
              alt="profile photo"
            />
          </button>

          <!-- Dropdown Menu -->
          <div
            v-if="dropdownOpen"
            class="dropdown-menu absolute right-0 w-56 text-base list-none bg-white rounded divide-y divide-gray-100 shadow dark:bg-gray-700 dark:divide-gray-600"
            id="dropdown"
          >
            <div class="py-3 px-4">
              <span
                class="block text-sm font-semibold text-gray-900 dark:text-white"
                >{{ userName }}</span
              >
              <span
                class="block text-sm text-gray-500 truncate dark:text-gray-400"
                >{{ email }}</span
              >
            </div>
            <ul class="py-1 text-gray-500 dark:text-gray-400">
              <li>
                <a
                  href="/profile"
                  class="block py-2 px-4 text-sm hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white"
                >
                  My profile
                </a>
              </li>
              <li>
                <a
                  href="/likes"
                  class="flex items-center py-2 px-4 text-sm hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white"
                >
                  <font-awesome-icon
                    icon="heart"
                    class="mr-2 w-4 h-4 text-gray-400"
                  />
                  My likes
                </a>
              </li>
              <li>
                <a
                  href="/saved"
                  class="flex items-center py-2 px-4 text-sm hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white"
                >
                  <font-awesome-icon
                    icon="bookmark"
                    class="mr-2 w-4 h-4 text-gray-400"
                  />
                  My saved
                </a>
              </li>
              <li>
                <a
                  @click="logout"
                  class="block py-2 px-4 text-sm hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white"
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
