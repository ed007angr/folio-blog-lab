const Article = require('../models/Article');

async function getTopArticles(req, res) {
  try {
    const rawLimit = Number.parseInt(req.query.limit, 10);
    const limit = Number.isFinite(rawLimit)
      ? Math.min(Math.max(rawLimit, 1), 50)
      : 10;

    const [facetResult] = await Article.aggregate([
      {
        $facet: {
          items: [
            {
              $addFields: {
                commentsCount: { $size: { $ifNull: ['$comments', []] } },
              },
            },
            { $sort: { likes: -1, rating: -1, createdAt: -1 } },
            { $limit: limit },
            {
              $project: {
                _id: 1,
                title: 1,
                author: 1,
                likes: { $ifNull: ['$likes', 0] },
                rating: { $ifNull: ['$rating', 0] },
                views: { $ifNull: ['$views', 0] },
                commentsCount: 1,
                publishedAt: { $ifNull: ['$publishedAt', '$createdAt'] },
              },
            },
          ],
          summary: [
            {
              $group: {
                _id: null,
                totalArticles: { $sum: 1 },
                totalLikes: { $sum: { $ifNull: ['$likes', 0] } },
                avgRating: { $avg: { $ifNull: ['$rating', 0] } },
              },
            },
            {
              $project: {
                _id: 0,
                totalArticles: 1,
                totalLikes: 1,
                avgRating: { $round: ['$avgRating', 2] },
              },
            },
          ],
        },
      },
    ]);

    const items = facetResult?.items ?? [];
    const summary = facetResult?.summary?.[0] ?? {
      totalArticles: 0,
      totalLikes: 0,
      avgRating: 0,
    };

    return res.status(200).json({
      metric: 'likes',
      items,
      summary,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Ошибка сервера' });
  }
}

module.exports = {
  getTopArticles,
};
