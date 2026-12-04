<template>
  <section id="comments" aria-labelledby="comments-heading">
    <h2 id="comments-heading" class="folio-serif h3 mb-2">Обсуждение</h2>
    <p class="text-secondary mb-3 col-lg-8">
      Оставьте отклик к публикации. Новый комментарий сохраняется и сразу появляется в списке.
    </p>
    <form class="mb-4" @submit.prevent="submit">
      <div class="d-flex align-items-start gap-3">
        <img
          class="folio-avatar"
          :src="avatar"
          alt=""
          aria-hidden="true"
          width="48"
          height="48"
        />
        <div class="flex-grow-1">
          <div class="mb-2">
            <label for="comment-author" class="form-label small fw-medium mb-1">
              Имя (необязательно)
            </label>
            <input
              id="comment-author"
              v-model="author"
              type="text"
              class="form-control form-control-sm"
              placeholder="Читатель"
              autocomplete="name"
            />
          </div>
          <div>
            <label for="comment-text" class="form-label small fw-medium mb-1">
              Ваш комментарий
            </label>
            <BFormTextarea
              id="comment-text"
              v-model="draft"
              rows="3"
              placeholder="Напишите комментарий…"
              aria-describedby="comment-hint"
              :class="{ 'border-success': focused }"
              @focus="onFocus"
              @blur="onBlur"
              @keydown.enter.exact.prevent="submit"
            />
          </div>
          <div class="d-flex justify-content-between align-items-center gap-3 mt-2">
            <span
              id="comment-hint"
              aria-live="polite"
              class="small"
              :class="draft.trim() ? 'folio-ready' : 'text-secondary'"
            >
              {{
                submitting
                  ? "Отправка комментария…"
                  : draft.trim()
                    ? "Можно отправить"
                    : "Введите текст, чтобы отправить"
              }}
            </span>
            <BButton
              type="submit"
              variant="primary"
              :disabled="!draft.trim() || submitting"
            >
              Отправить
            </BButton>
          </div>
        </div>
      </div>
    </form>
    <ul
      v-if="comments.length"
      class="list-unstyled d-flex flex-column gap-2 mb-0"
      aria-live="polite"
    >
      <li
        v-for="(comment, index) in comments"
        :key="comment._id || comment.id || index"
        class="bg-white border rounded-3 p-3"
      >
        <div class="d-flex justify-content-between align-items-baseline gap-2 mb-1">
          <span class="small fw-semibold">{{ comment.author || "Читатель" }}</span>
          <span v-if="comment.createdAt" class="small text-secondary">
            {{ formatCommentDate(comment.createdAt) }}
          </span>
        </div>
        <p class="mb-0 folio-comment-text">{{ comment.text }}</p>
      </li>
    </ul>
    <p v-else class="text-secondary mb-0">Пока нет комментариев</p>
  </section>
</template>

<script>
import { BButton, BFormTextarea } from "bootstrap-vue-next";
import DOMPurify from "dompurify";
import { formatDate } from "../utils/formatDate.js";
import avatar from "../assets/svg/avatar-placeholder.svg";

export default {
  name: "CommentSection",
  components: {
    BButton,
    BFormTextarea,
  },
  props: {
    comments: {
      type: Array,
      required: true,
    },
    submitting: {
      type: Boolean,
      default: false,
    },
  },
  emits: ["add-comment"],
  data() {
    return {
      author: "",
      draft: "",
      focused: false,
      avatar,
    };
  },
  methods: {
    onFocus() {
      this.focused = true;
    },
    onBlur() {
      this.focused = false;
    },
    formatCommentDate(dateValue) {
      return formatDate(dateValue);
    },
    submit() {
      const rawText = this.draft.trim();
      if (!rawText || this.submitting) {
        return;
      }
      const cleanText = DOMPurify.sanitize(rawText, {
        ALLOWED_TAGS: [],
        ALLOWED_ATTR: [],
      }).trim();
      const cleanAuthor = DOMPurify.sanitize(this.author.trim(), {
        ALLOWED_TAGS: [],
        ALLOWED_ATTR: [],
      }).trim();
      this.$emit("add-comment", {
        author: cleanAuthor || "Читатель",
        text: cleanText || rawText,
      });
      this.draft = "";
    },
  },
};
</script>

<style scoped>
.folio-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  background: #e7e5e4;
  flex: none;
}

.folio-ready {
  color: var(--folio-green);
  font-weight: 600;
}

.folio-comment-text {
  overflow-wrap: anywhere;
}
</style>
