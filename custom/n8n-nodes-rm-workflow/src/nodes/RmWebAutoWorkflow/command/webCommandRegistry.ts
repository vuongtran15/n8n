/** Cách build paramObject cho POST /web-auto/command */
export type WebCommandParamKind =
	| 'none'
	| 'navigate'
	| 'timeoutOnly'
	| 'selector'
	| 'selectorForce'
	| 'selectorValue'
	| 'selectorText'
	| 'selectorKey'
	| 'selectorSelectValue'
	| 'selectorAttribute'
	| 'queryElements'
	| 'queryHtml'
	| 'filePath'
	| 'filePathEncoding'
	| 'downloadActivePage'
	| 'clickAndWaitForDownload'
	| 'waitForDownload'
	| 'waitSelector'
	| 'waitLoadState'
	| 'waitTimeout'
	| 'fetchApi'
	| 'screenshot'
	| 'screenshotElement'
	| 'scriptEvaluate'
	| 'scriptFile'
	| 'scriptRun'
	| 'pageIndex'
	| 'keepPageIndex'
	| 'setInputFiles'
	| 'newPage';

export interface WebCommandDefinition {
	operation: string;
	function: string;
	displayName: string;
	description: string;
	action: string;
	params: WebCommandParamKind;
}

/** Một nguồn cho operation → WebAutomationManager function (HTTP reflection). */
export const WEB_COMMAND_DEFINITIONS: WebCommandDefinition[] = [
	// Điều hướng
	{
		operation: 'navigate',
		function: 'Navigate',
		displayName: 'Điều hướng / 导航',
		description:
			'Mở URL đích trong tab đang active. Tham số: url (bắt buộc), timeoutMs (tùy chọn). Trả WebAccessResponse. / 在当前活动标签页打开目标 URL。参数：url（必填）、timeoutMs（可选）。返回 WebAccessResponse。',
		action: 'Điều hướng tới URL / 导航到 URL',
		params: 'navigate',
	},
	{
		operation: 'goBack',
		function: 'GoBack',
		displayName: 'Quay lại / 后退',
		description:
			'Quay lại trang trước trong lịch sử trình duyệt. Tham số timeoutMs tùy chọn. / 浏览器历史后退。timeoutMs 可选。',
		action: 'Quay lại / 后退',
		params: 'timeoutOnly',
	},
	{
		operation: 'goForward',
		function: 'GoForward',
		displayName: 'Tiến tới / 前进',
		description:
			'Tiến tới trang sau trong lịch sử trình duyệt. Tham số timeoutMs tùy chọn. / 浏览器历史前进。timeoutMs 可选。',
		action: 'Tiến tới / 前进',
		params: 'timeoutOnly',
	},
	{
		operation: 'reload',
		function: 'Reload',
		displayName: 'Tải lại / 刷新',
		description: 'Tải lại trang hiện tại. Tham số timeoutMs tùy chọn. / 刷新当前页。timeoutMs 可选。',
		action: 'Tải lại trang / 刷新页面',
		params: 'timeoutOnly',
	},
	// Tương tác
	{
		operation: 'click',
		function: 'Click',
		displayName: 'Click / 点击',
		description:
			'Click element theo Playwright selector (CSS, text=..., xpath=...). Có thể bật force để click kể cả bị che. / 按 Playwright 选择器点击元素（CSS、text=...、xpath=...）。可开启 force 以点击被遮挡元素。',
		action: 'Click phần tử / 点击元素',
		params: 'selectorForce',
	},
	{
		operation: 'doubleClick',
		function: 'DoubleClick',
		displayName: 'Double click / 双击',
		description: 'Double-click element theo selector Playwright. / 按 Playwright 选择器双击元素。',
		action: 'Double-click phần tử / 双击元素',
		params: 'selector',
	},
	{
		operation: 'fill',
		function: 'Fill',
		displayName: 'Điền / 填充',
		description:
			'Điền nhanh giá trị vào input/textarea (không gõ từng ký tự). / 快速填入 input/textarea（非整字输入）。',
		action: 'Điền input / 填充输入框',
		params: 'selectorValue',
	},
	{
		operation: 'type',
		function: 'Type',
		displayName: 'Gõ / 输入',
		description:
			'Gõ từng ký tự vào element. Có delayMs giữa các ký tự (debug). / 逐字输入到元素。可用 delayMs 控制间隔（调试）。',
		action: 'Gõ text / 输入文本',
		params: 'selectorText',
	},
	{
		operation: 'press',
		function: 'Press',
		displayName: 'Nhấn phím / 按键',
		description: 'Nhấn phím trên element (Enter, Tab, ArrowDown, …). / 在元素上按键（Enter、Tab、ArrowDown 等）。',
		action: 'Nhấn phím / 按键',
		params: 'selectorKey',
	},
	{
		operation: 'selectOption',
		function: 'SelectOption',
		displayName: 'Chọn option / 选择选项',
		description:
			'Chọn option trong thẻ <select> theo value hoặc label. / 按 value 或 label 选择 <select> 选项。',
		action: 'Chọn option / 选择选项',
		params: 'selectorSelectValue',
	},
	{
		operation: 'check',
		function: 'Check',
		displayName: 'Tick / 勾选',
		description: 'Tick checkbox theo selector. / 按选择器勾选复选框。',
		action: 'Tick checkbox / 勾选复选框',
		params: 'selector',
	},
	{
		operation: 'uncheck',
		function: 'Uncheck',
		displayName: 'Bỏ tick / 取消勾选',
		description: 'Bỏ tick checkbox theo selector. / 按选择器取消勾选复选框。',
		action: 'Bỏ tick checkbox / 取消勾选',
		params: 'selector',
	},
	{
		operation: 'hover',
		function: 'Hover',
		displayName: 'Hover / 悬停',
		description: 'Di chuột (hover) lên element theo selector. / 按选择器悬停到元素。',
		action: 'Hover phần tử / 悬停元素',
		params: 'selector',
	},
	{
		operation: 'setInputFiles',
		function: 'SetInputFiles',
		displayName: 'Set Input Files / 设置上传文件',
		description:
			'Upload file qua input[type=file]. filePath là đường dẫn trên máy worker (RMIV.WF.CLIENT), không phải máy gọi API. / 通过 input[type=file] 上传文件。filePath 是 worker 机器路径，不是调用方机器路径。',
		action: 'Set input files / 设置上传文件',
		params: 'setInputFiles',
	},
	// Đọc giá trị
	{
		operation: 'getText',
		function: 'GetText',
		displayName: 'Get Text / 获取文本',
		description:
			'Lấy textContent của element. Kết quả trong Result.Value (string). / 获取元素 textContent。结果在 Result.Value（string）。',
		action: 'Get text / 获取文本',
		params: 'selector',
	},
	{
		operation: 'getInnerText',
		function: 'GetInnerText',
		displayName: 'Get Inner Text / 获取 innerText',
		description:
			'Lấy innerText của element (như hiển thị trên màn hình). Result.Value. / 获取元素 innerText（屏幕可见文本）。Result.Value。',
		action: 'Get inner text / 获取 innerText',
		params: 'selector',
	},
	{
		operation: 'getInputValue',
		function: 'GetInputValue',
		displayName: 'Get Input Value / 获取输入值',
		description:
			'Lấy giá trị value của input/textarea. Result.Value. / 获取 input/textarea 的 value。Result.Value。',
		action: 'Get input value / 获取输入值',
		params: 'selector',
	},
	{
		operation: 'getAttribute',
		function: 'GetAttribute',
		displayName: 'Get Attribute / 获取属性',
		description:
			'Lấy thuộc tính HTML (href, value, data-*, …). Result.Value. / 获取 HTML 属性（href、value、data-* 等）。Result.Value。',
		action: 'Get attribute / 获取属性',
		params: 'selectorAttribute',
	},
	{
		operation: 'getTitle',
		function: 'GetTitle',
		displayName: 'Get Title / 获取标题',
		description:
			'Lấy document.title của tab hiện tại. Không cần selector. / 获取当前标签页 document.title。无需 selector。',
		action: 'Get page title / 获取页面标题',
		params: 'none',
	},
	{
		operation: 'getUrl',
		function: 'GetUrl',
		displayName: 'Get URL / 获取 URL',
		description: 'Lấy URL hiện tại của tab active. Result.Value. / 获取活动标签页当前 URL。Result.Value。',
		action: 'Get current URL / 获取当前 URL',
		params: 'none',
	},
	{
		operation: 'getContent',
		function: 'GetContent',
		displayName: 'Get Content / 获取页面内容',
		description:
			'Lấy toàn bộ HTML nội dung trang (page content). Result.Value. / 获取整页 HTML（page content）。Result.Value。',
		action: 'Get page content / 获取页面内容',
		params: 'none',
	},
	{
		operation: 'downloadFullHtml',
		function: 'DownloadFullHtml',
		displayName: 'Download Full HTML / 下载完整 HTML',
		description:
			'Lưu HTML trang ra file trên máy worker. filePath bắt buộc; encodingName mặc định utf-8. / 将页面 HTML 保存到 worker 文件。filePath 必填；encodingName 默认 utf-8。',
		action: 'Download full HTML / 下载完整 HTML',
		params: 'filePathEncoding',
	},
	{
		operation: 'downloadActivePageToFile',
		function: 'DownloadActivePageToFile',
		displayName: 'Download Active Page To File / 下载活动页到文件',
		description:
			'GET URL tab active qua cookie/session browser, ghi bytes ra file trên worker (PDF inline, …). filePath = file hoặc thư mục (+ fileName). / 用浏览器 cookie/session GET 活动标签 URL，将字节写入 worker 文件（PDF 内联等）。filePath = 文件或目录（+ fileName）。',
		action: 'Download active page to file / 下载活动页到文件',
		params: 'downloadActivePage',
	},
	{
		operation: 'clickAndWaitForDownload',
		function: 'ClickAndWaitForDownload',
		displayName: 'Click And Wait For Download / 点击并等待下载',
		description:
			'Click nút/link tải file (attachment), chờ Playwright nhận download, lưu ra máy worker. filePath = file hoặc thư mục (+ fileName). / 点击下载链接/按钮，等待 Playwright 捕获下载并保存到 worker。filePath = 文件或目录（+ fileName）。',
		action: 'Click and wait for download / 点击并等待下载',
		params: 'clickAndWaitForDownload',
	},
	{
		operation: 'waitForDownload',
		function: 'WaitForDownload',
		displayName: 'Wait For Download / 等待下载',
		description:
			'Chờ download sau khi đã Click / thao tác khác (không kèm click). Cùng filePath / fileName / timeoutMs. / 在已 Click/其他操作后等待下载（不附带点击）。参数同 filePath / fileName / timeoutMs。',
		action: 'Wait for download / 等待下载',
		params: 'waitForDownload',
	},
	{
		operation: 'findElements',
		function: 'FindElements',
		displayName: 'Find Elements / 查找元素',
		description:
			'Tìm nhiều element theo queryType (id/class/xpath/css/tag) + queryValue. Trả danh sách Values. / 按 queryType（id/class/xpath/css/tag）+ queryValue 查找多个元素。返回 Values 列表。',
		action: 'Find elements / 查找元素',
		params: 'queryElements',
	},
	{
		operation: 'getHtml',
		function: 'GetHtml',
		displayName: 'Get HTML / 获取 HTML',
		description:
			'Lấy inner/outer HTML của element khớp queryType + queryValue. outerHtml=true lấy outer HTML. / 获取匹配 queryType + queryValue 的元素 inner/outer HTML。outerHtml=true 取 outer HTML。',
		action: 'Get element HTML / 获取元素 HTML',
		params: 'queryHtml',
	},
	{
		operation: 'isVisible',
		function: 'IsVisible',
		displayName: 'Is Visible / 是否可见',
		description: 'Kiểm tra element có hiển thị không. Result.Value (bool). / 检查元素是否可见。Result.Value（bool）。',
		action: 'Is visible / 是否可见',
		params: 'selector',
	},
	{
		operation: 'isChecked',
		function: 'IsChecked',
		displayName: 'Is Checked / 是否已选',
		description:
			'Kiểm tra checkbox/radio có được chọn không. Result.Value (bool). / 检查复选框/单选是否已选。Result.Value（bool）。',
		action: 'Is checked / 是否已选',
		params: 'selector',
	},
	{
		operation: 'isEnabled',
		function: 'IsEnabled',
		displayName: 'Is Enabled / 是否启用',
		description:
			'Kiểm tra element có enabled không. Result.Value (bool). / 检查元素是否启用。Result.Value（bool）。',
		params: 'selector',
		action: 'Is enabled / 是否启用',
	},
	// Chờ
	{
		operation: 'waitForSelector',
		function: 'WaitForSelector',
		displayName: 'Wait For Selector / 等待选择器',
		description:
			'Chờ selector đạt state (visible, attached, hidden, detached). Mặc định state=visible. / 等待选择器达到状态（visible、attached、hidden、detached）。默认 state=visible。',
		action: 'Wait for selector / 等待选择器',
		params: 'waitSelector',
	},
	{
		operation: 'waitForLoadState',
		function: 'WaitForLoadState',
		displayName: 'Wait For Load State / 等待加载状态',
		description:
			'Chờ trạng thái tải trang: load, domcontentloaded, networkidle, …. / 等待页面加载状态：load、domcontentloaded、networkidle 等。',
		action: 'Wait for load state / 等待加载状态',
		params: 'waitLoadState',
	},
	{
		operation: 'waitForTimeout',
		function: 'WaitForTimeout',
		displayName: 'Wait For Timeout / 固定等待',
		description: 'Chờ cố định milliseconds (sleep Playwright). / 固定等待若干毫秒（Playwright sleep）。',
		action: 'Wait fixed time / 固定等待',
		params: 'waitTimeout',
	},
	{
		operation: 'fetchApi',
		function: 'FetchApi',
		displayName: 'Fetch API / Fetch API',
		description:
			'Gửi HTTP(S) qua cookie/session browser hiện tại (sau login). Trả Result.StatusCode, Body, HeadersJson. / 使用当前浏览器 cookie/session 发送 HTTP(S)（登录后）。返回 Result.StatusCode、Body、HeadersJson。',
		action: 'Fetch API in session / 在会话中 Fetch API',
		params: 'fetchApi',
	},
	// Ảnh chụp
	{
		operation: 'screenshot',
		function: 'Screenshot',
		displayName: 'Screenshot / 截图',
		description:
			'Chụp màn hình tab hiện tại. fullPage=true chụp toàn trang. Result.ContentBase64 (PNG). / 截取当前标签页。fullPage=true 截整页。Result.ContentBase64（PNG）。',
		action: 'Screenshot page / 页面截图',
		params: 'screenshot',
	},
	{
		operation: 'screenshotElement',
		function: 'ScreenshotElement',
		displayName: 'Screenshot Element / 元素截图',
		description:
			'Chụp ảnh một element theo selector. Result.ContentBase64. / 按选择器截取单个元素。Result.ContentBase64。',
		action: 'Screenshot element / 元素截图',
		params: 'screenshotElement',
	},
	// JavaScript
	{
		operation: 'evaluate',
		function: 'Evaluate',
		displayName: 'Evaluate / 执行 JavaScript',
		description:
			'Chạy hàm JavaScript trên trang (Playwright Evaluate). script là hàm JS; argJson là JSON đối số. / 在页面上运行 JavaScript（Playwright Evaluate）。script 为 JS 函数；argJson 为参数 JSON。',
		action: 'Evaluate JavaScript / 执行 JavaScript',
		params: 'scriptEvaluate',
	},
	{
		operation: 'runJavaScript',
		function: 'RunJavaScript',
		displayName: 'Run JavaScript / 运行 JavaScript',
		description:
			'Alias Evaluate — chạy script JS trên trang. Result.ResultJson. / Evaluate 别名 — 在页面运行 JS。Result.ResultJson。',
		action: 'Run JavaScript / 运行 JavaScript',
		params: 'scriptEvaluate',
	},
	{
		operation: 'runJavaScriptFile',
		function: 'RunJavaScriptFile',
		displayName: 'Run JavaScript File / 运行 JS 文件',
		description:
			'Chạy file .js trên máy worker. filePath bắt buộc; argJson tùy chọn. / 在 worker 上运行 .js 文件。filePath 必填；argJson 可选。',
		action: 'Run JS file / 运行 JS 文件',
		params: 'scriptFile',
	},
	{
		operation: 'runScript',
		function: 'RunScript',
		displayName: 'Run Script / 运行控制台脚本',
		description:
			'Chạy mã kiểu DevTools Console. Biến __arg từ argJson. Result.ResultJson. / 运行类 DevTools Console 代码。变量 __arg 来自 argJson。Result.ResultJson。',
		action: 'Run console script / 运行控制台脚本',
		params: 'scriptRun',
	},
	// Tab
	{
		operation: 'clickAndWaitForNewPage',
		function: 'ClickAndWaitForNewPage',
		displayName: 'Click And Wait For New Page / 点击并等待新标签页',
		description:
			'Click trên tab active và chờ tab/cửa sổ mới (window.open, target=_blank). Tab mới → active. Result.Value JSON. / 在活动标签点击并等待新标签/窗口（window.open、target=_blank）。新标签变为活动。Result.Value JSON。',
		action: 'Click and wait for new page / 点击并等待新标签页',
		params: 'selectorForce',
	},
	{
		operation: 'waitForNewPage',
		function: 'WaitForNewPage',
		displayName: 'Wait For New Page / 等待新标签页',
		description:
			'Chờ tab mới xuất hiện (đã Click trước đó, không kèm click). Tab mới → active. Result.Value JSON. / 等待新标签出现（先前已 Click，不附带点击）。新标签变为活动。Result.Value JSON。',
		action: 'Wait for new page / 等待新标签页',
		params: 'timeoutOnly',
	},
	{
		operation: 'newPage',
		function: 'NewPage',
		displayName: 'New Page / 新建标签页',
		description: 'Mở tab mới; url tùy chọn. Tab mới trở thành active. / 打开新标签；url 可选。新标签变为活动。',
		action: 'Open new tab / 打开新标签页',
		params: 'newPage',
	},
	{
		operation: 'closePage',
		function: 'ClosePage',
		displayName: 'Close Page / 关闭标签页',
		description: 'Đóng tab theo chỉ số pageIndex (0-based). / 按 pageIndex（从 0 开始）关闭标签页。',
		action: 'Close tab / 关闭标签页',
		params: 'pageIndex',
	},
	{
		operation: 'closeAllPagesExcept',
		function: 'CloseAllPagesExcept',
		displayName: 'Close All Pages Except / 关闭其余标签页',
		description:
			'Đóng tất cả tab trừ tab giữ lại (mặc định keepPageIndex=0). Tab giữ → active. Result.Value JSON. / 关闭除保留标签外的全部标签（默认 keepPageIndex=0）。保留标签变为活动。Result.Value JSON。',
		action: 'Close all pages except / 关闭其余标签页',
		params: 'keepPageIndex',
	},
	{
		operation: 'switchPage',
		function: 'SwitchPage',
		displayName: 'Switch Page / 切换标签页',
		description: 'Chuyển sang tab theo pageIndex (0-based). / 按 pageIndex（从 0 开始）切换标签页。',
		action: 'Switch tab / 切换标签页',
		params: 'pageIndex',
	},
	{
		operation: 'listPages',
		function: 'ListPages',
		displayName: 'List Pages / 列出标签页',
		description:
			'Liệt kê tất cả tab: index, url, active. Result.ResultJson. / 列出全部标签：index、url、active。Result.ResultJson。',
		action: 'List tabs / 列出标签页',
		params: 'none',
	},
];

export const WEB_COMMAND_FUNCTION: Record<string, string> = Object.fromEntries(
	WEB_COMMAND_DEFINITIONS.map((d) => [d.operation, d.function]),
);

export const WEB_COMMAND_PARAM_KIND: Record<string, WebCommandParamKind> = Object.fromEntries(
	WEB_COMMAND_DEFINITIONS.map((d) => [d.operation, d.params]),
);

/** Gom operation theo param kind (cho displayOptions field). */
export function operationsWithParamKind(...kinds: WebCommandParamKind[]): string[] {
	return WEB_COMMAND_DEFINITIONS.filter((d) => kinds.includes(d.params)).map((d) => d.operation);
}
