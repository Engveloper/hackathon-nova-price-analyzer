const request = require("supertest");
const app = require("../src/app");

describe("Price Analyzer API", () => {
  describe("GET /health", () => {
    it("should return health status", async () => {
      const response = await request(app).get("/health");

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("status", "OK");
      expect(response.body).toHaveProperty("timestamp");
      expect(response.body).toHaveProperty("uptime");
    });
  });

  describe("GET /api/status", () => {
    it("should return API status", async () => {
      const response = await request(app).get("/api/status");

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("status");
      expect(response.body).toHaveProperty("version");
      expect(response.body).toHaveProperty("services");
    });
  });

  describe("POST /api/analyze-prices", () => {
    const validRequest = {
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
      ],
    };

    it("should validate request structure", async () => {
      const response = await request(app)
        .post("/api/analyze-prices")
        .send(validRequest);

      // This will likely fail without OpenAI API key, but should validate the request structure
      expect(response.status).not.toBe(400);
    });

    it("should reject invalid request", async () => {
      const invalidRequest = {
        price_histories: [
          {
            batch_id: "B001",
            animal_type: "invalid_type",
            price_history: [],
          },
        ],
      };

      const response = await request(app)
        .post("/api/analyze-prices")
        .send(invalidRequest);

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty("error", "Validation failed");
    });

    it("should reject missing required fields", async () => {
      const invalidRequest = {
        price_histories: [
          {
            batch_id: "B001",
            // Missing animal_type and price_history
          },
        ],
      };

      const response = await request(app)
        .post("/api/analyze-prices")
        .send(invalidRequest);

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty("error", "Validation failed");
    });
  });

  describe("404 handler", () => {
    it("should return 404 for unknown endpoints", async () => {
      const response = await request(app).get("/unknown-endpoint");

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty("error", "Endpoint not found");
    });
  });
});
