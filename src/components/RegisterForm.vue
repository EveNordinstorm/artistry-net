<script>
import axios from "../axios";
import { mapActions } from "vuex";

const PASSWORD_RULES = [
  { label: "at least 6 characters", test: (value) => value.length >= 6 },
  { label: "an uppercase letter", test: (value) => /[A-Z]/.test(value) },
  { label: "a lowercase letter", test: (value) => /[a-z]/.test(value) },
  { label: "a number", test: (value) => /[0-9]/.test(value) },
  {
    label: "a symbol, like @ or !",
    test: (value) => /[^a-zA-Z0-9]/.test(value),
  },
];

export default {
  name: "RegisterForm",
  emits: ["success"],
  data() {
    return {
      form: {
        userName: "",
        email: "",
        password: "",
        bio: "",
      },
      profilePhotoFile: null,
      message: "",
      errors: {
        userName: "",
        email: "",
        password: "",
        bio: "",
        profilePhoto: "",
      },
    };
  },
  computed: {
    passwordRules() {
      return PASSWORD_RULES.map(({ label, test }) => ({
        label,
        met: test(this.form.password),
      }));
    },
  },
  watch: {
    "form.userName"() {
      this.errors.userName = "";
    },
    "form.password"() {
      this.errors.password = "";
    },
  },
  methods: {
    ...mapActions(["login"]),
    handleFileUpload(event) {
      this.profilePhotoFile = event.target.files[0];
      this.errors.profilePhoto = "";
    },
    validateFields() {
      let valid = true;
      this.errors = {
        userName: "",
        email: "",
        password: "",
        bio: "",
        profilePhoto: "",
      };

      const usernamePattern = /^[a-zA-Z0-9_-]{3,16}$/;
      if (!usernamePattern.test(this.form.userName)) {
        this.errors.userName =
          "Username must be 3-16 characters long with no spaces and can only contain letters, numbers, underscores, and hyphens.";
        valid = false;
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(this.form.email)) {
        this.errors.email = "Please enter a valid email address.";
        valid = false;
      }

      const missing = this.passwordRules.filter((rule) => !rule.met);
      if (missing.length) {
        this.errors.password = `Your password still needs ${missing
          .map((rule) => rule.label)
          .join("; ")}.`;
        valid = false;
      }

      if (!this.form.bio) {
        this.errors.bio = "Bio is required.";
        valid = false;
      }

      if (!this.profilePhotoFile) {
        this.errors.profilePhoto = "Profile photo is required.";
        valid = false;
      }

      return valid;
    },
    async register() {
      this.message = "";
      if (!this.validateFields()) {
        return;
      }

      try {
        const formData = new FormData();
        formData.append("userName", this.form.userName);
        formData.append("email", this.form.email);
        formData.append("password", this.form.password);
        formData.append("bio", this.form.bio);
        if (this.profilePhotoFile) {
          formData.append("profilePhoto", this.profilePhotoFile);
        }

        await axios.post("/account/register", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });

        try {
          const loginResponse = await axios.post("/account/login", {
            userName: this.form.userName,
            password: this.form.password,
          });
          const userData = {
            token: loginResponse.data.token,
            userName: loginResponse.data.userName,
            email: loginResponse.data.email,
            profilePhoto: loginResponse.data.profilePhoto,
            bannerPhoto: loginResponse.data.bannerPhoto,
            bio: loginResponse.data.bio,
          };

          sessionStorage.setItem("authToken", userData.token);
          sessionStorage.setItem("userData", JSON.stringify(userData));

          await this.login(userData);
          this.$emit("success");
        } catch (loginError) {
          this.message =
            "Login failed: " +
            (loginError.response?.data?.message || loginError.message);
        }
      } catch (error) {
        const reason = error.response?.data?.message || error.message;
        if (/username.*taken/i.test(reason)) {
          this.errors.userName = reason;
          this.$refs.userName.focus();
        } else {
          this.message = "Registration failed: " + reason;
        }
      }
    },
  },
};
</script>

