# Excel Viewer - Backend API Documentation

## Server Setup

### Configuration
The server reads configuration from `.env` file (see `.env.example`):

```env
PORT=3000              # Server port (default: 3000)
NODE_ENV=development   # Environment (development/production)
```

### Installation & Running

```bash
# Install dependencies
npm install

# Development (with hot reload)
npm run dev

# Production build
npm run build
npm start
```

## Endpoints

### 0. Root Web Interface
**GET** `/`

Returns a simple web page (webview) that allows users to upload an Excel file and interact with all backend features described in the `docs/` folder. The page contains an upload form, displays parsed tables and notes, and serves as the front‑end prototype for the application.

---

### 1. Health Check
**GET** `/health`

Check if server is running.

**Response (200):**
```json
{
  "status": "ok",
  "timestamp": "2026-03-02T10:01:38.419Z"
}
```

---

### 2. Upload Excel File
**POST** `/api/upload`

Upload and parse an Excel file. Follows specification from `docs/specs/upload-flow.spec.md`.

**Request Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "file": {
    "name": "sample.xlsx",
    "size": 102400,
    "buffer": [... base64 or binary data ...]
  }
}
```

**Parameters:**
- `file.name` (string, required) - Original filename (must end with .xlsx or .xls)
- `file.size` (number, required) - File size in bytes (max 10MB)
- `file.buffer` (buffer, required) - File binary content

**Response (200) - Success:**
```json
{
  "success": true,
  "data": {
    "sheetName": "Sheet1",
    "tables": [
      {
        "name": "Sheet1_Table1",
        "range": "A1:E10",
        "rows": [
          ["Header1", "Header2", "Header3", "Header4", "Header5"],
          ["Value1", "Value2", "Value3", "Value4", "Value5"],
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

**Response (400) - Validation Error:**
```json
{
  "error": {
    "code": "FILE_TOO_LARGE",
    "message": "File exceeds maximum size of 10MB",
    "details": {}
  }
}
```

**Response (400) - Format Error:**
```json
{
  "error": {
    "code": "INVALID_EXCEL",
    "message": "File is not a valid Excel format",
    "details": {}
  }
}
```

**Response (400) - Parse Error:**
```json
{
  "error": {
    "code": "PARSE_FAILED",
    "message": "Failed to parse Excel file",
    "details": {}
  }
}
```

**Error Codes:**
- `FILE_TOO_LARGE` - File exceeds 10MB limit
- `INVALID_EXCEL` - Not a .xlsx/.xls file
- `PARSE_FAILED` - Error during parsing
- `INVALID_REQUEST` - Missing required fields

---

## Middleware

### JSON Parser
- Limit: 20MB
- Automatically parses `Content-Type: application/json`

### Request Logger
- Logs all requests with timestamp, method, and path
- Format: `[ISO-TIMESTAMP] METHOD PATH`

### Error Handler
- Catches all errors from routes
- Converts domain errors to standard error response format
- Logs errors to console

### 404 Handler
- Returns 404 for undefined routes

---

## Error Response Format (from `docs/specs/error-handling.spec.md`)

All errors follow standard format:
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message",
    "details": {}
  }
}
```

---

## Architecture

The backend uses 3-layer architecture:

1. **Domain Layer** - Excel parsing logic, aggregates, value objects
2. **Application Layer** - Use cases (UploadExcelUseCase), error handling
3. **Infrastructure Layer** - File validation, Excel parsing implementation

See `ARCHITECTURE.md` for detailed structure.

---

## Example: Upload File (JavaScript/Node.js)

```javascript
import fs from 'fs';
import fetch from 'node-fetch';

async function uploadExcel(filePath) {
  const fileBuffer = fs.readFileSync(filePath);
  const fileName = filePath.split('/').pop();
  const fileSize = Buffer.byteLength(fileBuffer);

  const response = await fetch('http://localhost:3000/api/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      file: {
        name: fileName,
        size: fileSize,
        buffer: fileBuffer.toJSON().data, // Convert to array
      },
    }),
  });

  const result = await response.json();
  console.log(JSON.stringify(result, null, 2));
}

uploadExcel('./test.xlsx');
```

---

## Testing

Run tests with:
```bash
npm test
```

Tests cover:
- Range value object validation
- Table aggregate creation and serialization
- File validation (size, format)
- Excel parser table/note detection
- Upload use case error handling
