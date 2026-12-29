<script>
import { MAX_IMAGES, MAX_IMAGE_MB, IMAGE_TYPES } from "../utilities/images";

export default {
  name: "ImagePicker",
  props: {
    modelValue: { type: Array, required: true },
  },
  emits: ["update:modelValue"],
  data() {
    return {
      previews: [],
      message: "",
      maxImages: MAX_IMAGES,
      accept: IMAGE_TYPES.join(","),
    };
  },
  computed: {
    isFull() {
      return this.modelValue.length >= MAX_IMAGES;
    },
  },
  watch: {
    modelValue(files) {
      const previous = this.previews;
      this.previews = files.map(
        (file) =>
          previous.find((preview) => preview.file === file) || {
            file,
            url: URL.createObjectURL(file),
          },
      );
      previous
        .filter((preview) => !files.includes(preview.file))
        .forEach((preview) => URL.revokeObjectURL(preview.url));
    },
  },
  beforeUnmount() {
    this.previews.forEach((preview) => URL.revokeObjectURL(preview.url));
  },
  methods: {
    addFiles(event) {
      const chosen = [...event.target.files];
      event.target.value = ""; // So the same file can be chosen again
      const valid = chosen.filter(
        (file) =>
          IMAGE_TYPES.includes(file.type) &&
          file.size <= MAX_IMAGE_MB * 1024 * 1024,
      );
      const added = valid.slice(0, MAX_IMAGES - this.modelValue.length);

      this.message = "";
      if (valid.length < chosen.length) {
        this.message = `Images must be JPG, PNG, WebP or GIF, up to ${MAX_IMAGE_MB}MB each.`;
      } else if (added.length < valid.length) {
        this.message = `You can add up to ${MAX_IMAGES} images, so some weren't added.`;
      }
      if (added.length) {
        this.$emit("update:modelValue", [...this.modelValue, ...added]);
      }
    },
    remove(index) {
      this.message = "";
      this.$emit(
        "update:modelValue",
        this.modelValue.filter((_, i) => i !== index),
      );
    },
  },
};
</script>

<template>
  <div
    class="rounded-md bg-white p-3 shadow-sm ring-2 ring-inset ring-gray-300 dark:bg-blue-900 sm:max-w-md"
  >
    <div class="flex items-center gap-4">
      <button
        type="button"
        class="shrink-0 bg-gray-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-300 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-600 dark:hover:bg-gray-500"
        :disabled="isFull"
        @click="$refs.input.click()"
      >
        {{ modelValue.length ? "Add more" : "Choose images" }}
      </button>
      <span class="text-sm text-gray-900 dark:text-white">{{
        modelValue.length
          ? `${modelValue.length} of ${maxImages} added`
          : `Up to ${maxImages}`
      }}</span>
      <input
        ref="input"
        type="file"
        multiple
        :accept="accept"
        class="hidden"
        @change="addFiles"
      />
    </div>

    <ul v-if="previews.length" class="mt-3 grid grid-cols-5 gap-2">
      <li
        v-for="(preview, i) in previews"
        :key="preview.url"
        class="relative aspect-square"
      >
        <img
          :src="preview.url"
          :alt="`Image ${i + 1}: ${preview.file.name}`"
          class="h-full w-full rounded-lg border-2 border-gray-200 object-cover"
        />
        <button
          type="button"
          :aria-label="`Remove image ${i + 1}`"
          class="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white shadow hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
          @click="remove(i)"
        >
          <svg
            class="h-2.5 w-2.5"
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 14 14"
          >
            <path
              stroke="currentColor"
              stroke-linecap="round"
              stroke-width="3"
              d="m1 1 12 12M13 1 1 13"
            />
          </svg>
        </button>
      </li>
    </ul>

    <p
      v-if="message"
      role="alert"
      class="mt-2 text-sm text-red-600 dark:text-red-400"
    >
      {{ message }}
    </p>
  </div>
</template>
