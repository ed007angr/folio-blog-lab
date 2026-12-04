<template>
  <BContainer>
    <div class="mb-3">
      <RouterLink to="/" class="btn btn-sm btn-outline-secondary">
        ← Ко всем статьям
      </RouterLink>
    </div>

    <template v-if="loading">
      <h1 class="folio-serif h2 mb-2">Загрузка публикации</h1>
      <p role="status" class="text-secondary">
        Загрузка статьи…
      </p>
    </template>

    <template v-else-if="errorMessage && !article">
      <h1 class="folio-serif h2 mb-3">Публикация не найдена</h1>
      <div class="alert alert-danger" role="alert">
        {{ errorMessage }}
      </div>
    </template>

    <template v-else-if="article">
      <article class="bg-white border rounded-3 p-3 p-md-4 p-lg-5 shadow-sm mb-4 mb-lg-5">
        <p class="text-uppercase small fw-semibold folio-kicker-brand mb-2">
          Публикация
        </p>
        <h1 class="folio-serif display-6 mb-3">{{ article.title }}</h1>

        <div class="d-flex flex-wrap align-items-center gap-3 text-secondary small mb-4">
          <span class="fw-semibold text-body">{{ article.author }}</span>
          <span v-if="formattedDate">{{ formattedDate }}</span>
          <span v-if="article.readTime">{{ article.readTime }}</span>
          <span v-if="article.rating !== undefined">Рейтинг: {{ article.rating }}</span>
          <span v-if="article.views !== undefined">Просмотры: {{ article.views }}</span>
        </div>

        <img
          :src="article.image || '/images/article-morning.jpg'"
          :alt="article.imageAlt || `Обложка статьи: ${article.title}`"
          class="img-fluid rounded-3 mb-4 article-detail-cover"
        />

        <div class="article-body mb-4">
          <p v-for="(paragraph, idx) in paragraphs" :key="idx" class="fs-5 lh-base mb-3">
            {{ paragraph }}
          </p>
        </div>

        <div class="d-flex flex-wrap align-items-center gap-3 pt-3 border-top">
          <LikeButton
            :initial-likes="article.likes ?? 0"
            :article-title="article.title"
            @like="onLike"
          />
          <span role="status" aria-live="polite" class="small text-secondary">
            {{ likeStatus }}
          </span>
        </div>
      </article>

      <div v-if="commentError" class="alert alert-danger" role="alert">
        {{ commentError }}
      </div>

      <CommentSection
        :comments="comments"
        :submitting="submittingComment"
        @add-comment="onAddComment"
      />
    </template>
  </BContainer>
</template>

<script>
import { BContainer } from "bootstrap-vue-next";
import LikeButton from "../components/LikeButton.vue";
import CommentSection from "../components/CommentSection.vue";
import { articles as articleSeeds } from "../data/articles.js";
import { formatDate } from "../utils/formatDate.js";
import {
  addArticleComment,
  fetchArticle,
  likeArticle,
} from "../services/api.js";

export default {
  name: "ArticleDetailView",
  components: {
    BContainer,
    LikeButton,
    CommentSection,
  },
  data() {
    return {
      article: null,
      comments: [],
      loading: true,
      errorMessage: "",
      likeStatus: "",
      commentError: "",
      submittingComment: false,
    };
  },
  computed: {
    formattedDate() {
      if (!this.article) return "";
      return (
        formatDate(this.article.publishedAt || this.article.createdAt) ||
        this.article.date ||
        ""
      );
    },
    paragraphs() {
      if (!this.article) return [];
      const raw = this.article.content || this.article.excerpt || "";
      return raw.split(/\n\n+/).filter((p) => p.trim().length > 0);
    },
  },
  watch: {
    "$route.params.id": {
      immediate: true,
      handler(newId) {
        if (newId) {
          this.loadArticle(newId);
        }
      },
    },
  },
  methods: {
    async loadArticle(id) {
      this.loading = true;
      this.errorMessage = "";
      this.likeStatus = "";
      this.commentError = "";
      try {
        const data = await fetchArticle(id);
        this.article = data;
        this.comments = Array.isArray(data.comments) ? data.comments : [];
      } catch (err) {
        const seed = articleSeeds.find(
          (item) => item._id === id || item.id === id
        );
        if (seed) {
          this.article = { ...seed };
          this.comments = Array.isArray(seed.comments) ? [...seed.comments] : [];
        } else {
          this.article = null;
          this.errorMessage = err.message || "Не удалось загрузить публикацию.";
        }
      } finally {
        this.loading = false;
      }
    },
    async onLike() {
      const id = this.article?._id || this.article?.id || this.$route.params.id;
      this.likeStatus = "";
      try {
        const updated = await likeArticle(id);
        if (updated && typeof updated.likes === "number") {
          this.article = { ...this.article, likes: updated.likes };
        }
        this.likeStatus = "Лайк учтён";
      } catch {
        this.likeStatus = "Не удалось сохранить лайк";
      }
    },
    async onAddComment(payload) {
      const id = this.article?._id || this.article?.id || this.$route.params.id;
      this.submittingComment = true;
      this.commentError = "";
      try {
        const data = await addArticleComment(id, payload);
        if (data && Array.isArray(data.comments)) {
          this.comments = data.comments;
        } else if (data && data.comment) {
          this.comments = [...this.comments, data.comment];
        } else {
          this.comments = [
            ...this.comments,
            {
              _id: `local-${Date.now()}`,
              author: payload.author || "Читатель",
              text: payload.text,
              createdAt: new Date().toISOString(),
            },
          ];
        }
      } catch (err) {
        this.commentError = err.message || "Не удалось отправить комментарий.";
      } finally {
        this.submittingComment = false;
      }
    },
  },
};
</script>

<style scoped>
.folio-kicker-brand {
  letter-spacing: 0.14em;
  color: var(--folio-green);
}

.article-detail-cover {
  width: 100%;
  max-height: 420px;
  object-fit: cover;
}
</style>
