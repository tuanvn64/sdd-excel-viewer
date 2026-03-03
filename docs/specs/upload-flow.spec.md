
# Upload Excel Flow Spec (skeleton)

## Goal
Người dùng kéo‑thả file Excel (.xlsx), hệ thống nhận file và chuyển sang màn hình xem.

## Requirements (draft)
- Chấp nhận file ≤ 10MB
- Kéo‑thả hoặc click chọn file
- Thành công → chuyển sang viewer
- Lỗi định dạng/hỏng → hiển thị thông báo rõ ràng

## Output (interface tạm)
```json
{
  "tables": [ { "name": "Sheet1_Table1", "range": "A1:E10", "rows": [] } ],
  "notes":  [ { "range": "A12:A20", "text": "..." } ]
}
```