<template>
  <div>
    <p
      class="dark:text-white font-medium text-center bg-gray-100 dark:bg-gray-700 rounded-lg p-3"
    >
      Create an Artistry Net account below. <br />Express yourself!
    </p>
    <form @submit.prevent="register">
      <div class="my-3">
        <label
          for="registerUserName"
          class="dark:text-white block text-md font-medium leading-6 text-gray-900"
          >Username:</label
        >
        <div
          class="flex rounded-md shadow-sm ring-2 ring-inset ring-gray-300 focus-within:ring-2 focus-within:ring-inset focus-within:ring-indigo-600 sm:max-w-md"
        >
          <input
            class="dark:text-white block flex-1 border-0 bg-transparent py-1.5 pl-3 text-gray-900 focus:ring-0 sm:text-sm sm:leading-6"
            type="text"
            id="registerUserName"
            ref="userName"
            aria-describedby="registerUserNameError"
            autocomplete="username"
            placeholder="Create a unique one-word username"
            v-model="form.userName"
            required
          />
        </div>
        <p
          v-if="errors.userName"
          id="registerUserNameError"
          role="alert"
          class="my-2 text-red-600 dark:text-red-400"
        >
          {{ errors.userName }}
        </p>
      </div>
      <div class="my-3">
        <label
          for="registerEmail"
          class="dark:text-white block text-md font-medium leading-6 text-gray-900"
          >Email:</label
        >
        <div
          class="flex rounded-md shadow-sm ring-2 ring-inset ring-gray-300 focus-within:ring-2 focus-within:ring-inset focus-within:ring-indigo-600 sm:max-w-md"
        >
          <input
            class="dark:text-white block flex-1 border-0 bg-transparent py-1.5 pl-3 text-gray-900 focus:ring-0 sm:text-sm sm:leading-6"
            type="email"
            id="registerEmail"
            autocomplete="email"
            placeholder="Enter a valid format email"
            v-model="form.email"
            required
          />
        </div>
        <p v-if="errors.email" class="my-2 text-red-600 dark:text-red-400">
          {{ errors.email }}
        </p>
      </div>
      <div class="my-3">
        <label
          for="registerPassword"
          class="dark:text-white block text-md font-medium leading-6 text-gray-900"
          >Password:</label
        >
        <div
          class="flex rounded-md shadow-sm ring-2 ring-inset ring-gray-300 focus-within:ring-2 focus-within:ring-inset focus-within:ring-indigo-600 sm:max-w-md"
        >
          <input
            class="dark:text-white block flex-1 border-0 bg-transparent py-1.5 pl-3 text-gray-900 focus:ring-0 sm:text-sm sm:leading-6"
            type="password"
            id="registerPassword"
            aria-describedby="registerPasswordRules"
            autocomplete="new-password"
            placeholder="Create a memorable password"
            v-model="form.password"
            required
          />
        </div>
        <ul
          id="registerPasswordRules"
          class="mt-2 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2"
        >
          <li
            v-for="rule in passwordRules"
            :key="rule.label"
            class="flex items-center gap-2"
            :class="
              rule.met
                ? 'text-green-700 dark:text-green-400'
                : 'text-gray-600 dark:text-gray-300'
            "
          >
            <span aria-hidden="true" class="w-3 text-center">{{
              rule.met ? "✓" : "•"
            }}</span>
            <span class="first-letter:uppercase">{{ rule.label }}</span>
            <span v-if="rule.met" class="sr-only">(done)</span>
          </li>
        </ul>
        <p v-if="errors.password" class="my-2 text-red-600 dark:text-red-400">
          {{ errors.password }}
        </p>
      </div>
      <div class="my-3">
        <label
          for="registerProfilePhoto"
          class="dark:text-white block text-md font-medium leading-6 text-gray-900"
          >Profile Photo:</label
        >
        <div
          class="flex rounded-md shadow-sm ring-2 ring-inset ring-gray-300 focus-within:ring-2 focus-within:ring-inset focus-within:ring-indigo-600 sm:max-w-md ps-3 py-1"
        >
          <input
            class="dark:text-white block min-w-0 flex-1 border-0 bg-transparent py-1.5 pl-1 text-gray-900 focus:ring-0 sm:text-sm sm:leading-6"
            type="file"
            id="registerProfilePhoto"
            @change="handleFileUpload"
          />
        </div>
        <p
          v-if="errors.profilePhoto"
          class="my-2 text-red-600 dark:text-red-400"
        >
          {{ errors.profilePhoto }}
        </p>
      </div>
      <div class="my-3">
        <label
          for="registerBio"
          class="dark:text-white block text-md font-medium leading-6 text-gray-900"
          >Bio:</label
        >
        <div
          class="flex rounded-md shadow-sm ring-2 ring-inset ring-gray-300 focus-within:ring-2 focus-within:ring-inset focus-within:ring-indigo-600 sm:max-w-md"
        >
          <textarea
            class="dark:text-white block flex-1 border-0 bg-transparent py-1.5 pl-3 text-gray-900 focus:ring-0 sm:text-sm sm:leading-6"
            id="registerBio"
            placeholder="Tell us about yourself!"
            v-model="form.bio"
          ></textarea>
        </div>
        <p v-if="errors.bio" class="my-2 text-red-600 dark:text-red-400">
          {{ errors.bio }}
        </p>
      </div>
      <div class="flex justify-center">
        <button
          class="text-white bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 hover:bg-gradient-to-br focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 font-medium rounded-lg text-md px-5 py-2.5 text-center my-4"
          type="submit"
        >
          Register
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
