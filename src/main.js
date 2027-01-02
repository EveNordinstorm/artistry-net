import { createApp } from "vue";
import { createRouter, createWebHistory } from "vue-router";
import "@fontsource-variable/space-grotesk";
import { library } from "@fortawesome/fontawesome-svg-core";
import {
  faArrowUp,
  faBars,
  faBookmark,
  faCartShopping,
  faCheckCircle,
  faChevronDown,
  faChevronLeft,
  faChevronRight,
  faCircleXmark,
  faComment,
  faCompass,
  faHeart,
  faHouse,
  faMagnifyingGlass,
  faMinus,
  faMoon,
  faPlus,
  faReceipt,
  faShare,
  faStore,
  faUser,
  faUserGroup,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import "./style.css";
import App from "./App.vue";
import Home from "./pages/Home.vue";
import Explore from "./pages/Explore.vue";
import Profile from "./pages/Profile.vue";
import VisitProfile from "./pages/VisitProfile.vue";
import Market from "./pages/Market.vue";
import Likes from "./pages/Likes.vue";
import Saved from "./pages/Saved.vue";
import Friends from "./pages/Friends.vue";
import Cart from "./pages/Cart.vue";
import CheckoutResult from "./pages/CheckoutResult.vue";
import Orders from "./pages/Orders.vue";
import Login from "./pages/Login.vue";
import store from "./store/index";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: Home },
    { path: "/explore", component: Explore },
    {
      path: "/profile",
      component: Profile,
      meta: { requiresAuth: true, authPrompt: "see your profile" },
    },
    {
      path: "/profile/:userName",
      name: "VisitProfile",
      component: VisitProfile,
      props: true,
    },
    { path: "/market", component: Market },
    {
      path: "/likes",
      component: Likes,
      meta: { requiresAuth: true, authPrompt: "see your liked posts" },
    },
    {
      path: "/saved",
      component: Saved,
      meta: { requiresAuth: true, authPrompt: "see your saved posts" },
    },
    {
      path: "/friends",
      component: Friends,
      meta: { requiresAuth: true, authPrompt: "see your friends" },
    },
    {
      path: "/cart",
      component: Cart,
      meta: { requiresAuth: true, authPrompt: "see your cart" },
    },
    {
      path: "/checkout/success",
      component: CheckoutResult,
      props: { outcome: "success" },
      meta: { requiresAuth: true, authPrompt: "see your order" },
    },
    {
      path: "/checkout/cancelled",
      component: CheckoutResult,
      props: { outcome: "cancelled" },
      meta: { requiresAuth: true, authPrompt: "see your cart" },
    },
    {
      path: "/orders",
      component: Orders,
      meta: { requiresAuth: true, authPrompt: "see your orders" },
    },
    { path: "/login", component: Login },
    {
      path: "/register",
      redirect: (to) => ({
        path: "/login",
        query: { ...to.query, mode: "register" },
      }),
    },
  ],
});

router.beforeEach((to) => {
  const loggedIn = !!sessionStorage.getItem("authToken");
  // The home feed is personal, so guests start on Explore
  if (to.path === "/" && !loggedIn) {
    return { path: "/explore" };
  }
  if (to.meta.requiresAuth && !loggedIn) {
    return { path: "/login", query: { redirect: to.fullPath } };
  }
});

library.add(
  faArrowUp,
  faBars,
  faBookmark,
  faCartShopping,
  faCheckCircle,
  faChevronDown,
  faChevronLeft,
  faChevronRight,
  faCircleXmark,
  faComment,
  faCompass,
  faHeart,
  faHouse,
  faMagnifyingGlass,
  faMinus,
  faMoon,
  faPlus,
  faReceipt,
  faShare,
  faStore,
  faUser,
  faUserGroup,
  faXmark,
);

const app = createApp(App);

app.component("font-awesome-icon", FontAwesomeIcon);

app.use(store);
app.use(router);

store.dispatch("initializeFollowingStates");

const token = sessionStorage.getItem("authToken");
const userData = sessionStorage.getItem("userData");

if (token && userData) {
  try {
    const parsedUserData = JSON.parse(userData);
    store.dispatch("login", {
      token,
      userName: parsedUserData.userName,
      email: parsedUserData.email,
      profilePhoto: parsedUserData.profilePhoto,
    });
  } catch (error) {
    console.error("Failed to parse user data:", error);
    sessionStorage.removeItem("authToken");
    sessionStorage.removeItem("userData");
  }
}

app.mount("#app");
