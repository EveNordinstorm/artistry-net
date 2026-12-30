<script>
import axios from "../axios";
import FormMessage from "./FormMessage.vue";
import { getErrorMessage } from "../utilities/errors";
import ImagePicker from "./ImagePicker.vue";

export default {
  name: "CreatePost",
  components: { FormMessage, ImagePicker },
  data() {
    return {
      description: "",
      images: [],
      message: "",
      published: false,
    };
  },
  methods: {
    clearForm() {
      this.description = "";
      this.images = [];
    },
    async createPost() {
      this.message = "";
      this.published = false;

      if (!sessionStorage.getItem("authToken")) {
        this.$store.commit("showAccountToast", "publish posts");
        return;
      }

      try {
        const formData = new FormData();
        formData.append("description", this.description);
        this.images.forEach((image) => formData.append("ImageUrl", image));

        const response = await axios.post("/posts", formData, {
          timeout: 60000, // Several photos can take a while to upload
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });

        if (response.status === 200) {
          this.message = "Post created successfully";
          this.published = true;
          this.clearForm();

          const createdPostResponse = await axios.get(
            `/posts/${response.data.id}`
          );
          const createdPostData = createdPostResponse.data;
          this.$emit("postCreated", {
            id: createdPostData.id,
            userName: createdPostData.userName,
            description: createdPostData.description,
            profilePhoto: `${import.meta.env.VITE_API_BASE_URL}${
              createdPostData.profilePhoto
            }`,
            imageUrl: `${import.meta.env.VITE_API_BASE_URL}${
              createdPostData.imageUrl
            }`,
            imageUrls: createdPostData.imageUrls,
            postDateTime: createdPostData.postDateTime,
          });
        } else {
          this.message = "Your post couldn't be published. Please try again.";
        }
      } catch (error) {
        console.error("Error creating post:", error);
        // The post was saved and only loading it back failed
        if (this.published) return;
        this.message = getErrorMessage(
          error,
          "Your post couldn't be published. Please try again."
        );
      }
    },
  },
};
</script>

<template>
  <div class="bg-white dark:bg-blue-800 rounded-lg p-5 m-2">
    <div class="my-3">
      <label
        class="block text-xl font-bold leading-6 text-blue-800 dark:text-white mb-3"
        >Create a Post</label
      >
      <div
        class="flex bg-white dark:bg-blue-900 rounded-md shadow-sm ring-2 ring-inset ring-gray-300 focus-within:ring-2 focus-within:ring-inset focus-within:ring-indigo-600 sm:max-w-md"
      >
        <textarea
          class="block flex-1 border-0 bg-transparent py-1.5 pl-3 text-gray-900 dark:text-white focus:ring-0 sm:text-sm sm:leading-6"
          v-model="description"
          placeholder="What's on your mind?"
        ></textarea>
      </div>
    </div>
    <div class="my-3">
      <p
        class="block text-md font-medium leading-6 text-gray-900 dark:text-white mb-1"
        >Add optional images</p
      >
      <ImagePicker v-model="images" />
    </div>
    <div class="flex justify-end">
      <button
        @click="createPost"
        class="text-white font-bold bg-gradient-to-r from-red-400 to-red-600 hover:bg-gradient-to-br focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 rounded-lg text-md px-5 py-2.5 text-center mt-2"
      >
        Publish Post
      </button>
    </div>

    <FormMessage v-if="message" :message="message" :success="published" />
  </div>
</template>
