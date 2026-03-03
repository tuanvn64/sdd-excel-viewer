# System Architecture Diagram

## Complete Request-Response Flow

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENT APPLICATION                       │
│  (Browser, Mobile, CLI, or other HTTP client)               │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ HTTP Request
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                  EXPRESS SERVER                              │
│                   (server.ts)                                │
│                                                              │
│ ┌──────────────────────────────────────────────────────┐   │
│ │ REQUEST PIPELINE                                     │   │
│ │                                                      │   │
│ │ 1. [JSON Parser Middleware]                         │   │
│ │    express.json({ limit: "20MB" })                  │   │
│ │    ✓ Parse request body                             │   │
│ │    ✓ Set req.body                                   │   │
│ │    ↓                                                 │   │
│ │ 2. [Logger Middleware]                              │   │
│ │    ✓ Log timestamp, method, path                    │   │
│ │    ↓                                                 │   │
│ │ 3. [Route Handlers]                                 │   │
│ │    GET /              → Serve static webview (index.html) with upload UI │   │
│ │    GET /health   → Return { status, timestamp }    │   │
│ │    POST /api/upload → Execute UploadExcelUseCase   │   │
│ │    ↓                                                 │   │
│ │ 4. [Error Handler] (if exception)                   │   │
│ │    ✓ Catch all errors                               │   │
│ │    ✓ Convert to standard format                     │   │
│ │    ↓                                                 │   │
│ │ 5. [404 Handler] (if no route match)                │   │
│ │    ✓ Return 404 error                               │   │
│ │    ↓                                                 │   │
│ │ RESPONSE PIPELINE                                   │   │
│ │ ✓ Set status code                                   │   │
│ │ ✓ Set Content-Type: application/json                │   │
│ │ ✓ Send response body                                │   │
│ │                                                      │   │
│ └──────────────────────────────────────────────────────┘   │
└─────────────────────┬──────────────────────────────────────┘
                      │
                      │ HTTP Response (JSON)
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                  CLIENT APPLICATION                          │
│  (Process response, display data, or error message)          │
└─────────────────────────────────────────────────────────────┘
```

---

## POST /api/upload - Detailed Flow

```
User: POST /api/upload with Excel file
       { file: { name, size, buffer } }
           ▼
    [JSON Parser Middleware]
    Parse JSON body
           ▼
    [Logger Middleware]
    Log: POST /api/upload
           ▼
    [Route Handler - /api/upload]
    ├─ Validate request
    │  ├─ Check file exists
    │  ├─ Check name, size, buffer present
    │  └─ Return 400 if invalid
    │
    ├─ Execute UploadExcelUseCase
    │  │
    │  ├─ [FileValidator] (Infrastructure)
    │  │  ├─ Check size ≤ 10MB
    │  │  │  └─ Throw FileTooLargeError if failed
    │  │  ├─ Check format .xlsx or .xls
    │  │  │  └─ Throw InvalidExcelError if failed
    │  │  └─ Return: isValid, error
    │  │
    │  ├─ [ExcelParser] (Infrastructure)
    │  │  ├─ Parse raw sheet data
    │  │  ├─ Scan for table candidates
    │  │  │  ├─ Find ≥2 consecutive rows
    │  │  │  ├─ Check equal column count
    │  │  │  ├─ Calculate fill rate
    │  │  │  └─ Valid if ≥60% fill
    │  │  ├─ Create Table aggregates
    │  │  ├─ Extract remaining as notes
    │  │  └─ Return { tables, notes }
    │  │
    │  ├─ [Domain Layer] Create Aggregates
    │  │  ├─ New Table(...) objects
    │  │  ├─ New Note(...) objects
    │  │  ├─ New ExcelSheet(...)
    │  │  └─ Aggregates validate domain rules
    │  │
    │  └─ Return ExcelSheet or error
    │
    └─ Format and return response
       ├─ Success: { success: true, data: {...} }
       └─ Error: { error: { code, message, details } }
           ▼
    [Status Code + JSON Response]
    200 OK or 400 Bad Request
           ▼
        Client Response
