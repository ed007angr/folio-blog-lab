<template>
  <div class="app min-vh-100 d-flex flex-column">
    <a href="#main-content" class="skip-link">Перейти к основному содержанию</a>

    <header class="folio-nav">
      <BContainer class="d-flex flex-wrap align-items-center justify-content-between gap-3 py-3">
        <RouterLink to="/" class="folio-brand-link">
          <img class="folio-logo" :src="logoUrl" alt="Folio — на главную" />
        </RouterLink>

        <nav aria-label="Основная навигация" class="d-flex align-items-center gap-3">
          <RouterLink to="/" class="folio-nav-link" exact-active-class="is-active">
            Лента
          </RouterLink>
          <RouterLink to="/stats" class="folio-nav-link" active-class="is-active">
            Статистика
          </RouterLink>
        </nav>
      </BContainer>
    </header>

    <main id="main-content" tabindex="-1" class="py-4 py-lg-5 flex-grow-1">
      <RouterView />
    </main>

    <footer class="border-top">
      <BContainer class="py-4 text-secondary small">
        Folio · лабораторные работы № 29, № 30, № 32
      </BContainer>
    </footer>
  </div>
</template>

<script>
import { BContainer } from "bootstrap-vue-next";
import logoUrl from "./assets/svg/logo-light.svg";

export default {
  name: "App",
  components: {
    BContainer,
  },
  data() {
    return {
      logoUrl,
    };
  },
};
</script>

<style scoped>
.folio-brand-link {
  display: inline-flex;
  align-items: center;
  border-radius: 0.25rem;
}

.folio-logo {
  display: block;
  height: 32px;
  width: auto;
}

.folio-nav-link {
  color: #f7f3ee;
  text-decoration: none;
  font-size: 0.95rem;
  font-weight: 500;
  padding: 0.35rem 0.65rem;
  border-radius: 0.375rem;
  transition: background-color 0.15s ease;
}

.folio-nav-link:hover {
  background-color: rgba(255, 255, 255, 0.14);
  color: #ffffff;
}

.folio-nav-link.is-active {
  background-color: rgba(255, 255, 255, 0.22);
  color: #ffffff;
  font-weight: 600;
}
</style>
