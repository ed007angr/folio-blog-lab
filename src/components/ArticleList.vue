<template>
  <section aria-labelledby="feed-heading">
    <BContainer>
      <h2 id="feed-heading" class="folio-serif h3 mb-2">Свежие материалы</h2>
      <p role="status" aria-live="polite" class="text-secondary mb-3">
        <template v-if="statusMessage">{{ statusMessage }}</template>
        <template v-else-if="loading">Загрузка публикаций…</template>
        <template v-else>Отметьте материал кнопкой Like</template>
      </p>
    </BContainer>
    <BContainer>
      <BRow v-if="articles.length" class="g-4">
        <BCol
          v-for="article in articles"
          :key="article._id || article.id"
          cols="12"
          md="6"
          lg="4"
          class="d-flex"
        >
          <ArticleCard
            class="w-100"
            :article="article"
            @like="onLike"
            @share="onShare"
          />
        </BCol>
      </BRow>
      <p v-else-if="!loading" class="text-secondary mb-0">
        Публикаций пока нет.
      </p>
    </BContainer>
  </section>
</template>

<script>
import { BCol, BContainer, BRow } from "bootstrap-vue-next";
import ArticleCard from "./ArticleCard.vue";
import { articles as articleSeeds } from "../data/articles.js";
import { fetchArticles, likeArticle } from "../services/api.js";

export default {
  name: "ArticleList",
  components: {
    ArticleCard,
    BContainer,
    BRow,
    BCol,
  },
  data() {
    return {
      articles: [],
      loading: true,
      lastReaction: "",
      likeError: "",
      shareNotice: "",
    };
  },
  computed: {
    statusMessage() {
      if (this.shareNotice) {
        return this.shareNotice;
      }
      if (this.likeError) {
        return this.likeError;
      }
      if (this.lastReaction) {
        return `Последняя реакция: «${this.lastReaction}»`;
      }
      return "";
    },
  },
  async mounted() {
    try {
      const data = await fetchArticles();
      if (Array.isArray(data)) {
        this.articles = data;
      } else {
        this.articles = articleSeeds;
      }
    } catch {
      // Fallback to static seed articles when backend is unavailable
      this.articles = articleSeeds;
    } finally {
      this.loading = false;
    }
  },
  methods: {
    async onLike(articleId) {
      this.shareNotice = "";
      this.likeError = "";
      const article = this.articles.find(
        (item) => (item._id || item.id) === articleId
      );
      try {
        await likeArticle(articleId);
        if (article) {
          this.lastReaction = article.title;
        }
      } catch {
        this.lastReaction = "";
        this.likeError = "Не удалось сохранить лайк";
      }
    },
    async onShare(article) {
      const id = article._id || article.id;
      const url = `${window.location.origin}/articles/${id}`;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(url);
        }
      } catch {
        // Clipboard permission optional
      }
      this.shareNotice = `Ссылка на «${article.title}» готова: ${url}`;
    },
  },
};
</script>
