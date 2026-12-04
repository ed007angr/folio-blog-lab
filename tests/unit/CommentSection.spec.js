import { mount } from "@vue/test-utils";
import CommentSection from "../../src/components/CommentSection.vue";

describe("CommentSection.vue", () => {
  it("renders empty state and disables submit button initially", () => {
    const wrapper = mount(CommentSection, {
      props: {
        comments: [],
      },
    });

    expect(wrapper.text()).toContain("Пока нет комментариев");
    expect(wrapper.find("#comment-hint").text()).toBe("Введите текст, чтобы отправить");
    expect(wrapper.find('button[type="submit"]').attributes("disabled")).toBeDefined();
  });

  it("renders existing comments with author, text, and formatted date", () => {
    const wrapper = mount(CommentSection, {
      props: {
        comments: [
          {
            _id: "c1",
            author: "Анна Волкова",
            text: "Отличная заметка!",
            createdAt: new Date().toISOString(),
          },
        ],
      },
    });

    const items = wrapper.findAll("ul li");
    expect(items).toHaveLength(1);
    expect(items[0].text()).toContain("Анна Волкова");
    expect(items[0].text()).toContain("Отличная заметка!");
    expect(items[0].text()).toContain("just now");
  });

  it("keeps submit disabled on whitespace and emits add-comment with author and text on valid submit", async () => {
    const wrapper = mount(CommentSection, {
      props: {
        comments: [],
      },
    });

    const authorInput = wrapper.find("#comment-author");
    const textarea = wrapper.find("#comment-text");
    const submitButton = wrapper.find('button[type="submit"]');

    await textarea.setValue("   ");
    expect(submitButton.attributes("disabled")).toBeDefined();
    expect(wrapper.find("#comment-hint").text()).toBe("Введите текст, чтобы отправить");

    await wrapper.find("form").trigger("submit");
    expect(wrapper.emitted("add-comment")).toBeUndefined();

    await authorInput.setValue("Иван Петров");
    await textarea.setValue("Полезный разбор");

    expect(submitButton.attributes("disabled")).toBeUndefined();
    expect(wrapper.find("#comment-hint").text()).toBe("Можно отправить");

    await wrapper.find("form").trigger("submit");

    expect(wrapper.emitted("add-comment")).toEqual([
      [{ author: "Иван Петров", text: "Полезный разбор" }],
    ]);
    expect(textarea.element.value).toBe("");
  });

  it('defaults author to "Читатель" when author field is left blank', async () => {
    const wrapper = mount(CommentSection, {
      props: {
        comments: [],
      },
    });

    await wrapper.find("#comment-text").setValue("Спасибо за статью");
    await wrapper.find("form").trigger("submit");

    expect(wrapper.emitted("add-comment")).toEqual([
      [{ author: "Читатель", text: "Спасибо за статью" }],
    ]);
  });

  it("shows submitting status and disables submit while submitting is true", () => {
    const wrapper = mount(CommentSection, {
      props: {
        comments: [],
        submitting: true,
      },
    });

    expect(wrapper.find("#comment-hint").text()).toBe("Отправка комментария…");
    expect(wrapper.find('button[type="submit"]').attributes("disabled")).toBeDefined();
  });
});
