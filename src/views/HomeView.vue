<template>
  <div>
    <BContainer>
      <section class="mb-4 mb-lg-5" aria-labelledby="home-title">
        <p class="mb-2 text-uppercase small fw-semibold folio-kicker-brand">Лента</p>
        <h1 id="home-title" class="folio-serif display-5 mb-3">Folio</h1>
        <p class="lead fs-6 text-secondary mb-0 col-lg-8">
          Длинные тексты, реакции и обсуждение. Публикации загружаются из API,
          проверяются тестами и соответствуют стандартам доступности WCAG AA.
        </p>
      </section>
    </BContainer>
    <ArticleList />
  </div>
</template>

<script>
import { BContainer } from "bootstrap-vue-next";
import ArticleList from "../components/ArticleList.vue";

export default {
  name: "HomeView",
  components: {
    BContainer,
    ArticleList,
  },
};
</script>

<style scoped>
.folio-kicker-brand {
  letter-spacing: 0.14em;
  color: var(--folio-green);
}
</style>
