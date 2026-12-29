<script>
import AccordionItem from "../components/AccordionItem.vue";
import LoginForm from "../components/LoginForm.vue";
import RegisterForm from "../components/RegisterForm.vue";

export default {
  name: "Login",
  components: {
    AccordionItem,
    LoginForm,
    RegisterForm,
  },
  computed: {
    openSection() {
      return this.$route.query.mode === "register" ? "register" : "login";
    },
    redirectPath() {
      const { redirect } = this.$route.query;
      return typeof redirect === "string" && /^\/(?![/\\])/.test(redirect)
        ? redirect
        : "/";
    },
    authPrompt() {
      return this.$router.resolve(this.redirectPath).meta.authPrompt;
    },
  },
  methods: {
    openForm(section) {
      if (section === this.openSection) return;
      const query = { ...this.$route.query };
      if (section === "register") {
        query.mode = "register";
      } else {
        delete query.mode;
      }
      this.$router.replace({ query });
    },
    handleSuccess() {
      this.$router.replace(this.redirectPath);
    },
  },
};
</script>

<template>
  <div class="mx-auto max-w-md space-y-4">
    <p
      v-if="authPrompt"
      class="rounded-lg bg-blue-50 p-3 text-center font-medium text-blue-800 dark:bg-gray-800 dark:text-blue-300"
    >
      Log in or create an account to {{ authPrompt }}.
    </p>

    <AccordionItem
      id="login"
      title="Login"
      subtitle="Already have an account? Welcome back."
      :open="openSection === 'login'"
      @open="openForm('login')"
    >
      <LoginForm @success="handleSuccess" />
    </AccordionItem>

    <AccordionItem
      id="register"
      title="Create an account"
      subtitle="New to Artistry Net? Register here."
      :open="openSection === 'register'"
      @open="openForm('register')"
    >
      <RegisterForm @success="handleSuccess" />
    </AccordionItem>
  </div>
</template>
