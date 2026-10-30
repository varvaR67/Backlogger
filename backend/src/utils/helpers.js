// backend/src/utils/helpers.js

/**
 * Normalizes title for search and duplicate comparisons:
 * lowercases and strips non-alphanumeric characters (supports Latin and Ukrainian/Cyrillic).
 * @param {string} str
 * @returns {string}
 */
const normalizeTitle = (str) =>
  typeof str === 'string' ? str.toLowerCase().replace(/[^a-z0-9а-яіїєґ]/gi, '') : '';

module.exports = {
  normalizeTitle,
};

