/**
 * Calculate basic statistics for a price history
 * @param {Array} priceHistory - Array of price entries with date and price
 * @returns {Object} Statistics object
 */
const calculatePriceStatistics = (priceHistory) => {
  if (!priceHistory || priceHistory.length === 0) {
    return null;
  }

  const prices = priceHistory.map((entry) => entry.price);
  const sortedPrices = [...prices].sort((a, b) => a - b);

  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const average = prices.reduce((sum, price) => sum + price, 0) / prices.length;
  const median =
    sortedPrices.length % 2 === 0
      ? (sortedPrices[sortedPrices.length / 2 - 1] +
          sortedPrices[sortedPrices.length / 2]) /
        2
      : sortedPrices[Math.floor(sortedPrices.length / 2)];

  // Calculate trend (simple linear regression)
  const n = priceHistory.length;
  const xValues = Array.from({ length: n }, (_, i) => i);
  const yValues = prices;

  const sumX = xValues.reduce((sum, x) => sum + x, 0);
  const sumY = yValues.reduce((sum, y) => sum + y, 0);
  const sumXY = xValues.reduce((sum, x, i) => sum + x * yValues[i], 0);
  const sumXX = xValues.reduce((sum, x) => sum + x * x, 0);

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const trend = slope > 0 ? "upward" : slope < 0 ? "downward" : "stable";

  // Calculate volatility (standard deviation)
  const variance =
    prices.reduce((sum, price) => sum + Math.pow(price - average, 2), 0) /
    prices.length;
  const volatility = Math.sqrt(variance);

  // Calculate percentage change
  const firstPrice = prices[0];
  const lastPrice = prices[prices.length - 1];
  const percentageChange = ((lastPrice - firstPrice) / firstPrice) * 100;

  return {
    min,
    max,
    average,
    median,
    trend,
    slope,
    volatility,
    percentageChange,
    dataPoints: n,
  };
};

/**
 * Format price history for LangChain consumption
 * @param {Array} priceHistories - Array of price history objects
 * @returns {String} Formatted string for LangChain
 */
const formatForLangChain = (priceHistories) => {
  return priceHistories
    .map((batch) => {
      const stats = calculatePriceStatistics(batch.price_history);
      const priceHistoryText = batch.price_history
        .map((entry) => `${entry.date}: $${entry.price}`)
        .join(", ");

      return `Batch ${batch.batch_id} (${batch.animal_type}):
Price History: ${priceHistoryText}
Statistics: ${
        stats
          ? `Min: $${stats.min}, Max: $${
              stats.max
            }, Average: $${stats.average.toFixed(2)}, Trend: ${
              stats.trend
            }, Change: ${stats.percentageChange.toFixed(2)}%`
          : "Insufficient data"
      }`;
    })
    .join("\n\n");
};

/**
 * Extract price numbers from LangChain response
 * @param {String} response - Raw response from LangChain
 * @returns {Array} Array of price numbers
 */
const extractPricesFromResponse = (response) => {
  // Try to extract numbers that look like prices
  const priceRegex = /\$?\d+\.?\d*/g;
  const matches = response.match(priceRegex);

  if (!matches) {
    throw new Error("No price numbers found in response");
  }

  // Convert to numbers and filter out unreasonable values
  const prices = matches
    .map((match) => parseFloat(match.replace("$", "")))
    .filter((price) => !isNaN(price) && price > 0 && price < 10000); // Reasonable price range

  return prices;
};

/**
 * Validate and sort price history by date
 * @param {Array} priceHistory - Array of price entries
 * @returns {Array} Sorted price history
 */
const validateAndSortPriceHistory = (priceHistory) => {
  if (!Array.isArray(priceHistory)) {
    throw new Error("Price history must be an array");
  }

  // Sort by date
  const sorted = [...priceHistory].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );

  // Validate dates are sequential
  for (let i = 1; i < sorted.length; i++) {
    const prevDate = new Date(sorted[i - 1].date);
    const currDate = new Date(sorted[i].date);
    if (currDate <= prevDate) {
      throw new Error("Price history dates must be in ascending order");
    }
  }

  return sorted;
};

module.exports = {
  calculatePriceStatistics,
  formatForLangChain,
  extractPricesFromResponse,
  validateAndSortPriceHistory,
};
