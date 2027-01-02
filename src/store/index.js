import { createStore } from "vuex";
import axios from "../axios";

const store = createStore({
  state() {
    return {
      isLoggedIn: !!sessionStorage.getItem("authToken"),
      token: sessionStorage.getItem("authToken"),
      user: JSON.parse(sessionStorage.getItem("userData")) || {
        userName: "",
        profilePhoto: "",
        bannerPhoto: null,
        email: "",
        bio: "",
      },
      followerCounts: {},
      followingStates: {},
      followerCounts: {},
      toast: null,
      cart: [],
    };
  },
  mutations: {
    showToast(state, message) {
      state.toast = { id: Date.now(), message, requiresAccount: false };
    },
    showAccountToast(state, action) {
      state.toast = {
        id: Date.now(),
        message: `You need an account to ${action}.`,
        requiresAccount: true,
      };
    },
    hideToast(state) {
      state.toast = null;
    },
    setCart(state, items) {
      state.cart = items;
    },
    setLoginState(state, isLoggedIn) {
      state.isLoggedIn = isLoggedIn;
    },
    setUser(state, user) {
      state.user = { ...user };
    },
    setToken(state, token) {
      state.token = token;
    },
    logout(state) {
      state.isLoggedIn = false;
      state.token = null;
      state.cart = [];
      state.user = {
        userName: "",
        profilePhoto: "",
        bannerPhoto: "",
        email: "",
        bio: "",
      };
    },
    setFollowing(state, { userName, isFollowing }) {
      state.followingStates[userName] = isFollowing;
      sessionStorage.setItem(
        "followingStates",
        JSON.stringify(state.followingStates),
      );
    },
    setFollowerCounts(state, { userName, counts }) {
      state.followerCounts = { ...state.followerCounts, [userName]: counts };
    },
    updateFollowerCounts(state, { userName, type }) {
      if (!state.followerCounts[userName]) {
        state.followerCounts[userName] = {
          followersCount: 0,
          followingCount: 0,
        };
      }
      if (type === "increment") {
        state.followerCounts[userName].followersCount += 1;
      } else if (type === "decrement") {
        state.followerCounts[userName].followersCount -= 1;
      }
    },
  },
  actions: {
    login({ commit }, user) {
      commit("setLoginState", true);
      commit("setUser", user);
      commit("setToken", user.token);
    },
    logout({ commit }) {
      commit("logout");
      sessionStorage.removeItem("authToken");
      sessionStorage.removeItem("userData");
    },
    async fetchCart({ commit }) {
      const { data } = await axios.get("/cart");
      commit("setCart", data);
    },
    async addToCart({ commit }, productId) {
      const { data } = await axios.post("/cart/items", {
        productId,
        quantity: 1,
      });
      commit("setCart", data);
    },
    async setCartQuantity({ commit }, { productId, quantity }) {
      const { data } = await axios.put(`/cart/items/${productId}`, {
        quantity,
      });
      commit("setCart", data);
    },
    async removeFromCart({ commit }, productId) {
      const { data } = await axios.delete(`/cart/items/${productId}`);
      commit("setCart", data);
    },
    initializeFollowingStates({ commit }) {
      const savedStates = sessionStorage.getItem("followingStates");
      if (savedStates) {
        const parsedStates = JSON.parse(savedStates);
        Object.keys(parsedStates).forEach((userName) => {
          commit("setFollowing", {
            userName,
            isFollowing: parsedStates[userName],
          });
        });
      }
    },
    setFollowing({ commit }, payload) {
      commit("setFollowing", payload);
    },
    setFollowerCounts({ commit }, { userName, counts }) {
      commit("setFollowerCounts", { userName, counts });
    },
    updateFollowerCounts({ commit }, { userName, type }) {
      commit("updateFollowerCounts", { userName, type });
    },
    async fetchFollowerCounts({ commit, state }, userName) {
      const token = state.token;
      if (!token) {
        console.error("Token is missing.");
        return;
      }

      try {
        const response = await axios.get(`/followers/${userName}/counts`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        commit("setFollowerCounts", { userName, counts: response.data });
      } catch (error) {
        console.error("Error fetching follower counts:", error);
      }
    },
  },
  getters: {
    isLoggedIn: (state) => state.isLoggedIn,
    user: (state) => state.user,
    token: (state) => state.token,
    cartCount: (state) =>
      state.cart.reduce((sum, item) => sum + item.quantity, 0),
    cartQuantity: (state) => (productId) =>
      state.cart.find((item) => item.productId === productId)?.quantity || 0,
    getFollowerCounts: (state) => (userName) => {
      return (
        state.followerCounts[userName] || {
          followersCount: 0,
          followingCount: 0,
        }
      );
    },
    isFollowing: (state) => (userName) => {
      return state.followingStates[userName] || false;
    },
  },
});

export default store;
