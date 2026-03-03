# Server Architecture & Middleware Flow

## Overview

The Express server in `src/server.ts` implements the following middleware stack and request/response flow.

## Middleware Stack (Order Matters)

```
Request
   ↓
1. [JSON Parser] express.json()
   - Parses application/json bodies
   - Limit: 20MB
   - Converts to req.body object
   ↓
2. [Request Logger]
   - Logs method, path, timestamp
   - Continues to next middleware
   ↓
3. [Routes]
   - GET /health
   - POST /api/upload
   - Handler logic executes
   ↓
4. [Error Handler] (if route throws)
   - Catches errors from routes
   - Converts to standard error format
   - Logs error to console
   ↓
5. [404 Handler] (if route not found)
   - Matches unhandled requests
   - Returns 404 error
   ↓
Response
```

## Request Flow for Upload

```
POST /api/upload
   ↓
[JSON Parser] ← Parses { file: { name, size, buffer } }
   ↓
[Logger] ← Logs "POST /api/upload"
   ↓
[Route Handler]
   ├─ Validate request structure
   │  ├─ Check file exists
   │  ├─ Check name, size, buffer present
   │  └─ Return 400 if invalid
   │
   ├─ Execute UploadExcelUseCase
   │  ├─ FileValidator checks size ≤10MB
   │  ├─ FileValidator checks format .xlsx/.xls
   │  ├─ ExcelParser extracts tables & notes
   │  └─ Returns ExcelSheet or error
   │
   └─ Return Response
      ├─ Success: { success: true, data: {...} }
      └─ Failure: { error: { code, message, details } }
   ↓
Response (200 or 400)
```

## Error Handling Flow

```
Error Thrown
   ↓
[Route Handler catch block]
   ↓
[Error Handler Middleware]
   ├─ Check if error is DomainError
   │  ├─ Extract code and message
   │  └─ Format to error response
   │
   ├─ Check if error is Error
   │  └─ Format as UNKNOWN_ERROR
   │
   └─ Return 500 status
   ↓
[Logs error to console]
   ↓
Response with error JSON
```

## Response Formats

### Success Response (200)
```json
{
  "success": true,
  "data": {
    "sheetName": "Sheet1",
    "tables": [
      {
        "name": "Sheet1_Table1",
        "range": "A1:E10",
        "rows": [["H1", "H2"], ["V1", "V2"]]
      }
    ],
    "notes": [
      {
        "range": "A12:A20",
        "text": "Some note"
      }
    ]
  }
}
```

### Validation Error Response (400)
```json
{
  "error": {
    "code": "INVALID_REQUEST",
    "message": "Request must contain file with name, size, and buffer",
    "details": {}
  }
}
```

### File Size Error (400)
```json
{
  "error": {
    "code": "FILE_TOO_LARGE",
    "message": "File exceeds maximum size of 10MB",
    "details": {}
  }
}
```

### Format Error (400)
```json
{
  "error": {
    "code": "INVALID_EXCEL",
    "message": "File is not a valid Excel format",
    "details": {}
  }
}
```

### Parse Error (400)
```json
{
  "error": {
    "code": "PARSE_FAILED",
    "message": "Failed to parse Excel file: [details]",
    "details": {}
  }
}
```

### Server Error (500)
```json
{
  "error": {
    "code": "UNKNOWN_ERROR",
    "message": "[Error message]",
    "details": {}
  }
}
```

### Not Found (404)
```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Route POST /undefined not found",
    "details": {}
  }
}
```

## Middleware Implementation Details

### JSON Parser
```typescript
app.use(express.json({ limit: "20MB" }));
```
- Middleware from Express
- Parses `Content-Type: application/json`
- Max body size: 20MB
- Throws error if JSON is invalid (caught by error handler)

### Request Logger
```typescript
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});
```
- Custom middleware
- Logs all requests
- Calls next() to continue chain

### Route Handlers
```typescript
app.post("/api/upload", async (req, res, next) => {
  try {
    // Validate, execute use case, return response
  } catch (error) {
    next(error); // Pass to error handler
  }
});
```
- Wrapped in try-catch
- Catch block passes error to next handler

### Error Handler
```typescript
app.use((error: unknown, req, res, next) => {
  // Must have 4 parameters (including error) to be recognized as error handler
  const errorResponse = ErrorHandler.handleError(error);
  res.status(500).json(errorResponse);
});
```
- Must be defined AFTER routes
- Must have 4 parameters (error, req, res, next)
- Catches all thrown errors

### 404 Handler
```typescript
app.use((req, res) => {
  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: `Route ${req.method} ${req.path} not found`,
      details: {},
    },
  });
});
```
- Defined LAST in middleware chain
- Matches any unhandled request
- Returns 404 status

## Request Headers

### Required
```
Content-Type: application/json
```

### Optional
```
User-Agent: [client identifier]
Accept: application/json
```

## Status Codes

| Code | Meaning | When |
|------|---------|------|
| 200 | Success | File uploaded and parsed successfully |
| 400 | Bad Request | Validation error, invalid file, parse error |
| 404 | Not Found | Route not defined |
| 500 | Server Error | Unexpected error in handler |

## Integration with 3-Layer Architecture

```
Express Server (src/server.ts)
    ↓
[UploadExcelUseCase] (Application Layer)
    ├─ Orchestrates upload workflow
    ├─ Returns { success: true, sheet } or ErrorResponse
    └─ Never throws, always returns typed response
    ↓
[FileValidator] (Infrastructure)
├─ Validates file size
└─ Validates file format
    ↓
[ExcelParser] (Infrastructure)
├─ Parses raw sheet data
├─ Detects tables (≥2 rows, ≥60% fill)
└─ Extracts notes
    ↓
[Domain Aggregates] (Domain)
├─ Table (with rows)
├─ Note (with range & text)
└─ ExcelSheet (root aggregate)
    ↓
[Response Formatter]
├─ Success: { success: true, data }
└─ Error: { error: { code, message, details } }
```

## Logging Strategy

The server uses console logging for simplicity. In production, consider:

```typescript
// Development (current)
console.log("message")

// Production alternatives
import winston from 'winston';
const logger = winston.createLogger({ ... });
logger.info("message");
logger.error("error", error);
```

Current logging points:
1. Server startup banner
2. All incoming requests (with timestamp)
3. Upload errors (in error handler)

## Configuration from Environment

```env
PORT=3000              # Server port (default: 3000)
NODE_ENV=development   # Environment (development/production)
```

The server reads these at startup:
```typescript
const PORT = process.env.PORT || 3000;
```

## Testing the Middleware

See `tests/server.test.ts` for comprehensive tests covering:
- Health check endpoint
- JSON parsing
- Request validation
- Error responses
- 404 handling
