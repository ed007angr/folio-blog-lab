async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const data = await response.json();
      if (data && data.message) {
        message = data.message;
      }
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(message);
  }

  return response.json();
}

export function fetchArticles() {
  return requestJson("/api/articles");
}

export function fetchArticle(id) {
  return requestJson(`/api/articles/${encodeURIComponent(id)}`);
}

export function likeArticle(id) {
  return requestJson(`/api/articles/${encodeURIComponent(id)}/like`, {
    method: "POST",
  });
}

export function addArticleComment(id, payload) {
  return requestJson(`/api/articles/${encodeURIComponent(id)}/comments`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchTopArticles(limit = 10) {
  return requestJson(`/api/analytics/top-articles?limit=${encodeURIComponent(limit)}`);
}
