const { ChatOpenAI } = require("@langchain/openai");
const { HumanMessage } = require("@langchain/core/messages");
const {
  formatForLangChain,
  extractPricesFromResponse,
} = require("../utils/priceUtils");

class LangChainService {
  constructor() {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error("OPENAI_API_KEY environment variable is required");
    }

    this.llm = new ChatOpenAI({
      openAIApiKey: process.env.OPENAI_API_KEY,
      modelName: "gpt-3.5-turbo",
      temperature: 0.1, // Low temperature for more consistent results
      maxTokens: 1000,
    });
  }

  /**
   * Analyze price histories and get suggested prices
   * @param {Array} priceHistories - Array of price history objects
   * @returns {Promise<Array>} Array of suggested prices
   */
  async analyzePrices(priceHistories) {
    try {
      // Format the data for LangChain
      const formattedData = formatForLangChain(priceHistories);

      // Create the prompt
      const prompt = this.createAnalysisPrompt(
        formattedData,
        priceHistories.length
      );

      // Send to OpenAI
      const response = await this.llm.invoke([new HumanMessage(prompt)]);

      // Extract prices from response
      const suggestedPrices = extractPricesFromResponse(response.content);

      // Validate we got the right number of prices
      if (suggestedPrices.length !== priceHistories.length) {
        throw new Error(
          `Expected ${priceHistories.length} prices but got ${suggestedPrices.length}`
        );
      }

      return suggestedPrices;
    } catch (error) {
      console.error("LangChain analysis error:", error);
      throw new Error(`Price analysis failed: ${error.message}`);
    }
  }

  /**
   * Create the analysis prompt for LangChain
   * @param {String} formattedData - Formatted price history data
   * @param {Number} expectedCount - Expected number of prices to return
   * @returns {String} The complete prompt
   */
  createAnalysisPrompt(formattedData, expectedCount) {
    return `You are an expert agricultural economist specializing in animal lot pricing. Your task is to analyze price histories and suggest appropriate prices for animal lots.

IMPORTANT: You must return ONLY the suggested prices as numbers, one per line, in the same order as the batches provided. Do not include any explanations, text, or formatting.

Here are the price histories to analyze:

${formattedData}

Instructions:
1. Analyze each batch's price history, considering trends, seasonality, and market factors
2. Consider the animal type (cattle, pig, etc.) and typical market behavior
3. Account for price volatility and recent trends
4. Return exactly ${expectedCount} price numbers, one per line
5. Each price should be a reasonable number (typically between $100-$5000)
6. Format as simple numbers (e.g., 1280.42, 830.00)

Example output format:
1280.42
830.00

Return only the price numbers:`;
  }

  /**
   * Test the LangChain connection
   * @returns {Promise<Boolean>} True if connection is working
   */
  async testConnection() {
    try {
      const response = await this.llm.invoke([
        new HumanMessage('Respond with "OK" if you can read this message.'),
      ]);
      return response.content.includes("OK");
    } catch (error) {
      console.error("LangChain connection test failed:", error);
      return false;
    }
  }
}

module.exports = LangChainService;
