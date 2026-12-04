const sanitizeHtml = require('sanitize-html');

/**
 * Очищает пользовательскую строку от HTML-тегов и потенциально опасных XSS-конструкций.
 * @param {unknown} value
 * @returns {string}
 */
function sanitizePlainText(value) {
  if (typeof value !== 'string') {
    return '';
  }
  return sanitizeHtml(value, {
    allowedTags: [],
    allowedAttributes: {},
    disallowedTagsMode: 'discard',
  }).trim();
}

module.exports = {
  sanitizePlainText,
};
