# Hướng dẫn dùng RM FILE AUTO (người dùng)

Tài liệu này dành cho **người dựng workflow trên n8n**, không cần biết HTTP hay lập trình.

Node **RM FILE AUTO** giúp bạn làm việc với **file, thư mục và Excel (.xlsx)** trên máy worker (máy chạy RMIV.WF.CLIENT).

> Tài liệu kỹ thuật API (dành cho IT): [HUONG-DAN-API-FILE.md](../HUONG-DAN-API-FILE.md)

---

## Mục lục

1. [Bạn cần gì trước khi dùng](#1-bạn-cần-gì-trước-khi-dùng)
2. [Luồng chuẩn: Init → Connect → làm việc → Disconnect](#2-luồng-chuẩn)
3. [Cách thêm node](#3-cách-thêm-node)
4. [Nhánh Success / Failed](#4-nhánh-success--failed)
5. [Operation hay dùng (ưu tiên đọc trước)](#5-operation-hay-dùng)
6. [Các operation còn lại](#6-các-operation-còn-lại)
7. [Lỗi thường gặp](#7-lỗi-thường-gặp)

---

## 1. Bạn cần gì trước khi dùng

| Thứ cần có | Giải thích đơn giản |
|------------|---------------------|
| Máy worker đang chạy | Ứng dụng RMIV.WF.CLIENT đã **Start** HTTP API |
| Base URL | Địa chỉ máy worker, ví dụ `http://172.16.1.10:8080` |
| API Key | Chuỗi khóa trên form worker (giống mật khẩu gọi API) |
| Session ID | Một mã GUID — bấm **Random Session ID** trên node **RM Init** |
| Thư mục gốc (Root Directory) | Thư mục trên máy worker mà workflow được phép đọc/ghi, ví dụ `D:\Data\Sandbox`. Trên UI tiếng Việt ô này có thể hiện **Thư mục gốc** |

**Quy tắc vàng về đường dẫn**

- Mọi file phải nằm **trong** Root Directory.
- Bạn có thể ghi path tương đối: `exports\bao-cao.xlsx` (không cần ghi cả ổ đĩa).
- Excel chỉ hỗ trợ đuôi **`.xlsx`**.

---

## 2. Luồng chuẩn

```mermaid
flowchart LR
  A[RM Init] --> B[RM FILE AUTO<br/>Connect]
  B --> C[RM FILE AUTO<br/>Write Excel / Find Files / …]
  C --> D[RM FILE AUTO<br/>Disconnect]
```

![Luồng cơ bản File: Init → Connect → Write Excel](./images/file-luong-co-ban.jpg)

### Bước 1 — RM Init

Thêm node **RM Init**, điền:

- **Base URL**
- **API Key**
- **Session ID** (bấm tạo ngẫu nhiên)

Node này **không** làm việc với file. Nó chỉ đưa thông tin kết nối cho các node phía sau.

### Bước 2 — Connect

Thêm **RM FILE AUTO** → chọn Operation = **Connect**.

| Ô trên form | Bạn điền gì |
|-------------|-------------|
| Root Directory | Thư mục sandbox trên máy worker (bắt buộc, phải đã tồn tại) |
| Idle Timeout (Minutes) | Để trống = không tự ngắt; hoặc số phút không dùng thì tự đóng session |

### Bước 3 — Các lệnh file / Excel

Thêm thêm node **RM FILE AUTO**, chọn operation cần dùng (Write Excel, Find Files, …).  
Các node này **tự lấy** Base URL / API Key / Session ID từ JSON của **RM Init** (miễn là dây nối đúng).

### Bước 4 — Disconnect

Khi xong việc, thêm **RM FILE AUTO** → **Disconnect** để đóng session.

---

## 3. Cách thêm node

1. Trong editor n8n, bấm **+** trên canvas.
2. Gõ tìm: `RM FILE` hoặc `FILE AUTO`.
3. Chọn **RM FILE AUTO**.
4. Ở panel bên phải, chọn **Operation**.

Mỗi lần bạn đổi Operation, các ô bên dưới sẽ đổi theo đúng việc đang làm.

---

## 4. Nhánh Success / Failed

Bật **Nhánh theo Success** / **Phân nhánh khi thành công** (`branchOnSuccess` — tên hiển thị tùy ngôn ngữ UI) khi bạn muốn:

- Làm tiếp nếu thành công
- Gửi cảnh báo / dừng nếu thất bại

![Minh họa nhánh Success (xanh) và Failed (đỏ)](./images/chung-nhanh-success-failed.jpg)

Với **Find Files**, có thêm tùy chọn **Require At Least One File**:

- Bật: tìm được ≥ 1 file → Success; 0 file → Failed
- Tắt: 0 file vẫn Success (chỉ là danh sách rỗng)

---

## 5. Operation hay dùng

Đọc phần này trước. Phần 6 là các lệnh ít dùng hơn.

### 5.1. Connect / Disconnect / Session Check

| Operation | Khi nào dùng |
|-----------|----------------|
| **Connect** | Bắt đầu phiên làm việc file; khai báo Root Directory |
| **Disconnect** | Kết thúc phiên |
| **Session Check** | Kiểm tra session còn sống không |

---

### 5.2. Write Excel — ghi file Excel (dùng rất nhiều)

**Operation:** `Write Excel`

![Panel Write Excel và bảng mẫu](./images/file-write-excel.jpg)

> Ảnh trên là **minh họa ý tưởng**. Trên form thật còn có Operation, Data Source, Start Cell, Overwrite File — và Headers/Data JSON nên dùng dạng mảng như ví dụ bên dưới.

| Ô | Ý nghĩa |
|---|----------|
| Excel Path | Ví dụ `exports\doanh-so.xlsx` |
| Write Mode | Chọn **Table (khuyến nghị)** cho hầu hết trường hợp |
| Sheet Name | Tên sheet, mặc định `Sheet1` |
| Start Cell | Ô bắt đầu bảng, thường `A1` |
| Data Source | **JSON** (tự gõ) hoặc **Input Items** (lấy từ node trước) |
| Headers JSON | Tên cột, ví dụ `["Mã","Tên","Tiền"]` |
| Data JSON | Dòng dữ liệu, ví dụ `[["KH001","An",100],["KH002","Bình",200]]` |
| Overwrite File | Node **đầu tiên** ghi file mới: `true`. Node **sau** ghi thêm cùng file: `false` |
| Create Parent Directories | Mặc định bật — tự tạo thư mục cha nếu chưa có |

**Các chế độ Write Mode khác**

| Mode | Dùng khi |
|------|----------|
| Table | Bảng có header + nhiều dòng (phổ biến nhất) |
| Cells | Ghi từng ô: `{"A1":"Tiêu đề","B1":123}` |
| Range | Khối dữ liệu 2D từ một ô |
| Style Only | Chỉ tô màu / font / border |
| Sheet Style | Style mặc định cả sheet |
| Batch | Nhiều sheet / nhiều lệnh trong một lần (`operationsJson`) |

**Ví dụ Headers + Data JSON**

```json
["Mã","Tên","Tiền"]
```

```json
[
  ["KH001", "An", 100],
  ["KH002", "Bình", 200]
]
```

---

### 5.3. Read Excel — đọc Excel

**Operation:** `Read Excel`

| Ô | Ý nghĩa |
|---|----------|
| Excel Path | Path `.xlsx` trong root |
| Sheet Name | Để trống = sheet đầu |
| Has Header | `true` = dòng đầu là tên cột → kết quả dạng object |

Kết quả nằm trong output (thường là `Result.Content`). Bạn nối sang node khác để xử lý tiếp.

---

### 5.4. Find Files — tìm file (hay dùng trong automation)

**Operation:** `Find Files`

Tìm file theo tên / đuôi / pattern, có thể vào thư mục con.

| Ô | Ví dụ | Ý nghĩa |
|---|--------|---------|
| Path | `exports` | Thư mục bắt đầu tìm |
| Name Equals | `report.xlsx` | Khớp đúng tên |
| Name Contains | `ZMMR` | Tên chứa chuỗi |
| Search Pattern | `PO_*.pdf` | Wildcard |
| Extension | `xlsx;pdf` | Lọc đuôi |
| Max Depth | `-1` | Không giới hạn độ sâu; `0` = chỉ folder hiện tại |
| Max Results | `0` | `0` = lấy hết |
| Require At Least One File | bật/tắt | Xem mục 4 |

---

### 5.5. List Directory — liệt kê 1 cấp

**Operation:** `List Directory`

Liệt kê file và thư mục **một cấp** (không đệ quy).

| Ô | Ý nghĩa |
|---|----------|
| Path | Thư mục cần liệt kê |
| Search Pattern | Lọc file, ví dụ `*.xlsx` (thư mục vẫn liệt kê đủ) |

Khác **Find Files**: List chỉ 1 cấp; Find có thể sâu nhiều cấp và lọc mạnh hơn.

---

### 5.6. Write All Text / Read All Text / Append All Text

| Operation | Việc làm |
|-----------|----------|
| **Write All Text** | Ghi / ghi đè file text |
| **Append All Text** | Nối thêm text vào cuối file |
| **Read All Text** | Đọc nội dung text |

Ô chính: **Path**, **Content** (khi ghi), **Encoding** (mặc định `utf-8`).

---

### 5.7. Copy File / Move File / Delete File

| Operation | Việc làm |
|-----------|----------|
| **Copy File** | Sao chép file trong root |
| **Move File** | Di chuyển hoặc đổi tên |
| **Delete File** | Xóa một file |

Với Copy/Move: điền **Source Path**, **Destination Path**, **Overwrite**.

---

### 5.8. Download From URL / Upload To URL

| Operation | Việc làm |
|-----------|----------|
| **Download From URL** | Tải file từ internet vào thư mục trong root |
| **Upload To URL** | Đẩy file/thư mục lên một URL (multipart) |

**Download** cần: URL, Destination Folder, (tùy chọn) File Name.

**Upload** cần: Upload URL + Path (và/hoặc Paths JSON). Có thể bật **Zip Folder** để nén thư mục trước khi gửi.

---

## 6. Các operation còn lại

### 6.1. Thư mục

| Operation | Việc làm |
|-----------|----------|
| **File Exists** | Kiểm tra file có không → `true`/`false` |
| **Directory Exists** | Kiểm tra thư mục có không |
| **Ensure Directory** | Tạo thư mục (cả cây nếu thiếu) |
| **Delete Directory** | Xóa thư mục; `Recursive=true` xóa cả cây |

### 6.2. Binary & tiện ích

| Operation | Việc làm |
|-----------|----------|
| **Read All Bytes** | Đọc file nhị phân (Base64) |
| **Write All Bytes** | Ghi file nhị phân từ Base64 |
| **Open File** | Mở file trên máy worker bằng app mặc định Windows |
| **Export Path For API** | Đưa file (hoặc zip thư mục) thành Base64 để gửi API khác |
| **Try Resolve Path** | Kiểm tra / chuẩn hóa path trong root (ít dùng) |
| **Function List** | Xem danh sách hàm phía server (hỗ trợ IT) |

### 6.3. Excel nâng cao

| Operation | Việc làm |
|-----------|----------|
| **Delete Excel Sheet** | Xóa một sheet (workbook phải còn ≥ 1 sheet) |
| **Clear Excel Range** | Xóa nội dung vùng; trống / `*` = cả vùng đã dùng |
| **Delete Excel Empty Rows** | Xóa hàng trống; có thể giữ hàng header |

---

## 7. Lỗi thường gặp

| Hiện tượng | Cách xử lý |
|------------|------------|
| Báo thiếu `baseUrl` / `apiKey` / `sessionId` | Kiểm tra đã nối sau **RM Init** chưa |
| Path ngoài root / traversal | Đưa file vào trong Root Directory |
| Excel không nhận | Đảm bảo đuôi `.xlsx` |
| Connect lỗi Root Directory | Tạo sẵn thư mục trên máy worker |
| Session hết hạn | Connect lại; kiểm tra Idle Timeout |
| Ghi Excel bị mất dữ liệu node trước | Node đầu **Overwrite File** = `true`, các node sau = `false` |

---

## Checklist nhanh lần đầu

1. Worker đang chạy, biết Base URL + API Key  
2. **RM Init** → Random Session ID  
3. **RM FILE AUTO** → Connect + Root Directory  
4. **Write Excel** hoặc **Find Files** thử một lần  
5. **Disconnect**

Chúc bạn dựng workflow suôn sẻ.