```

---

## 3-Layer Architecture

```
┌────────────────────────────────────────────────────────────────┐
│                    EXPRESS SERVER                              │
│                     (server.ts)                                │
│  Routes: GET /, GET /health, POST /api/upload                         │
│  Middleware: JSON parser, logger, error handler, 404           │
└────────────┬─────────────────────────────────────────────────┘
             │
             │ Uses
             ▼
┌────────────────────────────────────────────────────────────────┐
│            APPLICATION LAYER (Use Cases)                       │
│  UploadExcelUseCase.ts                                         │
│  ErrorHandler.ts                                              │
│                                                                │
│  ✓ Orchestrates domain & infrastructure                        │
│  ✓ Implements upload workflow                                  │
│  ✓ Converts domain errors to responses                         │
└────────────┬──────────────┬──────────────────────────────────┘
             │              │
       Uses  │              │ Uses
             ▼              ▼
   ┌─────────────────────────────────────────┐
   │   INFRASTRUCTURE LAYER (Technical)      │
   │                                         │
   │ FileValidator.ts                       │
   │  ✓ File size ≤ 10MB                    │
   │  ✓ File format .xlsx/.xls              │
   │                                         │
   │ ExcelParser.ts                         │
   │  ✓ Parse Excel sheet data              │
   │  ✓ Detect tables (≥60% fill)           │
   │  ✓ Extract notes                       │
   └─────────────┬──────────────────────────┘
                 │
                 │ Creates
                 ▼
   ┌──────────────────────────────────────────────┐
   │      DOMAIN LAYER (Business Logic)           │
   │                                              │
   │ Value Objects:                               │
   │  • Range (A1:E10)                            │
   │  • SheetCell { row, col, value }             │
   │                                              │
   │ Aggregates:                                  │
   │  • Table { name, range, rows }               │
   │  • Note { range, text }                      │
   │  • ExcelSheet { sheetName, tables, notes }   │
   │                                              │
   │ Errors:                                      │
   │  • FileTooLargeError                         │
   │  • InvalidExcelError                         │
   │  • ParseFailedError                          │
   │                                              │
   │ No external dependencies                     │
   └──────────────────────────────────────────────┘
```

---

## Middleware Stack (Order Matters!)

```
Incoming Request
    ↓
[1. JSON Parser]
   express.json({ limit: "20MB" })
   • Parses application/json
   • Sets req.body
   • On error → Error Handler
    ↓
[2. Request Logger]
   Custom middleware
   • Logs [ISO-TIME] METHOD PATH
   • Calls next()
    ↓
[3. Route Handlers]
   GET /health
   POST /api/upload
   Other routes
   • Execute endpoint logic
   • On error → caught by try-catch → Error Handler
    ↓
[4. Error Handler] (if route threw)
   Error middleware
   • Catches all thrown errors
   • Converts to standard error format
   • Logs to console
   • Returns 500 status
    ↓
[5. 404 Handler]
   Catch-all middleware (if no route matched)
   • Returns 404 status
   • Standard error response
    ↓
Outgoing Response
```

---

## Data Models

### Request: Upload Excel
```
{
  "file": {
    "name": "sample.xlsx",      // filename
    "size": 102400,              // bytes
    "buffer": [0, 1, 2, ...]    // file content
  }
}
```

### Response: Success (200)
```
{
  "success": true,
  "data": {
    "sheetName": "Sheet1",
    "tables": [
      {
        "name": "Sheet1_Table1",
        "range": "A1:E10",
        "rows": [
          ["Header1", "Header2", "Header3", ...],
          ["Value1", "Value2", "Value3", ...],
          ...
        ]
      }
    ],
    "notes": [
      {
        "range": "A12:A20",
        "text": "Note content here"
      }
    ]
  }
}
```

### Response: Error (400/500)
```
{
  "error": {
    "code": "FILE_TOO_LARGE",
    "message": "File exceeds maximum size of 10MB",
    "details": {}
  }
}
```

---

## File Organization

```
src/
├── server.ts                    ← Express server entry point
│   • app.listen(PORT)
│   • Middleware stack
│   • Routes
│   • Error handling
│
├── UploadExcelUseCase.ts        ← Application layer use case
│   • execute(input)
│   • Orchestrates domain & infrastructure
│
├── ErrorHandler.ts              ← Application layer helper
│   • handleError(error)
│   • Formats error responses
│
├── FileValidator.ts             ← Infrastructure layer
│   • validate(file)
│   • Size check, format check
│
├── ExcelParser.ts               ← Infrastructure layer
│   • parse(sheetData)
│   • Table detection algorithm
│
├── ExcelSheet.ts                ← Domain aggregate root
│   • sheetName, tables, notes
│   • toJSON()
│
├── Table.ts                     ← Domain aggregate
│   • name, range, rows
│   • toJSON()
│
├── Note.ts                      ← Domain aggregate
│   • range, text
│   • toJSON()
│
├── Range.ts                     ← Domain value object
│   • start, end (A1, E10)
│   • toString()
│
├── SheetCell.ts                 ← Domain value object
│   • row, col, value
│
├── DomainError.ts               ← Domain errors
│   • FileTooLargeError
│   • InvalidExcelError
│   • ParseFailedError
│
└── index.ts                     ← Demo reference

