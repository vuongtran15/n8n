# Kito — các chỗ sửa trong core n8n

File này ghi lại các thay đổi Kito làm **bên ngoài** thư mục `custom/`, tức là sửa
trực tiếp vào code gốc của n8n. Khi merge `origin/master` (cập nhật n8n), các file
này dễ bị conflict hoặc bị ghi đè mất.

**Sau mỗi lần merge master:** đọc lại từng mục bên dưới, chạy lệnh "Kiểm tra" của
mục đó. Nếu lệnh không ra kết quả như mô tả → chỗ sửa đã bị mất, phải làm lại.

Khi thêm chỗ sửa core mới, thêm một mục vào file này.

---

## 1. Execute Workflow chỉ cho nhập ID (ẩn "From list")

### Mục đích

Ô **Workflow** của node Execute Workflow mặc định có chế độ **From list** — hiện
danh sách mọi workflow user nhìn thấy, user chọn được hết. Kito muốn user chỉ gọi
được sub-workflow **khi biết ID** của nó.

Sửa xong: ô này chỉ còn một ô nhập **Workflow ID**, không còn dropdown chọn chế
độ, không còn danh sách.

### File đã sửa

| File | Sửa gì |
|------|--------|
| `packages/nodes-base/nodes/ExecuteWorkflow/ExecuteWorkflow/ExecuteWorkflow.node.ts` | Property `workflowId` (type `workflowSelector`, version ≥ 1.1): thêm `modes` chỉ có `id`, đổi `default` thành `{ __rl: true, mode: 'id', value: '' }`, đổi `displayName` thành `Workflow ID`, thêm `hint`. Có comment `Kito: ID-only` để tìm. |
| `packages/frontend/editor-ui/src/features/ndv/parameters/composables/useResourceLocatorModes.ts` | Thêm tham số thứ 3 `modesOverride`. Khi có giá trị thì dùng danh sách mode này thay cho mặc định `list` + `id`. Mode đã lưu mà không có trong danh sách thì tự hiển thị theo mode được phép. Trả thêm `hasMultipleModes`. |
| `packages/frontend/editor-ui/src/features/ndv/parameters/components/WorkflowSelectorParameterInput/WorkflowSelectorParameterInput.vue` | Truyền `props.parameter.modes` vào `useResourceLocatorModes`. Chỉ hiện dropdown chọn mode khi `hasMultipleModes` là true. |
| `packages/frontend/editor-ui/src/features/ndv/parameters/composables/useResourceLocatorModes.test.ts` | Test `restricts modes when modesOverride is set and coerces unsupported stored mode`. |

### Kiểm tra sau khi merge

```powershell
# Phải ra dòng có "Kito: ID-only"
rg -n "Kito: ID-only" packages/nodes-base/nodes/ExecuteWorkflow

# Phải ra dòng có modesOverride
rg -n "modesOverride" packages/frontend/editor-ui/src/features/ndv/parameters/composables/useResourceLocatorModes.ts

# Phải ra dòng truyền props.parameter.modes và v-if="hasMultipleModes"
rg -n "parameter.modes|hasMultipleModes" packages/frontend/editor-ui/src/features/ndv/parameters/components/WorkflowSelectorParameterInput/WorkflowSelectorParameterInput.vue

# Test phải pass (chạy trong packages/frontend/editor-ui)
pnpm test src/features/ndv/parameters/composables/useResourceLocatorModes.test.ts --maxWorkers=1
```

Kiểm tra trên UI: mở node Execute Workflow → ô **Workflow ID** không có dropdown
"From list / By ID", bấm vào không hiện danh sách workflow.

Nếu upstream đổi tên/cấu trúc các file trên: tìm lại component render
`type: 'workflowSelector'` (`ParameterInput.vue` → `WorkflowSelectorParameterInput`)
và làm lại theo đúng ý: node khai báo `modes` chỉ có `id`, frontend tôn trọng
`parameter.modes`.

### Ghi chú hành vi

- Node cũ đã lưu kiểu **From list** vẫn chạy bình thường. Lúc chạy, n8n chỉ đọc
  ID trong node (`GenericFunctions.ts` → `getWorkflowInfo` lấy `.value`), không
  quan tâm mode. Mở node cũ ra sẽ thấy ô ID chứa sẵn ID đã chọn trước đó.
- Ẩn danh sách **chỉ là UI**. Quyền gọi thật sự do policy của sub-workflow quyết
  định (mục 2).

---

## 2. Cho phép gọi sub-workflow của người khác bằng ID (`any`)

### Mục đích

Đi cùng mục 1: user biết ID thì gọi được sub-workflow của người khác (khác
owner/project).

### Cấu hình

Không sửa code. Chỉ là biến môi trường trong `docker/kito-n8n/n8n.env`:

```env
N8N_WORKFLOW_CALLER_POLICY_DEFAULT_OPTION=any
```

`docker/kito-n8n/` đang bị **gitignore** → file này **không lên git**. Mỗi
máy/server phải tự đặt biến này, rồi chạy `start-n8n-pm2.bat` (hoặc
`scripts\sync-n8n-env.cmd` rồi restart) để chép sang `packages/cli/bin/.env`.

Giá trị cũ: `workflowsFromSameOwner` (chỉ cùng owner/project gọi được). Muốn quay
lại thì đổi về giá trị này.

### Ghi chú hành vi

- `any` chỉ cho phép **gọi chạy** sub-workflow. **Không** cho xem, sửa, xóa
  workflow của người khác — quyền đó vẫn theo project và role.
- Biến này chỉ là **mặc định**. Sub-workflow nào đã từng mở **Workflow Settings**
  và bấm Save thì đã lưu sẵn policy riêng (thường là `workflowsFromSameOwner`),
  nên vẫn chỉ cho cùng project gọi.
- Ô chọn policy trong Workflow Settings ("This workflow can be called by") chỉ
  hiện khi có license **Sharing** (Enterprise). Bản Community không có ô này.
- Workflow đang gọi sub (cùng owner) không bị ảnh hưởng: `any` chỉ nới quyền,
  không siết lại.

---

## 3. Tìm node: hiện đủ các action cùng node

### Mục đích

Khi tìm trong Node Creator (ví dụ gõ `wait`), một node có nhiều action khớp
(ví dụ 3 action Wait của RM Web Auto) chỉ hiện **1** kết quả, vì kết quả bị gộp
theo node. Kito sửa để gộp theo action, hiện đủ các action.

### File đã sửa

| File | Sửa gì |
|------|--------|
| `packages/frontend/editor-ui/src/features/shared/nodeCreator/nodeCreator.utils.ts` | Hàm `getSearchResultDedupeKey`: gộp kết quả theo key của action thay vì key của node. |

### Kiểm tra sau khi merge

```powershell
rg -n "getSearchResultDedupeKey" packages/frontend/editor-ui/src/features/shared/nodeCreator
```

Kiểm tra trên UI: mở Node Creator, gõ `wait` → thấy đủ các action Wait của các
node RM, không chỉ một.
