<template>
  <BCard no-body tag="article" class="h-100 border-0 shadow-sm folio-card">
    <BCardImg
      :src="coverSrc"
      :alt="coverAlt"
      placement="top"
      class="folio-cover"
    />
    <BCardBody class="d-flex flex-column">
      <BCardTitle tag="h3" class="folio-serif h5 mb-2">
        <RouterLink :to="articleRoute" class="folio-card-link">
          {{ article.title }}
        </RouterLink>
      </BCardTitle>
      <BCardText class="text-secondary small mb-3">{{ article.excerpt }}</BCardText>
      <div class="d-flex align-items-center gap-2 mb-3">
        <img
          class="folio-avatar"
          :src="avatar"
          alt=""
          aria-hidden="true"
          width="32"
          height="32"
        />
        <div>
          <div class="small fw-medium">{{ article.author }}</div>
          <div class="small text-secondary">{{ displayDate }} · {{ article.readTime }}</div>
        </div>
      </div>
      <div class="d-flex flex-wrap gap-2 mt-auto">
        <LikeButton
          :initial-likes="article.likes ?? 0"
          :article-title="article.title"
          @like="onLike"
        />
        <RouterLink
          :to="`${articleRoute}#comments`"
          class="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
          :aria-label="commentsAriaLabel"
        >
          <img class="folio-icon" :src="commentIcon" alt="" aria-hidden="true" />
          <span>{{ commentsCount }}</span>
        </RouterLink>
        <BButton
          size="sm"
          variant="outline-secondary"
          :aria-label="shareAriaLabel"
          class="d-inline-flex align-items-center gap-1"
          @click="onShare"
        >
          <img class="folio-icon" :src="shareIcon" alt="" aria-hidden="true" />
          <span>Поделиться</span>
        </BButton>
      </div>
    </BCardBody>
  </BCard>
</template>

<script>
import {
  BButton,
  BCard,
  BCardBody,
  BCardImg,
  BCardText,
  BCardTitle,
} from "bootstrap-vue-next";
import LikeButton from "./LikeButton.vue";
import { formatDate } from "../utils/formatDate.js";
import commentIcon from "../assets/svg/icon-comment.svg";
import shareIcon from "../assets/svg/icon-share.svg";
import avatar from "../assets/svg/avatar-placeholder.svg";

export default {
  name: "ArticleCard",
  components: {
    BButton,
    BCard,
    BCardBody,
    BCardImg,
    BCardText,
    BCardTitle,
    LikeButton,
  },
  props: {
    article: {
      type: Object,
      required: true,
    },
  },
  emits: ["like", "share"],
  data() {
    return {
      commentIcon,
      shareIcon,
      avatar,
    };
  },
  computed: {
    articleId() {
      return this.article._id || this.article.id;
    },
    articleRoute() {
      return `/articles/${this.articleId}`;
    },
    coverSrc() {
      return this.article.image || "/images/article-morning.jpg";
    },
    coverAlt() {
      return (
        this.article.imageAlt ||
        `Обложка статьи: ${this.article.title}`
      );
    },
    displayDate() {
      return (
        formatDate(this.article.publishedAt || this.article.createdAt) ||
        this.article.date ||
        ""
      );
    },
    commentsCount() {
      return Array.isArray(this.article.comments)
        ? this.article.comments.length
        : Number(this.article.comments || 0);
    },
    commentsAriaLabel() {
      return `${this.commentsCount} комментариев к статье «${this.article.title}»`;
    },
    shareAriaLabel() {
      return `Поделиться статьёй «${this.article.title}»`;
    },
  },
  methods: {
    onLike() {
      this.$emit("like", this.articleId);
    },
    onShare() {
      this.$emit("share", this.article);
    },
  },
};
</script>

<style scoped>
.folio-cover {
  height: 200px;
  object-fit: cover;
  width: 100%;
}

.folio-card-link {
  color: inherit;
  text-decoration: none;
}

.folio-card-link:hover,
.folio-card-link:focus-visible {
  color: var(--folio-green);
  text-decoration: underline;
}

.folio-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  background: #e7e5e4;
  flex: none;
}

.folio-icon {
  width: 16px;
  height: 16px;
}
</style>
