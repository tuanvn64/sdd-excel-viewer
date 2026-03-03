
# SDD Excel Viewer — Skeleton

Dự án khung rỗng theo chuẩn **Spec-Driven Development (SDD)** cho bài toán: *upload Excel → phân tích vùng table/note → hiển thị*.

## Cấu trúc

```
docs/
  specs/              # Specification files (nguồn sự thật duy nhất)
  API.md             # API documentation

src/
  server.ts          # Express server entry point
  UploadExcelUseCase.ts
  ErrorHandler.ts
  ExcelParser.ts
  FileValidator.ts
  ExcelSheet.ts
  Table.ts
  Note.ts
  Range.ts
  DomainError.ts
  SheetCell.ts

tests/
  *.test.ts          # Unit tests

ARCHITECTURE.md      # 3-layer architecture documentation
package.json         # Dependencies & scripts
.env                 # Configuration (PORT, NODE_ENV)
```

## Cách chạy

### Development (với hot reload)
```bash
npm install
npm run dev
```
Server chạy trên port từ `.env` (mặc định 3000)

### Production
```bash
npm run build
npm start
```

### Test
```bash
npm test
```

## API Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/` | Root web UI (upload and view Excel content) |
| GET | `/health` | Health check |
| POST | `/api/upload` | Upload & parse Excel file |

Chi tiết tại [docs/API.md](docs/API.md)

## Quy trình SDD

1. ✅ Viết specs trong `docs/specs/`
2. ✅ AI sinh kiến trúc 3-layer (domain/application/infrastructure)
3. ✅ Viết tests dựa trên specs
4. ✅ Implement để tests pass
5. ✅ Backend Express server với middleware & error handling
6. Tiếp theo: UI component (React/Vue) + real Excel parsing (xlsx library)

## Features

✅ **Domain Layer**
- Range, SheetCell value objects
- Table, Note, ExcelSheet aggregates
- Domain errors (FILE_TOO_LARGE, INVALID_EXCEL, PARSE_FAILED)

✅ **Infrastructure Layer**
- File validation (size ≤10MB, format .xlsx/.xls)
- Excel parser (table detection ≥60% fill rate)

✅ **Application Layer**
- UploadExcelUseCase orchestrating domain & infrastructure
- ErrorHandler converting domain errors

✅ **Express Server**
- JSON parsing middleware (20MB limit)
- Request logging middleware
- Standard error response format
- 404 handler

## Environment Variables

```env
PORT=3000              # Server port (default: 3000)
NODE_ENV=development   # Environment
```

Xem `.env.example` để tham khảo.

## Architecture

Xem [ARCHITECTURE.md](ARCHITECTURE.md) để hiểu chi tiết 3-layer architecture và cách các component tương tác.

## Specifications

- [Upload Flow](docs/specs/upload-flow.spec.md)
- [Excel Parser](docs/specs/excel-parser.spec.md)
- [UI Rendering](docs/specs/ui-rendering.spec.md)
- [Error Handling](docs/specs/error-handling.spec.md)
- [Non-functional](docs/specs/nonfunctional.spec.md)
