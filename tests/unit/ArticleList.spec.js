import { flushPromises, mount, RouterLinkStub } from "@vue/test-utils";
import ArticleList from "../../src/components/ArticleList.vue";
import { fetchArticles, likeArticle } from "../../src/services/api.js";

jest.mock("../../src/services/api.js", () => ({
  fetchArticles: jest.fn(),
  likeArticle: jest.fn(),
}));

describe("ArticleList.vue", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  function mountList() {
    return mount(ArticleList, {
      global: {
        stubs: {
          RouterLink: RouterLinkStub,
        },
      },
    });
  }

  it("does not render seed cards while pending and renders clean empty state on []", async () => {
    let resolveFetch;
    fetchArticles.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        })
    );

    const wrapper = mountList();
    expect(wrapper.findAll("article")).toHaveLength(0);
    expect(wrapper.find('[role="status"]').text()).toContain("Загрузка публикаций");

    resolveFetch([]);
    await flushPromises();

    expect(wrapper.findAll("article")).toHaveLength(0);
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    expect(wrapper.text()).toContain("Публикаций пока нет.");
  });

  it("falls back to static seed articles when fetchArticles fails", async () => {
    fetchArticles.mockRejectedValueOnce(new Error("Network error"));

    const wrapper = mountList();
    await flushPromises();

    expect(wrapper.findAll("article").length).toBeGreaterThan(0);
  });

  it("reports like error without false confirmation when likeArticle fails", async () => {
    fetchArticles.mockResolvedValueOnce([
      {
        _id: "art-1",
        title: "Тестовая статья",
        excerpt: "Краткое описание",
        author: "Автор",
        readTime: "3 мин",
        publishedAt: new Date().toISOString(),
        likes: 5,
        comments: [],
      },
    ]);
    likeArticle.mockRejectedValueOnce(new Error("500"));

    const wrapper = mountList();
    await flushPromises();

    await wrapper.find("article button[aria-pressed]").trigger("click");
    await flushPromises();

    expect(likeArticle).toHaveBeenCalledWith("art-1");
    expect(wrapper.find('[role="status"]').text()).toBe("Не удалось сохранить лайк");
    expect(wrapper.find('[role="status"]').text()).not.toContain("Последняя реакция");
  });
});
