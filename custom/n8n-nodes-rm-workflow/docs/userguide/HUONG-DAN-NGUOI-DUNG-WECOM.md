# Hướng dẫn dùng RM WECOM (người dùng)

Tài liệu này dành cho **người dựng workflow trên n8n**. Bạn không cần đăng nhập portal hay biết API WeCom.

Node **RM WECOM** gửi tin vào **nhóm WeCom (企业微信)** qua bot webhook.

> Tài liệu kỹ thuật API: [HUONG-DAN-API-WECOM.md](../HUONG-DAN-API-WECOM.md)

---

## Mục lục

1. [Bạn cần gì trước khi dùng](#1-bạn-cần-gì-trước-khi-dùng)
2. [Đặc điểm quan trọng](#2-đặc-điểm-quan-trọng)
3. [Cách thêm node](#3-cách-thêm-node)
4. [Operation (theo mức hay dùng)](#4-operation)
5. [Nhánh Success / Failed](#5-nhánh-success--failed)
6. [Ví dụ workflow](#6-ví-dụ-workflow)
7. [Lỗi thường gặp](#7-lỗi-thường-gặp)

---

## 1. Bạn cần gì trước khi dùng

| Thứ cần có | Giải thích |
|------------|------------|
| Bot WeCom nhóm | Trong nhóm WeCom đã thêm **bot nhóm** và lấy **Webhook key** (UUID) |
| Node RM WECOM | Không cần RM Init / session / api-key cho WeCom |

**Webhook** có thể là:

- Chỉ key: `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`
- Hoặc full URL: `https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…`

Giữ webhook như mật khẩu — không đưa vào chat công khai / repo.

---

## 2. Đặc điểm quan trọng

- **Không cần** Connect / Disconnect.
- **Không cần** Base URL / API Key / Session ID từ RM Init.
- Node tự gọi portal nội bộ; bạn chỉ điền webhook + nội dung.
- Ảnh / file lấy từ **binary** của item phía trước (ví dụ sau khi đọc file hoặc HTTP Request tải về).
- Trên node **RM SAP** vẫn còn operation WeCom cũ (**ROS Wecom Send Message** / **Wecom Group Message**) — ưu tiên dùng **RM WECOM** cho tin nhóm mới.

---

## 3. Cách thêm node

1. Bấm **+** → tìm `WECOM` hoặc `RMW`.  
2. Chọn **RM WECOM**.  
3. Chọn Operation: Send Text / Markdown / Image / File.  

![Panel Send Text và tin nhắn mẫu trên WeCom](./images/wecom-send-text.jpg)

---

## 4. Operation

Ưu tiên đọc theo thứ tự dưới đây.

### 4.1. Send Text — gửi chữ thường (hay dùng nhất)

**Operation:** `Send Text`

| Ô | Bắt buộc | Ý nghĩa |
|---|----------|---------|
| Webhook | Có | Key hoặc URL bot |
| Content | Có | Nội dung plain text (không markdown/HTML) |
| Mentioned List | Không | EmpId hoặc `@all`, nhiều giá trị cách dấu phẩy |
| Mentioned Mobile List | Không | Chỉ EmpId / `@all` (số điện thoại bị server loại) |
| Request Timeout | Không | Mặc định đủ dùng cho hầu hết trường hợp |

**Ví dụ Mentioned List:** `A123456,@all`

Khi gửi thành công, nhóm WeCom nhận tin text; người được mention sẽ được nhắc.

---

### 4.2. Send Markdown — gửi tin có định dạng

**Operation:** `Send Markdown`

| Ô | Bắt buộc | Ý nghĩa |
|---|----------|---------|
| Webhook | Có | Key / URL bot |
| Content | Có | Markdown kiểu WeCom (khoảng ≤ 4096 bytes) |

**Không dùng** Mentioned List ở operation này.  
Muốn @ ai đó trong markdown: viết `<@userid>` trong nội dung.

**Ví dụ nội dung**

```text
**Báo cáo ngày**
> Trạng thái: <font color="info">OK</font>
Số lỗi: <font color="warning">3</font>
```

---

### 4.3. Send Image — gửi ảnh

**Operation:** `Send Image`

| Ô | Bắt buộc | Ý nghĩa |
|---|----------|---------|
| Webhook | Có | Key / URL bot |
| Binary Property | Có | Tên property binary trên item, mặc định `data` |

**Giới hạn**

- Chỉ **JPG** hoặc **PNG**
- Dung lượng **≤ 2 MB**

**Cách lấy binary**

- Node trước xuất file ảnh vào binary property `data`, hoặc  
- Đổi tên property cho khớp ô **Binary Property**

Bạn **không** cần tự mã hóa Base64 / MD5 — server làm giúp.

---

### 4.4. Send File — gửi file (Excel, PDF, …)

**Operation:** `Send File`

| Ô | Bắt buộc | Ý nghĩa |
|---|----------|---------|
| Webhook | Có | Key / URL bot |
| Binary Property | Có | Mặc định `data` |
| Filename | Không | Tên hiện trên WeCom; trống = dùng tên file binary |

**Giới hạn:** file **≤ 20 MB**.

Ví dụ workflow: **RM FILE AUTO → Export / đọc file** (hoặc HTTP tải file) → **RM WECOM → Send File**.

---

## 5. Nhánh Success / Failed

Bật **Nhánh theo Success** / **Phân nhánh khi thành công** (tùy ngôn ngữ UI) để:

- Thành công → làm bước tiếp  
- Thất bại → ghi log / thử lại / báo người khác  

![Minh họa nhánh Success / Failed](./images/chung-nhanh-success-failed.jpg)

---

## 6. Ví dụ workflow

### A. Báo thành công sau khi ghi Excel

```mermaid
flowchart LR
  I[RM Init] --> C[RM FILE AUTO<br/>Connect]
  C --> A[RM FILE AUTO<br/>Write Excel]
  A --> B[RM WECOM<br/>Send Text]
```

Trước **Write Excel** vẫn cần **RM Init → Connect** (cùng Session ID).  
**RM WECOM** đứng sau chỉ để báo tin — không cần Connect WeCom.

Content ví dụ: `Đã xuất báo cáo doanh số thành công.`

### B. Cảnh báo khi không tìm thấy file

```mermaid
flowchart LR
  A[RM FILE AUTO<br/>Find Files] -->|Failed| B[RM WECOM<br/>Send Text]
  A -->|Success| C[Xử lý tiếp]
```

Content ví dụ: `Không tìm thấy file PO_*.pdf trong exports.`

### C. Gửi file Excel vào nhóm

1. Chuẩn bị binary (file `.xlsx` trên item).  
2. **RM WECOM → Send File**  
3. Webhook + Filename = `bao-cao.xlsx`

---

## 7. Lỗi thường gặp

| Hiện tượng | Cách xử lý |
|------------|------------|
| Thiếu webhook | Điền key bot đúng |
| Ảnh bị từ chối | Đổi sang JPG/PNG và ≤ 2 MB |
| File bị từ chối | Giảm size ≤ 20 MB; kiểm tra Binary Property |
| Không @ được trong Markdown | Dùng `<@userid>` trong Content, không dùng Mentioned List |
| Nhầm API cũ | Dùng node **RM WECOM** (portal `/api/n8n/wecom`), không gọi trực tiếp `qyapi` từ n8n |

---

## Checklist nhanh lần đầu

1. Lấy webhook bot nhóm WeCom  
2. Thêm **RM WECOM → Send Text**  
3. Dán webhook + nội dung thử `Hello from n8n`  
4. Chạy node → kiểm tra nhóm WeCom  

Không cần Connect. Xong một bước là gửi được tin.
