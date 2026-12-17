# Hướng dẫn dùng RM SAP (người dùng)

Tài liệu này dành cho **người dựng workflow trên n8n**. Bạn thao tác SAP GUI qua các operation có sẵn — không cần viết script SAP.

Node **RM SAP** mở SAP, điền ô, bấm nút, đọc bảng (Grid/Table), xử lý popup, …

> Tài liệu kỹ thuật API: [HUONG-DAN-API-SAP.md](../HUONG-DAN-API-SAP.md)

---

## Mục lục

1. [Bạn cần gì trước khi dùng](#1-bạn-cần-gì-trước-khi-dùng)
2. [Luồng chuẩn](#2-luồng-chuẩn)
3. [SAP Element ID là gì?](#3-sap-element-id-là-gì)
4. [Nhánh Success / Failed](#4-nhánh-success--failed)
5. [Operation hay dùng](#5-operation-hay-dùng)
6. [Grid & Table](#6-grid--table)
7. [Popup, chờ, trạng thái](#7-popup-chờ-trạng-thái)
8. [Các operation còn lại](#8-các-operation-còn-lại)
9. [Lỗi thường gặp](#9-lỗi-thường-gặp)

---

## 1. Bạn cần gì trước khi dùng

| Thứ cần có | Giải thích |
|------------|------------|
| SAP GUI for Windows | Cài trên **máy worker** |
| Scripting SAP được bật | IT bật quyền scripting cho user |
| Worker đang chạy | RMIV.WF.CLIENT đã Start API |
| Base URL + API Key | Từ form worker |
| Session ID | Tạo bằng **RM Init** |
| Tài khoản SAP | Server (tên connection SAP Logon), Client, Username, Password |

**RM Init** có thể bật **Enable SAP Options** để xuất sẵn Server / Client / Username (và thông tin liên quan) vào JSON cho bước Open and Connect.

---

## 2. Luồng chuẩn

```mermaid
flowchart LR
  A[RM Init] --> B[RM SAP<br/>Open and Connect]
  B --> C[Execute T-Code]
  C --> D[Set Text / Click / …]
  D --> E[Disconnect]
```

![Luồng SAP: đăng nhập → T-Code → điền ô → Enter](./images/sap-luong-co-ban.jpg)

1. **RM Init** — Base URL, API Key, Session ID (+ tùy chọn SAP)  
2. **RM SAP → Open and Connect** — đăng nhập SAP  
3. Lặp các lệnh: Execute T-Code, Set Text, Click, …  
4. **Disconnect** khi xong  

### Open and Connect — các ô chính

| Ô | Ví dụ | Ý nghĩa |
|---|--------|---------|
| Server | `PRD` / tên connection Logon | Hệ thống SAP trên SAP Logon |
| Client | `800` | Client SAP |
| Username | `USER01` | User đăng nhập |
| Password | •••••• | Mật khẩu |
| Multi Logon Action | `opt2` | Khi user đã login nơi khác: `opt2` = giữ session khác (thường dùng) |
| Language | `EN` | Ngôn ngữ |
| Idle Timeout | để trống | Không tự ngắt theo ô này nếu để trống |

### Disconnect / dọn session

| Operation | Việc làm |
|-----------|----------|
| **Disconnect** | Đóng **một** session theo Session ID |
| **Session By Account** | Xem session theo server/client/username |
| **Kill By Account** | Đóng hết session của một tài khoản |
| **Kill All Sessions** | Đóng mọi session SAP trên host (cẩn thận) |

---

## 3. SAP Element ID là gì?

Mỗi ô, nút, lưới trên màn hình SAP có một **đường dẫn kỹ thuật** (Element ID), ví dụ:

```text
wnd[0]/usr/ctxtMATNR-LOW
```

Bạn lấy ID bằng cách:

- Dùng **SAP Script Recording** (recorder) rồi copy path, hoặc  
- Nhờ IT / người dựng script cung cấp ID  

Trong node, ô này thường tên **SAP Element ID**.

> Không đoán ID. Sai một ký tự là lệnh không tìm thấy control.

---

## 4. Nhánh Success / Failed

Bật **Nhánh theo Success** để tách luồng OK / lỗi (ví dụ gửi WeCom khi SAP báo lỗi).

![Nhánh Success / Failed](./images/chung-nhanh-success-failed.jpg)

---

## 5. Operation hay dùng

Đọc theo thứ tự này khi mới bắt đầu.

### 5.1. Execute T-Code — mở giao dịch

**Operation:** `Execute T-Code`

| Ô | Ví dụ |
|---|--------|
| Transaction Code | `MM03`, `ME23N`, `VA03` |

Gần như mọi luồng đều bắt đầu bằng bước này sau khi đã Connect.

---

### 5.2. Set Text / Get Text / Clear — làm việc với ô nhập

| Operation | Việc làm |
|-----------|----------|
| **Set Text** | Ghi giá trị vào một ô (cần Element ID + Text Value) |
| **Get Text** | Đọc giá trị hiện tại của ô |
| **Clear** | Xóa nội dung ô |
| **Set Text And Enter** | Ghi rồi nhấn Enter ngay |
| **Set Texts (many)** | Điền **nhiều ô** một lần bằng JSON |

**Ví dụ Set Texts (many)** — ô **Texts (JSON object)**:

```json
{
  "wnd[0]/usr/ctxtMATNR-LOW": "10000001",
  "wnd[0]/usr/ctxtWERKS-LOW": "1000"
}
```

---

### 5.3. Click / Double Click / Send Enter / Send Virtual Key

| Operation | Khi nào dùng |
|-----------|----------------|
| **Click** | Bấm một control theo Element ID |
| **Double Click** | Nháy đúp control |
| **Click By Tooltip** | Bấm theo tooltip (khi biết chữ tooltip) |
| **Send Enter** | Giống nhấn Enter trên màn hình |
| **Send Virtual Key** | Gửi mã phím SAP (VKey) — IT thường cung cấp số |

Nhiều màn hình SAP sau khi điền xong cần **Send Enter** hoặc **Send Virtual Key** để chạy tiếp.

---

### 5.4. Select Tab — chọn tab trên màn hình

| Ô | Ý nghĩa |
|---|---------|
| Tab Strip ID | Path tab strip (có thể để trống nếu Tab ID đủ đầy đủ) |
| Tab ID | Id tab, ví dụ `tabpTABHDT11` hoặc path đầy đủ |

Lấy đúng ID từ recorder.

---

### 5.5. Checkbox / Radio / Combo

| Operation | Việc làm |
|-----------|----------|
| **Set Checkbox** | Tick / bỏ tick một checkbox |
| **Set Checkboxes (many)** | Nhiều checkbox bằng JSON |
| **Get Checkbox** | Đọc trạng thái checkbox |
| **Select Radio** | Chọn radio theo ID |
| **Select By Key** | Chọn combo theo key |
| **Select By Text** | Chọn combo theo chữ hiển thị |
| **Get Selected Key** | Đọc key đang chọn |
| **Get Selected Text** | Đọc chữ đang chọn |
| **Get Options** | Lấy danh sách lựa chọn của combo |

**Ví dụ Set Checkboxes**

```json
{
  "wnd[0]/usr/chk[1,49]": "true",
  "wnd[0]/usr/chk[1,50]": "false"
}
```

---

### 5.6. Điều hướng chung

| Operation | Việc làm |
|-----------|----------|
| **Go Back** | Quay lại (như nút Back) |
| **Reset To Main Menu** | Về menu chính |
| **Open New Session** | Mở session SAP mới |
| **Set Focus** | Đưa focus vào một ô |

---

## 6. Grid & Table

SAP hay hiện dữ liệu dạng **Grid** (ALV) hoặc **Table**. Dưới đây là các lệnh hay dùng.

### 6.1. Grid (ưu tiên nếu màn hình là ALV Grid)

| Operation | Việc làm |
|-----------|----------|
| **Grid — Get Row Count** | Đếm số dòng |
| **Grid — Get Column Names** | Lấy tên cột kỹ thuật |
| **Grid — Get Column Headers** | Lấy tiêu đề cột hiển thị |
| **Grid — Get All Rows** | Lấy toàn bộ dòng |
| **Grid — Get Rows With Headers** | Dòng kèm header |
| **Grid — Get Cell** | Đọc 1 ô (row + column name) |
| **Grid — Set Cell** | Ghi 1 ô |
| **Grid — Select Row** | Chọn một dòng |
| **Grid — Click Cell** | Click một ô |
| **Grid — Double-Click Row** | Nháy đúp dòng |
| **Grid — Scroll To Row** | Cuộn tới dòng |
| **Grid — Get Page** | Lấy theo trang (pageIndex, pageSize) |
| **Grid — Export Excel** | Xuất grid ra Excel trên máy worker |
| **Grid — Export Text** | Xuất grid ra file text |
| **Grid — Press Toolbar Button** | Bấm nút trên thanh công cụ grid |
| **Grid — Get As DataTable** | Lấy dạng bảng dữ liệu |

Ô chung: **Grid ID** (Element ID của lưới).  
Với ô: thêm **Row**, **Column Name**, **Cell Value** (khi ghi).

### 6.2. Table

| Operation | Việc làm |
|-----------|----------|
| **Table — Get Rows** | Lấy các dòng |
| **Table — Get Cell** | Đọc ô (row + **Table Column Index**) |
| **Table — Set Cell** | Ghi ô (row + cột số) |
| **Table — Scroll To Row** | Cuộn tới dòng |

### 6.3. Multi Selection (popup chọn nhiều)

| Operation | Việc làm |
|-----------|----------|
| **Multi Sel — Fill (Popup Open)** | Popup đã mở sẵn → đổ danh sách giá trị |
| **Multi Sel — Open, Fill & Confirm** | Mở popup, đổ giá trị, xác nhận |

Thường cần IT cung cấp `openButtonId`, `cellIdBase`, danh sách items.

---

## 7. Popup, chờ, trạng thái

### 7.1. Chờ (rất hay dùng để ổn định luồng)

| Operation | Việc làm |
|-----------|----------|
| **Wait For Element** | Chờ một control xuất hiện |
| **Wait Until Gone** | Chờ control biến mất |
| **Wait For SAP** | Chờ SAP sẵn sàng |
| **Sleep** | Nghỉ thêm vài trăm/ms (dùng vừa phải) |

### 7.2. Popup

| Operation | Việc làm |
|-----------|----------|
| **Popup — Is Open** | Có popup đang mở không |
| **Popup — Get Title** | Đọc tiêu đề popup |
| **Popup — Get Message** | Đọc nội dung popup |
| **Popup — Confirm** | Bấm đồng ý |
| **Popup — Cancel** | Bấm hủy |
| **Popup — Continue** | Bấm tiếp tục |
| **Popup — Handle** | Xử lý theo action chỉ định |

### 7.3. Thanh trạng thái (status bar)

| Operation | Việc làm |
|-----------|----------|
| **Get Status Text** | Đọc dòng status |
| **Get Status Type** | Loại status |
| **Has Error** | Có lỗi trên status không |

Nên kiểm **Has Error** / **Get Status Text** sau các bước quan trọng (lưu, execute).

Tùy chọn nâng cao (IT hay dùng):

| Operation | Việc làm |
|-----------|----------|
| **Is Success** | Kiểm tra bước trước có thành công theo logic status |
| **Throw If Error** | Có lỗi status thì dừng / báo lỗi ngay |
| **Handle Save File Dialog** | Xử lý hộp thoại Save của Windows khi SAP export |
| **Select Local File Export** | Chọn file/thư mục local khi dialog export xuất hiện |

---

## 8. Các operation còn lại

### 8.1. Tìm control

| Operation | Việc làm |
|-----------|----------|
| **Exists** | Control có tồn tại không |
| **Find Ids** | Tìm ID theo pattern |

### 8.2. Toolbar / Shell / Scroll trang

| Operation | Việc làm |
|-----------|----------|
| **Press Toolbar Button** | Bấm nút toolbar (toolbarId + buttonIndex) |
| **Press Shell Button** | Bấm nút trên GuiShell (shellId + buttonId) |
| **Scroll Page / Reset Scroll** | Cuộn vùng / về đầu |

### 8.3. Tree

| Operation | Việc làm |
|-----------|----------|
| **Tree — Select Node** | Chọn node trên cây |
| **Tree — Select Item** | Chọn item (kèm cột) |
| **Tree — Get Selected Node** | Đọc node đang chọn |
| **Tree — Ensure Visible** | Đảm bảo item hiện trên màn hình |
| **Tree — Double-Click Item** | Nháy đúp item |
| **Tree — Get Item Text** | Đọc chữ của item |

### 8.4. Session thấp cấp, caret & log

| Operation | Việc làm |
|-----------|----------|
| **Connect** | Kết nối session thấp cấp (thường dùng **Open and Connect** thay thế) |
| **Reconnect** | Kết nối lại |
| **Is Session Alive** | Kiểm tra session còn sống |
| **Get Caret Position** | Đọc vị trí con trỏ trong ô |
| **Set Caret Position** | Đặt vị trí con trỏ trong ô |
| **Log** | Gửi log tới logUrl (nếu cấu hình) |

### 8.5. Debug / hỗ trợ IT (ít dùng hàng ngày)

| Operation | Việc làm |
|-----------|----------|
| **Contains Text** | Kiểm tra màn hình có chứa chuỗi text không |
| **Capture Screen** | Chụp màn hình SAP ra file trên worker |
| **Get Window Title** | Đọc tiêu đề cửa sổ |
| **Get Current T-Code** | Đọc T-Code đang mở |
| **Dump Element Tree** | Xuất cây control (chi tiết) — dùng khi tìm Element ID |
| **Dump Element Tree Basic** | Xuất cây control bản rút gọn |
| **Dump User Area Texts** | Xuất text vùng user area |

### 8.6. WeCom gắn trên node SAP (legacy)

| Operation | Việc làm |
|-----------|----------|
| **ROS Wecom Send Message** | Gửi tin qua ROS (API cũ) |
| **Wecom Group Message** | Gửi webhook WeCom trực tiếp |

> Nếu chỉ cần gửi tin nhóm WeCom: dùng node **RM WECOM** — đơn giản hơn, không cần session SAP.

---

## 9. Lỗi thường gặp

| Hiện tượng | Cách xử lý |
|------------|------------|
| Open and Connect thất bại | Kiểm tra Server/Client/User/Pass; scripting đã bật chưa |
| Không tìm thấy Element ID | Copy lại ID từ recorder; màn hình đúng chưa |
| Chạy quá nhanh bị lỗi | Thêm **Wait For Element** / **Wait For SAP** |
| Popup chặn | **Popup — Is Open** rồi Confirm/Cancel |
| Multi logon | Thử `opt2` (giữ session khác) theo hướng dẫn IT |
| Session treo | Disconnect; hoặc Kill By Account khi cần dọn |
| Xuất Excel Grid | Đảm bảo đường dẫn save trên máy worker hợp lệ |

---

## Checklist nhanh lần đầu

1. SAP GUI + scripting OK trên worker  
2. **RM Init** → Base URL, API Key, Session ID  
3. **Open and Connect** với đúng Server/Client/User  
4. **Execute T-Code** thử `MM03` (hoặc T-Code IT chỉ định)  
5. **Set Text** một ô đơn giản + **Send Enter**  
6. **Disconnect**

Khi đã quen, ghép Grid/Table + Wait + kiểm tra Status để luồng ổn định hơn.
