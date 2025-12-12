function generateRandomPrice(prevPrice = 100) {
  const change = (Math.random() - 0.5) * 2; // -1 to 1
  const newPrice = prevPrice + change;
  return Number(newPrice.toFixed(2));
}

module.exports = { generateRandomPrice };
