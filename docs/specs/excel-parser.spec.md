
# Excel Parser Spec (skeleton)

## Table definition (draft)
- ≥ 2 dòng liên tiếp có số cột bằng nhau
- Fill rate ≥ 60%
- Ít merged-cell bất thường

## Algorithm (draft)
1. Quét sheet theo từng khối dòng
2. Gom nhóm thành ứng viên bảng
3. Validate theo rule → table
4. Còn lại → note

## Output shape
```json
{
  "tables": [ { "range": "A1:E10", "rows": [["..."],["..."]] } ],
  "notes":  [ { "range": "A12:A20", "text": "..." } ]
}
```
