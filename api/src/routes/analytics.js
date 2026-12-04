const express = require('express');
const { getTopArticles } = require('../controllers/analyticsController');

const router = express.Router();

router.get('/top-articles', getTopArticles);

module.exports = router;
