<script>
import axios from "../axios";
import { decodeToken } from "../utilities/JwtHelper";
import { mapMutations } from "vuex";
import FormMessage from "./FormMessage.vue";
import { getErrorMessage } from "../utilities/errors";

export default {
  name: "EditProfileModal",
  components: { FormMessage },
  props: {
    isOpen: {
      type: Boolean,
      required: true,
    },
  },
  data() {
    return {
      imageUrlFile: null,
      profilePhoto: null,
      bannerPhoto: null,
      bio: "",
      userId: "",
      message: "",
    };
  },
  async mounted() {
    await this.fetchUserDetailsForEdit();
  },
  methods: {
    ...mapMutations(["setUser"]),
    closeModal() {
      this.message = "";
      this.$emit("close");
    },
    async fetchUserDetailsForEdit() {
      try {
        const token = sessionStorage.getItem("authToken");
        const decodedToken = decodeToken(token);
        const userId =
          decodedToken[
            "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"
          ];

        const response = await axios.get(`/account/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const { profilePhoto, bannerPhoto, bio } = response.data;
        this.profilePhoto = profilePhoto || null;
        this.bannerPhoto = bannerPhoto || null;
        this.bio = bio || "";
        this.userId = userId;
      } catch (error) {
        console.error("Error fetching user details for edit:", error);
      }
    },
    handleFileUpload(event, type) {
      const file = event.target.files[0];
      if (type === "profile") {
        this.imageUrlFile = file;
      } else if (type === "banner") {
        this.bannerPhoto = file;
      }
    },
    async submitForm() {
      this.message = "";
      let saved = false;

      try {
        const token = sessionStorage.getItem("authToken");
        const formData = new FormData();

        if (this.imageUrlFile) {
          formData.append("profilePhoto", this.imageUrlFile);
        }
        if (this.bannerPhoto) {
          formData.append("bannerPhoto", this.bannerPhoto);
        }
        formData.append("bio", this.bio);

        const response = await axios.post(
          `/account/updateProfile?userId=${this.userId}`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        console.log(response.data);
        saved = true;

        // Fetch updated user details
        const updatedUserResponse = await axios.get(`/account/${this.userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const updatedUser = updatedUserResponse.data;

        sessionStorage.setItem("userData", JSON.stringify(updatedUser));

        // Update Vuex state
        this.setUser(updatedUser);

        this.closeModal();
      } catch (error) {
        console.error("Error updating profile:", error.response?.data || error);
        this.message = saved
          ? "Your changes were saved but couldn't be loaded. Please refresh the page."
          : getErrorMessage(
              error,
              "Your profile couldn't be updated. Please try again."
            );
      }
    },
  },
};
</script>

<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
  >
    <div class="nb-card w-96 max-w-full p-6 shadow-block shadow-blue-600 dark:shadow-blue-500">
      <h2 class="mb-4 font-display text-2xl font-bold text-slate-900 dark:text-white">
        Edit Profile
      </h2>
      <form @submit.prevent="submitForm">
        <div class="my-3">
          <label
            for="profilePhoto"
            class="nb-label mb-1.5 block text-slate-700 dark:text-slate-300"
            >Update your profile photo:</label
          >
          <div
            class="nb-field flex py-1 ps-3"
          >
            <input
              id="profilePhoto"
              class="text-black dark:text-white block flex-1 border-0 bg-transparent py-1.5 pl-1 text-gray-900 focus:ring-0 sm:text-sm sm:leading-6 overflow-hidden whitespace-nowrap text-ellipsis"
              type="file"
              @change="(event) => handleFileUpload(event, 'profile')"
            />
          </div>
        </div>

        <div class="my-3">
          <label
            for="bannerPhoto"
            class="nb-label mb-1.5 block text-slate-700 dark:text-slate-300"
            >Add a new banner image:</label
          >
          <div
            class="nb-field flex py-1 ps-3"
          >
            <input
              id="bannerPhoto"
              class="text-black dark:text-white block flex-1 border-0 bg-transparent py-1.5 pl-1 text-gray-900 focus:ring-0 sm:text-sm sm:leading-6"
              type="file"
              @change="(event) => handleFileUpload(event, 'banner')"
            />
          </div>
        </div>

        <div
          class="nb-field my-6 flex"
        >
          <textarea
            id="bio"
            class="text-black dark:text-white block flex-1 border-0 bg-transparent py-1.5 pl-3 text-gray-900 focus:ring-0 sm:text-sm sm:leading-6"
            v-model="bio"
          ></textarea>
        </div>

        <div class="flex justify-end">
          <button
            type="button"
            class="nb-outline mr-3 px-4 py-2 font-bold text-slate-900 hover:bg-slate-200 dark:text-white dark:hover:bg-slate-800"
            @click="closeModal"
          >
            Cancel
          </button>
          <button
            type="submit"
            class="nb-btn bg-blue-600 px-4 py-2 hover:bg-blue-700"
          >
            Save
          </button>
        </div>
        <FormMessage v-if="message" :message="message" />
      </form>
    </div>
  </div>
</template>
