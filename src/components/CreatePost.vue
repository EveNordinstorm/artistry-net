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
  <div class="p-5">
    <div class="mb-4">
      <label
        class="mb-3 block font-display text-2xl font-bold text-slate-900 dark:text-white"
        >Create a Post</label
      >
      <div class="nb-field flex sm:max-w-md">
        <textarea
          class="block flex-1 border-0 bg-transparent py-2 pl-3 text-slate-900 placeholder:text-slate-500 focus:ring-0 dark:text-white dark:placeholder:text-slate-400 sm:text-sm sm:leading-6"
          v-model="description"
          placeholder="What's on your mind?"
        ></textarea>
      </div>
    </div>
    <div class="my-4">
      <p class="nb-label mb-2 text-slate-700 dark:text-slate-300">
        Add optional images
      </p>
      <ImagePicker v-model="images" />
    </div>
    <div class="flex justify-end">
      <button
        @click="createPost"
        class="nb-btn mt-2 bg-gradient-to-r from-red-400 to-red-600 px-5 py-2.5 hover:bg-gradient-to-br"
      >
        Publish Post
      </button>
    </div>

    <FormMessage v-if="message" :message="message" :success="published" />
  </div>
</template>
