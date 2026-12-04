<template>
  <BContainer>
    <section class="mb-4" aria-labelledby="stats-heading">
      <p class="mb-2 text-uppercase small fw-semibold folio-kicker-brand">Аналитика</p>
      <h1 id="stats-heading" class="folio-serif display-5 mb-2">Статистика блога</h1>
      <p class="lead fs-6 text-secondary mb-0 col-lg-8">
        Агрегированные показатели публикаций из MongoDB: топ-10 статей по количеству лайков,
        рейтингу и активности читателей.
      </p>
    </section>

    <p v-if="loading" role="status" class="text-secondary">
      Загрузка аналитики…
    </p>

    <div v-else-if="errorMessage" class="alert alert-danger" role="alert">
      {{ errorMessage }}
    </div>

    <template v-else>
      <BRow class="g-3 mb-4">
        <BCol cols="12" sm="4">
          <div class="bg-white border rounded-3 p-3 shadow-sm h-100">
            <div class="small text-secondary text-uppercase fw-semibold mb-1">
              Всего статей
            </div>
            <div class="display-6 folio-serif fw-bold">{{ summary.totalArticles }}</div>
          </div>
        </BCol>
        <BCol cols="12" sm="4">
          <div class="bg-white border rounded-3 p-3 shadow-sm h-100">
            <div class="small text-secondary text-uppercase fw-semibold mb-1">
              Сумма лайков
            </div>
            <div class="display-6 folio-serif fw-bold">{{ summary.totalLikes }}</div>
          </div>
        </BCol>
        <BCol cols="12" sm="4">
          <div class="bg-white border rounded-3 p-3 shadow-sm h-100">
            <div class="small text-secondary text-uppercase fw-semibold mb-1">
              Средний рейтинг
            </div>
            <div class="display-6 folio-serif fw-bold">{{ summary.avgRating }}</div>
          </div>
        </BCol>
      </BRow>

      <StatsBarChart :items="items" class="mb-4" />

      <section class="bg-white border rounded-3 p-3 p-md-4 shadow-sm" aria-labelledby="stats-table-heading">
        <h2 id="stats-table-heading" class="folio-serif h4 mb-3">
          Сводная таблица топ-10 публикаций
        </h2>
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Статья</th>
                <th scope="col">Автор</th>
                <th scope="col" class="text-end">Лайки</th>
                <th scope="col" class="text-end">Рейтинг</th>
                <th scope="col" class="text-end">Просмотры</th>
                <th scope="col" class="text-end">Комментарии</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, idx) in items" :key="item._id || idx">
                <td>{{ idx + 1 }}</td>
                <td>
                  <RouterLink :to="`/articles/${item._id}`" class="stats-table-link">
                    {{ item.title }}
                  </RouterLink>
                </td>
                <td>{{ item.author }}</td>
                <td class="text-end fw-semibold">{{ item.likes }}</td>
                <td class="text-end">{{ item.rating }}</td>
                <td class="text-end">{{ item.views }}</td>
                <td class="text-end">{{ item.commentsCount ?? 0 }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </BContainer>
</template>

<script>
import { BCol, BContainer, BRow } from "bootstrap-vue-next";
import StatsBarChart from "../components/StatsBarChart.vue";
import { fetchTopArticles } from "../services/api.js";

export default {
  name: "StatsView",
  components: {
    BCol,
    BContainer,
    BRow,
    StatsBarChart,
  },
  data() {
    return {
      items: [],
      summary: {
        totalArticles: 0,
        totalLikes: 0,
        avgRating: 0,
      },
      loading: true,
      errorMessage: "",
    };
  },
  async mounted() {
    try {
      const data = await fetchTopArticles(10);
      this.items = Array.isArray(data?.items) ? data.items : [];
      if (data?.summary) {
        this.summary = data.summary;
      }
    } catch (err) {
      this.errorMessage =
        err.message || "Не удалось загрузить статистику блога.";
    } finally {
      this.loading = false;
    }
  },
};
</script>

<style scoped>
.folio-kicker-brand {
  letter-spacing: 0.14em;
  color: var(--folio-green);
}

.stats-table-link {
  color: var(--folio-green);
  font-weight: 500;
  text-decoration: none;
}

.stats-table-link:hover,
.stats-table-link:focus-visible {
  text-decoration: underline;
}
</style>
