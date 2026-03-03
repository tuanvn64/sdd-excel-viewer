# Quick Start Guide

## Installation

```bash
npm install
```

## Development

### Run Server (with hot reload)
```bash
npm run dev
```

Server starts at `http://localhost:3000`

### Available Endpoints

**Root Web UI:**
Open `http://localhost:3000/` in a browser to view the upload interface described in `docs/specs/ui-rendering.spec.md`.

**Health Check:**
```bash
curl http://localhost:3000/health
```

**Upload Excel:**
```bash
curl -X POST http://localhost:3000/api/upload \
  -H "Content-Type: application/json" \
  -d '{
    "file": {
      "name": "test.xlsx",
      "size": 1024,
      "buffer": [0, 1, 2, 3]
    }
  }'
```

## Testing

```bash
npm test
```

Test coverage:
- ✅ Domain: Range, Table, Note, ExcelSheet
- ✅ Infrastructure: FileValidator, ExcelParser
- ✅ Application: UploadExcelUseCase, ErrorHandler
- ✅ API: Routes, middleware, error handling

## Build for Production

```bash
npm run build
npm start
```

## Configuration

Edit `.env` to change server settings:

```env
PORT=3000              # Server port
NODE_ENV=development   # Environment
```

## File Structure Summary

```
Domain Layer (Business Logic)
├── Range.ts          → Cell range value object (A1:E10)
├── SheetCell.ts      → Individual cell value object
├── Table.ts          → Table aggregate with rows
├── Note.ts           → Note aggregate
├── ExcelSheet.ts     → Root aggregate
└── DomainError.ts    → Error types

Infrastructure Layer (Technical)
├── FileValidator.ts  → Validate file size & format
└── ExcelParser.ts    → Parse Excel data, detect tables

Application Layer (Use Cases)
├── UploadExcelUseCase.ts → Orchestrate upload flow
└── ErrorHandler.ts       → Format error responses

Server
└── server.ts         → Express app with routes & middleware
```

## Next Steps

1. **Install xlsx library** - Replace mock parsing in `ExcelParser.ts` with real implementation
2. **Add UI component** - React/Vue component for file upload & table rendering
3. **Database integration** - Store parsed sheets if needed
4. **Authentication** - Protect API endpoints
5. **i18n implementation** - Add Vietnamese/Japanese/English translations

## Architecture Diagram

```
User Request
    ↓
[Express Server]
    ↓ (JSON middleware)
[Router] → /health, /api/upload
    ↓
[UploadExcelUseCase]
    ↓
[FileValidator] (Infrastructure)
[ExcelParser] (Infrastructure)
    ↓
[Domain Aggregates]
    ↓
[ErrorHandler / Response]
    ↓
User Response
```

See [ARCHITECTURE.md](../ARCHITECTURE.md) for detailed design documentation.
