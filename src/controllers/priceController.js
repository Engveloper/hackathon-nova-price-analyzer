const express = require("express");
const { validateAnalyzePrices } = require("../middleware/validation");
const LangChainService = require("../services/langchainService");
const { validateAndSortPriceHistory } = require("../utils/priceUtils");

const router = express.Router();
let langChainService;

// Initialize LangChain service
try {
  langChainService = new LangChainService();
} catch (error) {
  console.error("Failed to initialize LangChain service:", error.message);
}

/**
 * POST /api/analyze-prices
 * Analyze price histories and return suggested prices
 */
router.post(
  "/analyze-prices",
  validateAnalyzePrices,
  async (req, res, next) => {
    try {
      // Check if LangChain service is available
      if (!langChainService) {
        return res.status(503).json({
          error: "Price analysis service unavailable",
          message: "LangChain service is not properly configured",
        });
      }

      const { price_histories } = req.validatedData;

      // Process and validate each price history
      const processedHistories = price_histories.map((batch) => ({
        ...batch,
        price_history: validateAndSortPriceHistory(batch.price_history),
      }));

      // Get suggested prices from LangChain
      const suggestedPrices = await langChainService.analyzePrices(
        processedHistories
      );

      // Format response
      const response = {
        suggested_prices: price_histories.map((batch, index) => ({
          batch_id: batch.batch_id,
          suggested_price: suggestedPrices[index],
        })),
      };

      res.status(200).json(response);
    } catch (error) {
      console.error("Price analysis error:", error);
      next(error);
    }
  }
);

/**
 * GET /api/health/langchain
 * Test LangChain service connectivity
 */
router.get("/health/langchain", async (req, res) => {
  try {
    if (!langChainService) {
      return res.status(503).json({
        status: "unavailable",
        message: "LangChain service not initialized",
      });
    }

    const isConnected = await langChainService.testConnection();

    res.status(200).json({
      status: isConnected ? "healthy" : "unhealthy",
      message: isConnected
        ? "LangChain service is working"
        : "LangChain service is not responding",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("LangChain health check error:", error);
    res.status(503).json({
      status: "unhealthy",
      message: "LangChain service health check failed",
      error: error.message,
    });
  }
});

/**
 * GET /api/status
 * Get API status and configuration
 */
router.get("/status", (req, res) => {
  res.status(200).json({
    status: "operational",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
    services: {
      langchain: langChainService ? "initialized" : "not_initialized",
      openai: process.env.OPENAI_API_KEY ? "configured" : "not_configured",
    },
    environment: process.env.NODE_ENV || "development",
  });
});

module.exports = router;
