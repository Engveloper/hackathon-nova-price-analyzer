# Price Analyzer API

An Express.js API that uses LangChain and OpenAI to analyze animal lot price histories and provide suggested prices.

## Features

- 🚀 **Express.js REST API** with comprehensive middleware
- 🤖 **LangChain Integration** for AI-powered price analysis
- 🔒 **Security** with helmet, CORS, and rate limiting
- ✅ **Input Validation** using Joi schema validation
- 📊 **Price Analysis** with trend calculation and statistics
- 🏥 **Health Checks** for monitoring service status
- 📝 **Comprehensive Logging** and error handling

## Quick Start

### Prerequisites

- Node.js (v16 or higher)
- OpenAI API key

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd price-analyzer
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp env.example .env
   ```

   Edit `.env` and add your OpenAI API key:

   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   ```

4. **Start the server**

   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

The server will start on `http://localhost:3000`

## API Endpoints

### POST `/api/analyze-prices`

Analyze price histories and return suggested prices.

**Request Body:**

```json
{
  "price_histories": [
    {
      "batch_id": "B001",
      "animal_type": "cattle",
      "price_history": [
        {
          "date": "2025-07-01",
          "price": 1200.5
        },
        {
          "date": "2025-07-15",
          "price": 1250.75
        },
        {
          "date": "2025-08-01",
          "price": 1300.0
        }
      ]
    },
    {
      "batch_id": "B002",
      "animal_type": "pig",
      "price_history": [
        {
          "date": "2025-06-01",
          "price": 800.0
        },
        {
          "date": "2025-07-01",
          "price": 850.0
        }
      ]
    }
  ]
}
```

**Response:**

```json
{
  "suggested_prices": [
    {
      "batch_id": "B001",
      "suggested_price": 1280.42
    },
    {
      "batch_id": "B002",
      "suggested_price": 830.0
    }
  ]
}
```

### GET `/health`

Check overall API health.

**Response:**

```json
{
  "status": "OK",
  "timestamp": "2025-01-08T10:30:00Z",
  "uptime": 123.456
}
```

### GET `/api/status`

Get detailed API status and service configuration.

**Response:**

```json
{
  "status": "operational",
  "version": "1.0.0",
  "timestamp": "2025-01-08T10:30:00Z",
  "services": {
    "langchain": "initialized",
    "openai": "configured"
  },
  "environment": "development"
}
```

### GET `/api/health/langchain`

Test LangChain service connectivity.

**Response:**

```json
{
  "status": "healthy",
  "message": "LangChain service is working",
  "timestamp": "2025-01-08T10:30:00Z"
}
```

## Configuration

### Environment Variables

| Variable                  | Description             | Default           |
| ------------------------- | ----------------------- | ----------------- |
| `PORT`                    | Server port             | `3000`            |
| `NODE_ENV`                | Environment             | `development`     |
| `OPENAI_API_KEY`          | OpenAI API key          | Required          |
| `RATE_LIMIT_WINDOW_MS`    | Rate limit window       | `900000` (15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | `100`             |
| `LOG_LEVEL`               | Logging level           | `info`            |

### Supported Animal Types

- `cattle`
- `pig`
- `sheep`
- `goat`
- `chicken`
- `turkey`

## Error Handling

The API returns appropriate HTTP status codes and error messages:

- `400` - Validation errors
- `429` - Rate limit exceeded
- `500` - Internal server errors
- `503` - Service unavailable

## Development

### Running Tests

```bash
npm test
```

### Development Mode

```bash
npm run dev
```

### Production Build

```bash
npm start
```

## Project Structure

```
price-analyzer/
├── src/
│   ├── controllers/
│   │   └── priceController.js      # API route handlers
│   ├── services/
│   │   └── langchainService.js     # LangChain integration
│   ├── middleware/
│   │   ├── validation.js           # Request validation
│   │   └── errorHandler.js         # Error handling
│   ├── utils/
│   │   └── priceUtils.js           # Price analysis utilities
│   └── app.js                      # Main application
├── env.example                     # Environment variables template
├── package.json                    # Dependencies and scripts
└── README.md                       # This file
```

## Security Features

- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing
- **Rate Limiting**: Request throttling
- **Input Validation**: Schema-based validation
- **Error Handling**: Secure error responses

## Performance Features

- **Compression**: Response compression
- **Request Logging**: Morgan logging
- **Caching**: Response caching (can be extended)
- **Concurrent Processing**: Async/await patterns

## Monitoring

The API includes several health check endpoints for monitoring:

- `/health` - Basic health check
- `/api/status` - Detailed service status
- `/api/health/langchain` - LangChain connectivity

## Troubleshooting

### Common Issues

1. **LangChain service not initialized**

   - Check your OpenAI API key in `.env`
   - Verify the API key is valid and has sufficient credits

2. **Rate limiting**

   - The API limits requests to 100 per 15 minutes per IP
   - Adjust limits in `.env` if needed

3. **Validation errors**
   - Ensure dates are in YYYY-MM-DD format
   - Prices must be positive numbers
   - Animal types must be from the supported list

### Logs

Check the console output for detailed error messages and request logs.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.
