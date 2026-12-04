const mongoose = require('mongoose');
const Article = require('../models/Article');
const { sanitizePlainText } = require('../utils/sanitize');

const OPTIONAL_CREATE_FIELDS = [
  'excerpt',
  'image',
  'imageAlt',
  'readTime',
  'publishedAt',
  'likes',
  'rating',
  'views',
  'comments',
];

const UPDATABLE_FIELDS = [
  'title',
  'content',
  'author',
  'excerpt',
  'image',
  'imageAlt',
  'readTime',
  'publishedAt',
  'rating',
  'views',
];

function isValidId(id) {
  return (
    typeof id === 'string' &&
    /^[0-9a-fA-F]{24}$/.test(id) &&
    mongoose.Types.ObjectId.isValid(id)
  );
}

function sendError(res, error) {
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: error.message });
  }
  return res.status(500).json({ message: 'Ошибка сервера' });
}

async function getArticles(_req, res) {
  try {
    const articles = await Article.find().sort({ publishedAt: -1, createdAt: -1 });
    res.status(200).json(articles);
  } catch (error) {
    sendError(res, error);
  }
}

async function getArticle(req, res) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'Некорректный идентификатор' });
    }
    const article = await Article.findById(req.params.id);
    if (!article) {
      return res.status(404).json({ message: 'Статья не найдена' });
    }
    res.status(200).json(article);
  } catch (error) {
    sendError(res, error);
  }
}

async function createArticle(req, res) {
  try {
    const body = req.body || {};
    const payload = {
      title: body.title,
      content: body.content,
      author: body.author,
    };
    for (const field of OPTIONAL_CREATE_FIELDS) {
      if (body[field] !== undefined) {
        payload[field] = body[field];
      }
    }
    const article = await Article.create(payload);
    res.status(201).json(article);
  } catch (error) {
    sendError(res, error);
  }
}

async function updateArticle(req, res) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'Некорректный идентификатор' });
    }
    const body = req.body || {};
    const updates = {};
    for (const field of UPDATABLE_FIELDS) {
      if (body[field] !== undefined) {
        updates[field] = body[field];
      }
    }
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'Нет полей для обновления' });
    }
    const article = await Article.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!article) {
      return res.status(404).json({ message: 'Статья не найдена' });
    }
    res.status(200).json(article);
  } catch (error) {
    sendError(res, error);
  }
}

async function deleteArticle(req, res) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'Некорректный идентификатор' });
    }
    const article = await Article.findByIdAndDelete(req.params.id);
    if (!article) {
      return res.status(404).json({ message: 'Статья не найдена' });
    }
    res.status(200).json({ message: 'Статья удалена', article });
  } catch (error) {
    sendError(res, error);
  }
}

async function likeArticle(req, res) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'Некорректный идентификатор' });
    }
    const article = await Article.findByIdAndUpdate(
      req.params.id,
      { $inc: { likes: 1 } },
      { new: true }
    );
    if (!article) {
      return res.status(404).json({ message: 'Статья не найдена' });
    }
    return res.status(200).json(article);
  } catch (error) {
    return sendError(res, error);
  }
}

async function addComment(req, res) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'Некорректный идентификатор' });
    }
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!rawText) {
      return res.status(400).json({ message: 'Текст комментария обязателен' });
    }
    const text = sanitizePlainText(rawText);
    if (!text) {
      return res.status(400).json({
        message: 'Текст комментария отклонён после очистки небезопасного HTML',
      });
    }
    const rawAuthor =
      typeof req.body?.author === 'string' ? req.body.author.trim() : '';
    const author = sanitizePlainText(rawAuthor) || 'Читатель';

    const newComment = {
      _id: new mongoose.Types.ObjectId(),
      author,
      text,
      createdAt: new Date(),
    };

    const article = await Article.findByIdAndUpdate(
      req.params.id,
      { $push: { comments: newComment } },
      { new: true, runValidators: true }
    );
    if (!article) {
      return res.status(404).json({ message: 'Статья не найдена' });
    }

    const comment =
      article.comments.id(newComment._id) ||
      article.comments[article.comments.length - 1];

    return res.status(201).json({
      comment,
      comments: article.comments,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

module.exports = {
  getArticles,
  getArticle,
  createArticle,
  updateArticle,
  deleteArticle,
  likeArticle,
  addComment,
};
