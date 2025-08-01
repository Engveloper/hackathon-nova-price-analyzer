const axios = require("axios");

// Example usage of the Price Analyzer API
async function exampleUsage() {
  const API_BASE_URL = "http://localhost:3000";

  // Sample request data
  const requestData = {
    price_histories: [
      {
        batch_id: "B001",
        animal_type: "cattle",
        price_history: [
          {
            date: "2025-07-01",
            price: 1200.5,
          },
          {
            date: "2025-07-15",
            price: 1250.75,
          },
          {
            date: "2025-08-01",
            price: 1300.0,
          },
        ],
      },
      {
        batch_id: "B002",
        animal_type: "pig",
        price_history: [
          {
            date: "2025-06-01",
            price: 800.0,
          },
          {
            date: "2025-07-01",
            price: 850.0,
          },
        ],
      },
    ],
  };

  try {
    console.log("🚀 Testing Price Analyzer API...\n");

    // Test health endpoint
    console.log("1. Testing health endpoint...");
    const healthResponse = await axios.get(`${API_BASE_URL}/health`);
    console.log("✅ Health check passed:", healthResponse.data);

    // Test status endpoint
    console.log("\n2. Testing status endpoint...");
    const statusResponse = await axios.get(`${API_BASE_URL}/api/status`);
    console.log("✅ Status check passed:", statusResponse.data);

    // Test price analysis endpoint
    console.log("\n3. Testing price analysis endpoint...");
    console.log("📊 Request data:", JSON.stringify(requestData, null, 2));

    const analysisResponse = await axios.post(
      `${API_BASE_URL}/api/analyze-prices`,
      requestData,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    console.log(
      "✅ Analysis response:",
      JSON.stringify(analysisResponse.data, null, 2)
    );
  } catch (error) {
    if (error.response) {
      console.error("❌ API Error:", {
        status: error.response.status,
        data: error.response.data,
      });
    } else {
      console.error("❌ Network Error:", error.message);
    }
  }
}

// Run the example
if (require.main === module) {
  exampleUsage();
}

module.exports = { exampleUsage };
