import { test, expect } from "@playwright/test";

test.describe("Комментирование статьи", () => {
  test("переход к статье, отправка комментария через замокированный API и отображение в списке", async ({
    page,
  }) => {
    const articleId = "674f00000000000000000101";
    let currentArticle = {
      _id: articleId,
      title: "Утренние страницы в эпоху шума",
      excerpt: "Как короткая письменная практика помогает структурировать мысли.",
      content:
        "Первый абзац тестовой статьи о письменных практиках.\n\nВторой абзац о важности регулярности и внимания.",
      author: "Анна Волкова",
      readTime: "5 мин",
      publishedAt: new Date(Date.now() - 2 * 60 * 60_000).toISOString(),
      image: "/images/article-morning.jpg",
      imageAlt: "Тетрадь и кофе на деревянном столе",
      likes: 42,
      rating: 4.8,
      views: 320,
      comments: [
        {
          _id: "c-initial-1",
          author: "Кирилл",
          text: "Полезная практика перед началом рабочего дня.",
          createdAt: new Date(Date.now() - 60 * 60_000).toISOString(),
        },
      ],
    };

    await page.route("**/api/**", async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      const method = request.method();

      if (method === "GET" && url.pathname === "/api/articles") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify([currentArticle]),
        });
        return;
      }

      if (method === "GET" && url.pathname === `/api/articles/${articleId}`) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(currentArticle),
        });
        return;
      }

      if (
        method === "POST" &&
        url.pathname === `/api/articles/${articleId}/comments`
      ) {
        const body = request.postDataJSON();
        const newComment = {
          _id: "c-e2e-1",
          author: (body?.author || "").trim() || "Читатель",
          text: body.text,
          createdAt: new Date().toISOString(),
        };
        currentArticle = {
          ...currentArticle,
          comments: [...currentArticle.comments, newComment],
        };
        await route.fulfill({
          status: 201,
          contentType: "application/json",
          body: JSON.stringify({
            comment: newComment,
            comments: currentArticle.comments,
          }),
        });
        return;
      }

      await route.fulfill({
        status: 404,
        contentType: "application/json",
        body: JSON.stringify({ message: "Not mocked" }),
      });
    });

    await page.goto("/");

    const articleLink = page.getByRole("link", {
      name: currentArticle.title,
      exact: true,
    });
    await expect(articleLink).toBeVisible();
    await articleLink.click();

    await expect(page).toHaveURL(new RegExp(`/articles/${articleId}$`));
    await expect(
      page.getByRole("heading", { level: 1, name: currentArticle.title })
    ).toBeVisible();

    const authorInput = page.getByLabel("Имя (необязательно)");
    const commentTextarea = page.getByLabel("Ваш комментарий");
    const submitButton = page.getByRole("button", { name: "Отправить" });

    await expect(submitButton).toBeDisabled();

    await authorInput.fill("Елена Смирнова");
    await commentTextarea.fill("Отличная статья, комментарий добавлен в E2E-тесте!");

    await expect(submitButton).toBeEnabled();
    await expect(page.locator("#comment-hint")).toHaveText("Можно отправить");

    const [postResponse] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes(`/api/articles/${articleId}/comments`) &&
          res.request().method() === "POST"
      ),
      submitButton.click(),
    ]);

    expect(postResponse.status()).toBe(201);
    expect(postResponse.request().postDataJSON()).toEqual({
      author: "Елена Смирнова",
      text: "Отличная статья, комментарий добавлен в E2E-тесте!",
    });

    await expect(commentTextarea).toHaveValue("");
    await expect(submitButton).toBeDisabled();

    const commentsList = page.locator("#comments ul");
    await expect(commentsList).toContainText("Кирилл");
    await expect(commentsList).toContainText("Елена Смирнова");
    await expect(commentsList).toContainText(
      "Отличная статья, комментарий добавлен в E2E-тесте!"
    );
  });
});
