# Bộ tài liệu người dùng — RM Workflow (n8n)

Bốn mục automation chính. Chọn đúng mục bạn cần:

| Mục | Node trên n8n | Tài liệu người dùng | Tài liệu kỹ thuật (IT) |
|-----|---------------|---------------------|-------------------------|
| **File / Excel** | RM FILE AUTO | [HUONG-DAN-NGUOI-DUNG-FILE.md](./HUONG-DAN-NGUOI-DUNG-FILE.md) | [HUONG-DAN-API-FILE.md](../HUONG-DAN-API-FILE.md) |
| **Outlook** | RM OUTLOOK AUTO | [HUONG-DAN-NGUOI-DUNG-OUTLOOK.md](./HUONG-DAN-NGUOI-DUNG-OUTLOOK.md) | [HUONG-DAN-API-OUTLOOK.md](../HUONG-DAN-API-OUTLOOK.md) |
| **SAP** | RM SAP | [HUONG-DAN-NGUOI-DUNG-SAP.md](./HUONG-DAN-NGUOI-DUNG-SAP.md) | [HUONG-DAN-API-SAP.md](../HUONG-DAN-API-SAP.md) |
| **WeCom** | RM WECOM | [HUONG-DAN-NGUOI-DUNG-WECOM.md](./HUONG-DAN-NGUOI-DUNG-WECOM.md) | [HUONG-DAN-API-WECOM.md](../HUONG-DAN-API-WECOM.md) |

## Đọc theo đối tượng

- **Người dựng workflow (không cần biết code):** mở cột **Tài liệu người dùng**.
- **IT / tích hợp HTTP:** mở cột **Tài liệu kỹ thuật**.

## Hình minh họa

Thư mục [images/](./images/) chứa các ảnh minh họa luồng và panel node.

## Quy tắc chung (File / Outlook / SAP)

```mermaid
flowchart LR
  A[RM Init] --> B[Connect / Open and Connect]
  B --> C[Các operation]
  C --> D[Disconnect]
```

**WeCom** không cần Init / Connect — chỉ cần webhook bot nhóm.

## Gợi ý thứ tự học

1. WeCom (đơn giản nhất — gửi tin thử)  
2. File (Write Excel / Find Files)  
3. Outlook (List Mails → Read → Send)  
4. SAP (Open and Connect → T-Code → Set Text)  
