<template>
  <BButton
    size="sm"
    :variant="liked ? 'danger' : 'outline-secondary'"
    :aria-pressed="String(liked)"
    :aria-label="contextualLabel"
    class="d-inline-flex align-items-center gap-1"
    @click="onClick"
  >
    <img
      class="folio-icon"
      :src="liked ? likeFilled : likeIcon"
      alt=""
      aria-hidden="true"
    />
    <span>Like {{ likes }}</span>
  </BButton>
</template>

<script>
import { BButton } from "bootstrap-vue-next";
import likeIcon from "../assets/svg/icon-like.svg";
import likeFilled from "../assets/svg/icon-like-filled.svg";

export default {
  name: "LikeButton",
  components: {
    BButton,
  },
  props: {
    initialLikes: {
      type: Number,
      default: 0,
    },
    initialLiked: {
      type: Boolean,
      default: false,
    },
    articleTitle: {
      type: String,
      default: "",
    },
  },
  emits: ["like"],
  data() {
    return {
      likes: this.initialLikes,
      liked: this.initialLiked,
      likeIcon,
      likeFilled,
    };
  },
  computed: {
    contextualLabel() {
      return this.articleTitle
        ? `Like ${this.likes} — ${this.articleTitle}`
        : `Like ${this.likes}`;
    },
  },
  watch: {
    initialLikes(newVal) {
      this.likes = newVal;
    },
    initialLiked(newVal) {
      this.liked = newVal;
    },
  },
  methods: {
    onClick() {
      this.likes += 1;
      this.liked = true;
      this.$emit("like", this.likes);
    },
  },
};
</script>

<style scoped>
.folio-icon {
  width: 16px;
  height: 16px;
}
</style>
