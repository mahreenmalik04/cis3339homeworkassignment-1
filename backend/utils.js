// Mongoose's isValidObjectId() accepts any 12-character string, so use a strict check.
function isId(value) {
  return typeof value === 'string' && /^[a-f\d]{24}$/i.test(value);
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { isId, escapeRegex };
