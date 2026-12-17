# Hướng dẫn dùng RM OUTLOOK AUTO (người dùng)

Tài liệu này dành cho **người dựng workflow trên n8n**. Bạn không cần biết HTTP hay COM.

Node **RM OUTLOOK AUTO** điều khiển **Microsoft Outlook desktop** trên máy worker: đọc mail, gửi mail, lưu file đính kèm, lưu `.msg`, …

> Tài liệu kỹ thuật API: [HUONG-DAN-API-OUTLOOK.md](../HUONG-DAN-API-OUTLOOK.md)

---

## Mục lục

1. [Bạn cần gì trước khi dùng](#1-bạn-cần-gì-trước-khi-dùng)
2. [Luồng chuẩn](#2-luồng-chuẩn)
3. [Cách thêm node](#3-cách-thêm-node)
4. [Nhánh Success / Failed](#4-nhánh-success--failed)
5. [Operation hay dùng](#5-operation-hay-dùng)
6. [Các operation còn lại](#6-các-operation-còn-lại)
7. [Lỗi thường gặp](#7-lỗi-thường-gặp)

---

## 1. Bạn cần gì trước khi dùng

| Thứ cần có | Giải thích |
|------------|------------|
| Windows + Outlook desktop | Đã cài Outlook trên **máy worker** |
| Worker đang chạy | RMIV.WF.CLIENT đã Start API |
| Base URL + API Key | Lấy từ form worker |
| Session ID | Tạo bằng **RM Init** → Random Session ID |

**Lưu ý quan trọng**

- Node này điều khiển Outlook **trên máy worker**, không phải máy bạn đang mở trình duyệt n8n.
- **Disconnect** chỉ gỡ phiên API. Nếu Outlook đang mở sẵn của user, thường **không tắt** Outlook.
- Muốn đóng cửa sổ email đang mở → dùng **Close Inspector**, không dùng Disconnect.

### Tên thư mục quen thuộc

Bạn có thể gõ:

- `Inbox`
- `Sent` hoặc `Sent Items`
- `Drafts`
- `Deleted` / `Deleted Items`
- `Outbox`, `Junk`
- Hoặc đường dẫn con: `Inbox/SubFolder`

---

## 2. Luồng chuẩn

```mermaid
flowchart LR
  A[RM Init] --> B[RM OUTLOOK AUTO<br/>Connect]
  B --> C[List Mails / Read Mail]
  C --> D[Send / Reply / Save…]
  D --> E[Disconnect]
```

![Luồng Outlook: Connect → List / Read / Send](./images/outlook-luong-co-ban.jpg)

1. **RM Init** — Base URL, API Key, Session ID  
2. **RM OUTLOOK AUTO → Connect**  
3. Các lệnh mail (List, Read, Send, …)  
4. **Disconnect** khi xong  

---

## 3. Cách thêm node

1. Bấm **+** trên canvas → tìm `OUTLOOK` hoặc `RMO`.  
2. Chọn **RM OUTLOOK AUTO**.  
3. Chọn **Operation** ở panel phải.  

Tham số command có thể lấy từ form **hoặc** từ JSON item trước đó (ví dụ `entryId` sau khi List Mails).

---

## 4. Nhánh Success / Failed

Bật **Nhánh theo Success** / **Phân nhánh khi thành công** (tùy ngôn ngữ UI) khi muốn tách luồng thành công / thất bại (ví dụ gửi WeCom khi lỗi).

![Nhánh Success / Failed](./images/chung-nhanh-success-failed.jpg)

---

## 5. Operation hay dùng

### 5.1. Connect / Disconnect / Session Check

#### Connect

| Ô | Mặc định / gợi ý | Ý nghĩa |
|---|------------------|---------|
| Attach Existing | `true` | Gắn Outlook đang chạy; không có thì mở mới |
| Visible | `true` | Hiện cửa sổ Outlook trên máy worker |
| Profile Name | để trống | Chỉ điền nếu IT yêu cầu profile MAPI cụ thể |
| Idle Timeout | để trống | Server mặc định ~5 phút không dùng thì tự ngắt |

#### Disconnect

Gỡ session API. **Không** tắt Outlook nếu chỉ đang gắn vào Outlook của user.

#### Session Check

Kiểm tra session còn active không.

---

### 5.2. List Mails — liệt kê thư (rất hay dùng)

**Operation:** `List Mails`

| Ô | Ví dụ | Ý nghĩa |
|---|--------|---------|
| Folder Path | `Inbox` | Thư mục cần liệt kê |
| Max Count | `20` | Số mail tối đa |
| Unread Only | bật | Chỉ mail chưa đọc |
| Subject Contains | `PO` | Subject chứa chuỗi |

**Output quan trọng:** mỗi mail có `EntryId` (hoặc tương đương).  
Bạn dùng mã này cho **Read Mail**, **Reply**, **Save Attachment**, …

---

### 5.3. Read Mail — đọc một thư

**Operation:** `Read Mail`

| Ô | Bắt buộc | Ý nghĩa |
|---|----------|---------|
| Entry ID | Có | Lấy từ List Mails / Search / Get Selected Mail |

Trả về subject, body, html, danh sách đính kèm, thông tin người gửi/nhận, conversation…

---

### 5.4. Search Mails — tìm thư

**Operation:** `Search Mails`

| Ô | Bắt buộc | Ý nghĩa |
|---|----------|---------|
| Filter / Subject | Có | Chuỗi tìm theo subject / filter |
| Folder Path | Không | Giới hạn thư mục |
| Max Count | Không | Giới hạn số kết quả |

---

### 5.5. Send Mail — gửi thư mới (hay dùng)

**Operation:** `Send Mail`

![Panel Send Mail](./images/outlook-send-mail.jpg)

> Ảnh trên là **minh họa**. Trên form thật chỉ **To** là bắt buộc; Subject và Body tùy chọn.

| Ô | Bắt buộc | Ý nghĩa |
|---|----------|---------|
| To | Có | Người nhận, ví dụ `user@example.com` |
| Subject | Không | Tiêu đề |
| Body | Không | Nội dung text |
| HTML Body | Không | Nội dung HTML (nếu cần) |
| CC / BCC | Không | Đồng gửi / ẩn |
| Attachment Paths | Không | Đường dẫn file trên máy worker, nhiều file cách `;` hoặc `\|` |
| Send Immediately | mặc định bật | `true` = gửi ngay; `false` = chỉ mở draft/Inspector, không gửi |

Sau khi gửi thành công, thường có `EntryId` của bản trong **Sent Items**.

---

### 5.6. Reply Mail / Forward Mail

#### Reply Mail

| Ô | Ý nghĩa |
|---|---------|
| Entry ID | Mail gốc |
| Body | Nội dung trả lời |
| Reply All | `true` = trả lời tất cả |
| Send Immediately | Gửi ngay hay mở soạn thảo |

#### Forward Mail

| Ô | Ý nghĩa |
|---|---------|
| Entry ID | Mail gốc |
| To | Người nhận chuyển tiếp (bắt buộc) |
| Body | Ghi chú thêm |
| Send Immediately | Gửi ngay hay không |

---

### 5.7. Save All Attachments / Save Attachment

#### Save All Attachments (hay dùng hơn)

| Ô | Ý nghĩa |
|---|---------|
| Entry ID | Mail có file đính kèm |
| Save Directory | Thư mục trên máy worker |
| Skip Embedded | `true` = bỏ ảnh nằm trong chữ ký / body |
| Overwrite | `true` = ghi đè cùng tên; `false` = tạo `ten_2.ext` |

Trả về danh sách file đã lưu (`SavedFiles`, `SavedCount`).

#### Save Attachment

Giống trên nhưng chỉ một file: cần thêm **Attachment Key** (tên hoặc chỉ số đính kèm).

---

### 5.8. Save Mail — lưu thư ra file `.msg`

**Operation:** `Save Mail`

| Ô | Ý nghĩa |
|---|---------|
| Entry ID | Mail cần lưu |
| Save Directory + File Name | Hoặc dùng Save Path đầy đủ |
| File Name | Có thể dùng placeholder: `{subject}`, `{date}`, `{time}`, `{entryId}` |
| Overwrite | Ghi đè hay không |

**Muốn lưu cả chuỗi thư trao đổi?** → dùng **Save Conversation Mails** (mục 6).

---

### 5.9. Mark As Read / Move Mail / Delete Mail

| Operation | Ô chính | Việc làm |
|-----------|---------|----------|
| **Mark As Read** | Entry ID + Is Read | Đánh dấu đã đọc / chưa đọc |
| **Move Mail** | Entry ID + Destination Folder Path | Chuyển sang thư mục khác |
| **Delete Mail** | Entry ID + Permanent | Xóa (vĩnh viễn nếu Permanent = true) |

---

## 6. Các operation còn lại

### 6.1. Thư mục & cửa sổ

| Operation | Việc làm |
|-----------|----------|
| **List Folders** | Liệt kê thư mục con (mặc định dưới Inbox) |
| **Open Folder** | Đặt thư mục hiện tại trên Explorer Outlook |
| **Get Selected Mail** | Lấy mail đang chọn trên Outlook (máy worker) |
| **Display Mail** | Mở cửa sổ xem mail (Inspector) |
| **Activate Outlook** | Đưa cửa sổ Outlook lên trước |
| **Close Inspector** | Đóng cửa sổ email; `saveOption`: discard / save / prompt |
| **Close All Inspectors** | Đóng mọi cửa sổ email đang mở |

### 6.2. Conversation (chuỗi thư)

| Operation | Việc làm |
|-----------|----------|
| **Get Conversation** | Liệt kê các mail trong thread |
| **Save Conversation Mails** | Lưu cả thread ra nhiều file `.msg` (nên có `{index}` trong tên file) |
| **Capture Conversation** | Chụp ảnh cả thread (png) |

### 6.3. Chụp ảnh & thông tin session

| Operation | Việc làm |
|-----------|----------|
| **Capture Mail** | Chụp ảnh 1 email (thường `png`) |
| **Get Session Info** | Profile, user, store đang dùng |
| **Function List** | Danh sách hàm server (cho IT) |
| **Kill All Sessions** | Đóng hết session Outlook API trên host (cẩn thận) |

### 6.4. Gửi phím (nâng cao)

| Operation | Việc làm |
|-----------|----------|
| **Send Keys** | Gửi một chuỗi phím kiểu `.NET SendKeys` (`{ENTER}`, `^s`, …) |
| **Send Key Sequence** | Nhiều bước cách `\|\|`, có `{WAIT:ms}` |

Chỉ dùng khi IT hướng dẫn — dễ ảnh hưởng cửa sổ đang focus trên máy worker.

---

## 7. Lỗi thường gặp

| Hiện tượng | Cách xử lý |
|------------|------------|
| Không kết nối được | Kiểm tra Outlook đã cài trên worker; Connect lại |
| Thiếu Entry ID | Chạy List/Search trước, map `entryId` sang node sau |
| Không thấy đính kèm | Thử Save All Attachments; tắt Skip Embedded nếu cần ảnh trong body |
| Disconnect nhưng Outlook vẫn mở | Đúng thiết kế khi attach — dùng Close Inspector nếu chỉ muốn đóng cửa sổ mail |
| Session timeout | Connect lại; tăng Idle Timeout nếu cần |
| Kill All Sessions | Chỉ dùng khi dọn phiên — có thể ảnh hưởng Outlook đang chạy |

---

## Checklist nhanh lần đầu

1. Outlook desktop sẵn trên worker  
2. **RM Init** → Base URL, API Key, Session ID  
3. **Connect** (Attach Existing = true)  
4. **List Mails** thư mục Inbox, Max Count = 5  
5. **Read Mail** với một Entry ID  
6. **Disconnect**

Chúc bạn dựng workflow mail suôn sẻ.
