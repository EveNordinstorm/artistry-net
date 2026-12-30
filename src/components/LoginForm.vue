<script>
import axios from "../axios";
import { mapActions } from "vuex";

export default {
  name: "LoginForm",
  emits: ["success"],
  data() {
    return {
      form: {
        userName: "",
        password: "",
      },
      message: "",
    };
  },
  methods: {
    ...mapActions(["login"]),
    async handleLogin() {
      this.message = "";
      try {
        const response = await axios.post("/account/login", this.form);

        const userData = {
          token: response.data.token,
          userName: response.data.userName,
          email: response.data.email,
          profilePhoto: response.data.profilePhoto,
          bannerPhoto: response.data.bannerPhoto,
          bio: response.data.bio,
        };
        sessionStorage.setItem("authToken", userData.token);
        sessionStorage.setItem("userData", JSON.stringify(userData));

        await this.login(userData);
        this.$emit("success");
      } catch (error) {
        this.message =
          "Login failed: " + (error.response?.data?.message || error.message);
      }
    },
  },
};
</script>

<template>
  <div>
    <form @submit.prevent="handleLogin">
      <div class="my-3">
        <label
          for="loginUserName"
          class="nb-label mb-1.5 block text-slate-700 dark:text-slate-300"
          >Username:</label
        >
        <div
          class="nb-field flex sm:max-w-md"
        >
          <input
            class="block flex-1 border-0 bg-transparent py-2 pl-3 text-slate-900 placeholder:text-slate-500 focus:ring-0 dark:text-white dark:placeholder:text-slate-400 sm:text-sm sm:leading-6"
            type="text"
            id="loginUserName"
            autocomplete="username"
            placeholder="Enter your one-word username"
            v-model="form.userName"
            required
          />
        </div>
      </div>
      <div class="my-3">
        <label
          for="loginPassword"
          class="nb-label mb-1.5 block text-slate-700 dark:text-slate-300"
          >Password:</label
        >
        <div
          class="nb-field flex sm:max-w-md"
        >
          <input
            class="block flex-1 border-0 bg-transparent py-2 pl-3 text-slate-900 placeholder:text-slate-500 focus:ring-0 dark:text-white dark:placeholder:text-slate-400 sm:text-sm sm:leading-6"
            type="password"
            id="loginPassword"
            autocomplete="current-password"
            placeholder="Enter password"
            v-model="form.password"
            required
          />
        </div>
      </div>
      <div class="flex justify-center">
        <button
          class="nb-btn my-4 bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 px-6 py-2.5 hover:bg-gradient-to-br"
          type="submit"
        >
          Login
        </button>
      </div>
    </form>

    <p
      v-if="message"
      role="alert"
      class="text-center text-red-600 dark:text-red-400"
    >
      {{ message }}
    </p>
  </div>
</template>
