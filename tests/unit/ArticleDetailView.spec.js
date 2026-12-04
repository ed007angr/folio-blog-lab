import { flushPromises, mount, RouterLinkStub } from "@vue/test-utils";
import ArticleDetailView from "../../src/views/ArticleDetailView.vue";
import {
  addArticleComment,
  fetchArticle,
  likeArticle,
} from "../../src/services/api.js";

jest.mock("../../src/services/api.js", () => ({
  fetchArticle: jest.fn(),
  addArticleComment: jest.fn(),
  likeArticle: jest.fn(),
}));

describe("ArticleDetailView.vue", () => {
  const sampleArticle = {
    _id: "art-42",
    title: "Тестовая публикация",
    content: "Первый абзац статьи.\n\nВторой абзац статьи.",
    author: "Анна Волкова",
    readTime: "4 мин",
    publishedAt: new Date(Date.now() - 2 * 60 * 60_000).toISOString(),
    image: "/images/article-morning.jpg",
    imageAlt: "Стол редакции",
    likes: 15,
    rating: 4.8,
    views: 210,
    comments: [
      {
        _id: "c1",
        author: "Кирилл",
        text: "Первый отклик",
        createdAt: new Date(Date.now() - 60 * 60_000).toISOString(),
      },
    ],
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  function mountView(routeId = "art-42") {
    return mount(ArticleDetailView, {
      global: {
        stubs: {
          RouterLink: RouterLinkStub,
        },
        mocks: {
          $route: {
            params: { id: routeId },
          },
        },
      },
    });
  }

  it("loads article via fetchArticle and renders title, author, date, and comments", async () => {
    fetchArticle.mockResolvedValueOnce(sampleArticle);

    const wrapper = mountView("art-42");
    await flushPromises();

    expect(fetchArticle).toHaveBeenCalledWith("art-42");
    expect(wrapper.find("h1").text()).toBe("Тестовая публикация");
    expect(wrapper.text()).toContain("Анна Волкова");
    expect(wrapper.text()).toContain("2 hours ago");
    expect(wrapper.find("#comments ul").text()).toContain("Первый отклик");
  });

  it("calls addArticleComment and updates comment list on submission", async () => {
    const addedComment = {
      _id: "c2",
      author: "Мария",
      text: "Отличный материал",
      createdAt: new Date().toISOString(),
    };
    fetchArticle.mockResolvedValueOnce(sampleArticle);
    addArticleComment.mockResolvedValueOnce({
      comment: addedComment,
      comments: [...sampleArticle.comments, addedComment],
    });

    const wrapper = mountView("art-42");
    await flushPromises();

    await wrapper.find("#comment-author").setValue("Мария");
    await wrapper.find("#comment-text").setValue("Отличный материал");
    await wrapper.find("#comments form").trigger("submit");
    await flushPromises();

    expect(addArticleComment).toHaveBeenCalledWith("art-42", {
      author: "Мария",
      text: "Отличный материал",
    });
    const listText = wrapper.find("#comments ul").text();
    expect(listText).toContain("Мария");
    expect(listText).toContain("Отличный материал");
  });

  it("calls likeArticle when LikeButton is clicked and displays status", async () => {
    fetchArticle.mockResolvedValueOnce(sampleArticle);
    likeArticle.mockResolvedValueOnce({ _id: "art-42", likes: 16 });

    const wrapper = mountView("art-42");
    await flushPromises();

    await wrapper.find("article button").trigger("click");
    await flushPromises();

    expect(likeArticle).toHaveBeenCalledWith("art-42");
    expect(wrapper.find('[role="status"]').text()).toBe("Лайк учтён");
    expect(wrapper.find("article button").text()).toContain("Like 16");
  });

  it("renders alert error state for non-seed IDs when fetchArticle fails", async () => {
    fetchArticle.mockRejectedValueOnce(new Error("Статья не найдена"));

    const wrapper = mountView("non-existent-id");
    await flushPromises();

    expect(fetchArticle).toHaveBeenCalledWith("non-existent-id");
    expect(wrapper.findAll("h1")).toHaveLength(1);
    const alert = wrapper.find('[role="alert"]');
    expect(alert.exists()).toBe(true);
    expect(alert.text()).toContain("Статья не найдена");
  });

  it("renders a single h1 while fetchArticle is still pending", () => {
    fetchArticle.mockImplementationOnce(() => new Promise(() => {}));

    const wrapper = mountView("art-42");

    expect(wrapper.findAll("h1")).toHaveLength(1);
    expect(wrapper.find('[role="status"]').text()).toContain("Загрузка статьи");
  });

  it("displays non-throwing error status when likeArticle rejects", async () => {
    fetchArticle.mockResolvedValueOnce(sampleArticle);
    likeArticle.mockRejectedValueOnce(new Error("Server error"));

    const wrapper = mountView("art-42");
    await flushPromises();

    await wrapper.find("article button").trigger("click");
    await flushPromises();

    expect(likeArticle).toHaveBeenCalledWith("art-42");
    expect(wrapper.find('[role="status"]').text()).toBe("Не удалось сохранить лайк");
  });
});