tests/
├── server.test.ts               ← API endpoint tests
├── UploadExcelUseCase.test.ts
├── ExcelParser.test.ts
├── FileValidator.test.ts
├── Table.test.ts
└── Range.test.ts
```

---

## Configuration Flow

```
.env file
├── PORT=3000
├── NODE_ENV=development
└──→ process.env

TypeScript/JavaScript
├── dotenv.config()
│   • Reads .env
│   • Sets process.env variables
│
├── const PORT = process.env.PORT || 3000
│   • Uses value from .env
│   • Falls back to default
│
└── Server listens on PORT
    • http://localhost:PORT
```

---

## Error Handling Flow

```
Error Thrown
    ↓
try-catch in route
    ↓
catch (error) {
  next(error);  ← Pass to error handler
}
    ↓
[Error Handler Middleware]
├─ Check instanceof DomainError
│  • Extract code and message
│  • Format as error response
├─ Else check instanceof Error
│  • Return as UNKNOWN_ERROR
└─ Else (unknown)
   • Return generic error message
    ↓
ErrorHandler.handleError(error)
    ↓
res.status(500).json(errorResponse)
    ↓
Send error to client
```

---

## Testing Coverage

```
Domain Layer Tests          ✅
├─ Range.test.ts
├─ SheetCell validation
├─ Table.test.ts
└─ Error classes

Infrastructure Tests        ✅
├─ FileValidator.test.ts
│  ├─ Size validation
│  └─ Format validation
└─ ExcelParser.test.ts
   ├─ Table detection
   ├─ Fill rate calculation
   └─ Note extraction

Application Tests           ✅
└─ UploadExcelUseCase.test.ts
   ├─ Success case
   ├─ File size error
   ├─ File format error
   └─ Parse error

Server Tests                ✅
├─ server.test.ts
│  ├─ GET /health
│  ├─ POST /api/upload (success)
│  ├─ POST /api/upload (errors)
│  └─ 404 handler
└─ Integration tests
   └─ Full request-response cycle
```

---

## Environment Variables

```
┌─────────────────────────────────────┐
│         .env Configuration          │
├─────────────────────────────────────┤
│ PORT=3000                           │
│ NODE_ENV=development                │
└──────────────┬──────────────────────┘
               │ Read by
               ▼
┌─────────────────────────────────────┐
│    process.env (Node.js)            │
├─────────────────────────────────────┤
│ process.env.PORT = "3000"           │
│ process.env.NODE_ENV = "development"│
└──────────────┬──────────────────────┘
               │ Used by
               ▼
┌─────────────────────────────────────┐
│    server.ts                        │
├─────────────────────────────────────┤
│ const PORT = 3000                   │
│ app.listen(PORT)                    │
└─────────────────────────────────────┘
```

---

## Deployment Flow

```
Development
├── npm install
├── npm run dev
├── Server runs: localhost:3000
└── Auto-reload on changes

Production Build
├── npm run build
│  └── tsc → dist/
├── Create production .env
│  ├── PORT=8080
│  └── NODE_ENV=production
└── Deploy dist/ + .env

Production Run
├── npm start
│  └── node dist/server.js
├── Server starts on PORT
└── Handles requests
```

---

**This architecture ensures:**
✅ Clean separation of concerns  
✅ Easy testing  
✅ Reusable components  
✅ Type-safe with TypeScript  
✅ Follows SOLID principles  
✅ Spec-driven development
