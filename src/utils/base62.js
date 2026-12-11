const ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const BASE = ALPHABET.length; // 62

// Add an offset so short codes start at 5-6 characters instead of "1" or "2"
const OFFSET = 10000000;

function encodeBase62(num) {
  let value = Number(num) + OFFSET;
  let encoded = '';

  while (value > 0) {
    encoded = ALPHABET[value % BASE] + encoded;
    value = Math.floor(value / BASE);
  }

  return encoded;
}

module.exports = { encodeBase62 };