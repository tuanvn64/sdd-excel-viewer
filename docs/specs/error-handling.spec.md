
# Error Handling Spec (skeleton)

## Common errors
- FILE_TOO_LARGE
- INVALID_EXCEL
- PARSE_FAILED

## Response format (draft)
```json
{ "error": { "code": "INVALID_EXCEL", "message": "...", "details": {} } }
```
