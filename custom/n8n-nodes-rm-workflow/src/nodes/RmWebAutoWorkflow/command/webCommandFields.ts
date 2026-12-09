import type { INodeProperties } from 'n8n-workflow';

import { operationsWithParamKind } from './webCommandRegistry';

function op(...operations: string[]): INodeProperties['displayOptions'] {
	return {
		show: {
			operation: operations,
		},
	};
}

const SELECTOR_OPS = operationsWithParamKind(
	'selector',
	'selectorForce',
	'selectorValue',
	'selectorText',
	'selectorKey',
	'selectorSelectValue',
	'selectorAttribute',
	'screenshotElement',
	'setInputFiles',
	'waitSelector',
	'clickAndWaitForDownload',
);
/** Ops hỗ trợ iframe — gửi frameSelector trong paramObject. */
const FRAME_SELECTOR_OPS = operationsWithParamKind(
	'selector',
	'selectorForce',
	'selectorValue',
	'selectorText',
	'selectorKey',
	'selectorSelectValue',
	'selectorAttribute',
	'screenshotElement',
	'setInputFiles',
	'waitSelector',
	'queryElements',
	'queryHtml',
	'clickAndWaitForDownload',
);
const SELECTOR_VALUE_OPS = operationsWithParamKind('selectorValue');
const SELECTOR_TEXT_OPS = operationsWithParamKind('selectorText');
const SELECTOR_KEY_OPS = operationsWithParamKind('selectorKey');
const SELECTOR_SELECT_OPS = operationsWithParamKind('selectorSelectValue');
const SELECTOR_ATTR_OPS = operationsWithParamKind('selectorAttribute');
const URL_OPS = operationsWithParamKind('navigate', 'newPage', 'fetchApi');
const FETCH_API_OPS = operationsWithParamKind('fetchApi');
const TIMEOUT_ONLY_OPS = operationsWithParamKind(
	'timeoutOnly',
	'selector',
	'selectorForce',
	'selectorValue',
	'selectorText',
	'selectorKey',
	'selectorSelectValue',
	'selectorAttribute',
	'screenshotElement',
	'setInputFiles',
	'navigate',
	'fetchApi',
	'downloadActivePage',
	'clickAndWaitForDownload',
	'waitForDownload',
);
const QUERY_OPS = operationsWithParamKind('queryElements', 'queryHtml');
const FILE_PATH_OPS = operationsWithParamKind(
	'filePathEncoding',
	'scriptFile',
	'downloadActivePage',
	'clickAndWaitForDownload',
	'waitForDownload',
);
const WAIT_SELECTOR_OPS = operationsWithParamKind('waitSelector');
const WAIT_LOAD_OPS = operationsWithParamKind('waitLoadState');
const WAIT_TIMEOUT_OPS = operationsWithParamKind('waitTimeout');
const SCREENSHOT_OPS = operationsWithParamKind('screenshot');
const SCRIPT_EVAL_OPS = operationsWithParamKind('scriptEvaluate');
const SCRIPT_FILE_OPS = operationsWithParamKind('scriptFile');
const SCRIPT_RUN_OPS = operationsWithParamKind('scriptRun');
const PAGE_INDEX_OPS = operationsWithParamKind('pageIndex');
const KEEP_PAGE_INDEX_OPS = operationsWithParamKind('keepPageIndex');
const FORCE_OPS = operationsWithParamKind('selectorForce', 'clickAndWaitForDownload');
const DOWNLOAD_ACTIVE_OPS = operationsWithParamKind('downloadActivePage');
const DOWNLOAD_FILE_NAME_OPS = operationsWithParamKind(
	'downloadActivePage',
	'clickAndWaitForDownload',
	'waitForDownload',
);

/** Field bổ sung cho POST /web-auto/command (không gồm block Connect). */
export function getWebCommandShortcutProperties(): INodeProperties[] {
	return [
		{
			displayName: 'Selector / 选择器',
			name: 'selector',
			type: 'string',
			default: '',
			placeholder: '#username, text=Đăng nhập, xpath=//button',
			description:
				'Playwright selector: CSS (#id, .class), text=..., xpath=..., v.v. Dùng cho Click, Fill, Wait, …. / Playwright 选择器：CSS（#id、.class）、text=...、xpath=... 等。用于 Click、Fill、Wait 等。',
			displayOptions: op(...SELECTOR_OPS),
		},
		{
			displayName: 'URL / URL',
			name: 'url',
			type: 'string',
			default: '',
			placeholder: 'https://example.com/path',
			description:
				'URL đích (Navigate, Fetch API) hoặc URL mở tab mới (New Page). / 目标 URL（Navigate、Fetch API）或新标签 URL（New Page）。',
			displayOptions: op(...URL_OPS),
		},
		{
			displayName: 'Phương thức HTTP / HTTP 方法',
			name: 'httpMethod',
			type: 'options',
			options: [
				{ name: 'GET', value: 'GET' },
				{ name: 'POST', value: 'POST' },
				{ name: 'PUT', value: 'PUT' },
				{ name: 'PATCH', value: 'PATCH' },
				{ name: 'DELETE', value: 'DELETE' },
				{ name: 'HEAD', value: 'HEAD' },
			],
			default: 'GET',
			description: 'Phương thức HTTP (Fetch API). Mặc định GET. / HTTP 方法（Fetch API）。默认 GET。',
			displayOptions: op(...FETCH_API_OPS),
		},
		{
			displayName: 'Headers JSON / Headers JSON',
			name: 'headersJson',
			type: 'string',
			default: '',
			placeholder: '{"Content-Type":"application/json"}',
			description:
				'JSON object header HTTP (Fetch API). Ví dụ Content-Type cho POST JSON. / HTTP 头 JSON 对象（Fetch API）。例如 POST JSON 的 Content-Type。',
			displayOptions: op(...FETCH_API_OPS),
		},
		{
			displayName: 'Request Body / 请求体',
			name: 'requestBody',
			type: 'string',
			typeOptions: { rows: 4 },
			default: '',
			placeholder: '{"keyword":"RMIV","page":1}',
			description:
				'Body request (JSON/text). Bỏ qua với GET/HEAD (Fetch API). / 请求体（JSON/text）。GET/HEAD 可忽略（Fetch API）。',
			displayOptions: op(...FETCH_API_OPS),
		},
		{
			displayName: 'Fail On HTTP Error / HTTP 错误时失败',
			name: 'failOnHttpError',
			type: 'boolean',
			default: false,
			description:
				'true = lỗi khi HTTP status không phải 2xx/3xx (Fetch API). / true = HTTP 状态非 2xx/3xx 时失败（Fetch API）。',
			displayOptions: op(...FETCH_API_OPS),
		},
		{
			displayName: 'Tên file / 文件名',
			name: 'downloadFileName',
			type: 'string',
			default: '',
			placeholder: 'PO-4500715007.pdf',
			description:
				'Tên file khi File Path là thư mục. Để trống = tên từ browser / Content-Disposition / download.pdf. / File Path 为目录时的文件名。留空 = 浏览器建议名 / Content-Disposition / download.pdf。',
			displayOptions: op(...DOWNLOAD_FILE_NAME_OPS),
		},
		{
			displayName: 'Fail On HTTP Error / HTTP 错误时失败',
			name: 'downloadFailOnHttpError',
			type: 'boolean',
			default: true,
			description:
				'true = lỗi khi HTTP status không phải 2xx/3xx (Download Active Page To File). Mặc định true. / true = HTTP 状态非 2xx/3xx 时失败（Download Active Page To File）。默认 true。',
			displayOptions: op(...DOWNLOAD_ACTIVE_OPS),
		},
		{
			displayName: 'Require PDF Signature / 校验 PDF 签名',
			name: 'requirePdfSignature',
			type: 'boolean',
			default: true,
			description:
				'true = kiểm tra header %PDF trước khi lưu (tránh lưu nhầm HTML). false = lưu mọi bytes (Download Active Page To File). / true = 保存前检查 %PDF 头（避免误存 HTML）。false = 保存任意字节（Download Active Page To File）。',
			displayOptions: op(...DOWNLOAD_ACTIVE_OPS),
		},
		{
			displayName: 'Value / 值',
			name: 'textValue',
			type: 'string',
			default: '',
			description:
				'Giá trị điền vào input/textarea (Fill) hoặc option value/label (Select Option). / 填入 input/textarea（Fill）或 option value/label（Select Option）的值。',
			displayOptions: op(...SELECTOR_VALUE_OPS, ...SELECTOR_SELECT_OPS),
		},
		{
			displayName: 'Text / 文本',
			name: 'typeText',
			type: 'string',
			default: '',
			description: 'Chuỗi gõ từng ký tự (Type). / 逐字输入的字符串（Type）。',
			displayOptions: op(...SELECTOR_TEXT_OPS),
		},
		{
			displayName: 'Key / 键',
			name: 'pressKey',
			type: 'string',
			default: 'Enter',
			placeholder: 'Enter, Tab, ArrowDown',
			description: 'Tên phím Playwright (Press). / Playwright 按键名（Press）。',
			displayOptions: op(...SELECTOR_KEY_OPS),
		},
		{
			displayName: 'Attribute Name / 属性名',
			name: 'attributeName',
			type: 'string',
			default: '',
			placeholder: 'href, value, data-id',
			description: 'Tên thuộc tính HTML cần đọc (Get Attribute). / 要读取的 HTML 属性名（Get Attribute）。',
			displayOptions: op(...SELECTOR_ATTR_OPS),
		},
		{
			displayName: 'Force Click / 强制点击',
			name: 'forceClick',
			type: 'boolean',
			default: false,
			description:
				'Click kể cả khi element bị che (overlay). Mặc định false. / 即使元素被遮挡也点击。默认 false。',
			displayOptions: op(...FORCE_OPS),
		},
		{
			displayName: 'Query Type / 查询类型',
			name: 'queryType',
			type: 'options',
			options: [
				{ name: 'ID', value: 'id' },
				{ name: 'Class', value: 'class' },
				{ name: 'XPath', value: 'xpath' },
				{ name: 'CSS', value: 'css' },
				{ name: 'Tag / Element', value: 'tag' },
			],
			default: 'css',
			description: 'Kiểu truy vấn element: id, class, xpath, css, tag. / 元素查询类型：id、class、xpath、css、tag。',
			displayOptions: op(...QUERY_OPS),
		},
		{
			displayName: 'Query Value / 查询值',
			name: 'queryValue',
			type: 'string',
			default: '',
			placeholder: 'div.item > a, main-content, //table',
			description:
				'Giá trị truy vấn tương ứng queryType (Find Elements, Get HTML). / 对应 queryType 的查询值（Find Elements、Get HTML）。',
			displayOptions: op(...QUERY_OPS),
		},
		{
			displayName: 'Value Kind / 值类型',
			name: 'valueKind',
			type: 'string',
			default: 'innerText',
			placeholder: 'innerText, href, value',
			description:
				'Thuộc tính lấy từ mỗi element tìm được (Find Elements). Mặc định innerText. / 从每个匹配元素读取的属性（Find Elements）。默认 innerText。',
			displayOptions: op(...operationsWithParamKind('queryElements')),
		},
		{
			displayName: 'Outer HTML / 外部 HTML',
			name: 'outerHtml',
			type: 'boolean',
			default: false,
			description:
				'true = outer HTML; false = inner HTML (Get HTML). / true = outer HTML；false = inner HTML（Get HTML）。',
			displayOptions: op(...operationsWithParamKind('queryHtml')),
		},
		{
			displayName: 'File Path / 文件路径',
			name: 'filePath',
			type: 'string',
			default: '',
			placeholder: 'D:\\temp\\po.pdf hoặc E:\\History\\NEXUS\\DATA\\',
			description:
				'Đường dẫn trên máy worker (không phải máy gọi API). Download: file đích hoặc thư mục (kèm File Name). / worker 机器路径（不是调用方）。下载：目标文件或目录（配合 File Name）。',
			displayOptions: op(...FILE_PATH_OPS, ...operationsWithParamKind('setInputFiles')),
		},
		{
			displayName: 'Encoding Name / 编码名称',
			name: 'encodingName',
			type: 'string',
			default: 'utf-8',
			description:
				'Mã hóa khi lưu HTML (Download Full HTML). Mặc định utf-8. / 保存 HTML 时的编码（Download Full HTML）。默认 utf-8。',
			displayOptions: op(...operationsWithParamKind('filePathEncoding')),
		},
		{
			displayName: 'Wait State / 等待状态',
			name: 'waitState',
			type: 'options',
			options: [
				{ name: 'Visible', value: 'visible' },
				{ name: 'Attached', value: 'attached' },
				{ name: 'Hidden', value: 'hidden' },
				{ name: 'Detached', value: 'detached' },
			],
			default: 'visible',
			description:
				'Trạng thái chờ selector (Wait For Selector). Mặc định visible. / 等待选择器的状态（Wait For Selector）。默认 visible。',
			displayOptions: op(...WAIT_SELECTOR_OPS),
		},
		{
			displayName: 'Load State / 加载状态',
			name: 'loadState',
			type: 'options',
			options: [
				{ name: 'Load', value: 'load' },
				{ name: 'DOM Content Loaded', value: 'domcontentloaded' },
				{ name: 'Network Idle', value: 'networkidle' },
				{ name: 'Commit', value: 'commit' },
			],
			default: 'load',
			description:
				'Trạng thái tải trang (Wait For Load State). Mặc định load. / 页面加载状态（Wait For Load State）。默认 load。',
			displayOptions: op(...WAIT_LOAD_OPS),
		},
		{
			displayName: 'Wait (Ms) / 等待（毫秒）',
			name: 'waitMs',
			type: 'number',
			typeOptions: { minValue: 0 },
			default: 1000,
			description:
				'Thời gian chờ cố định (Wait For Timeout), đơn vị millisecond. / 固定等待时间（Wait For Timeout），单位毫秒。',
			displayOptions: op(...WAIT_TIMEOUT_OPS),
		},
		{
			displayName: 'Timeout (Ms) / 超时（毫秒）',
			name: 'timeoutMs',
			type: 'number',
			typeOptions: { minValue: 0 },
			default: 0,
			placeholder: '0 = dùng Default Timeout lúc Connect',
			description:
				'Timeout thao tác/navigation (ms). Để 0 hoặc trống = không gửi, server dùng defaultTimeoutMs lúc connect. / 操作/导航超时（ms）。0 或空 = 不发送，服务器使用 connect 时的 defaultTimeoutMs。',
			displayOptions: op(...TIMEOUT_ONLY_OPS, ...WAIT_SELECTOR_OPS, ...WAIT_LOAD_OPS),
		},
		{
			displayName: 'Dùng Frame Selector / 使用 Frame Selector',
			name: 'useFrameSelector',
			type: 'boolean',
			default: false,
			description:
				'Bật khi element nằm trong iframe. Tắt = page chính (không gửi frameSelector). / 目标在 iframe 内时开启。关闭 = 主页面（不发送 frameSelector）。',
			displayOptions: op(...FRAME_SELECTOR_OPS),
		},
		{
			displayName: 'Frame Selector / Frame Selector',
			name: 'frameSelector',
			type: 'string',
			default: '',
			placeholder: 'iframe#content, iframe >> nth=1, //*[@id="x"]/iframe',
			description:
				'Selector iframe chứa element (CSS, XPath, iframe >> nth=N, nested bằng >>). / 包含目标元素的 iframe 选择器（CSS、XPath、iframe >> nth=N、嵌套用 >>）。',
			displayOptions: {
				show: {
					operation: FRAME_SELECTOR_OPS,
					useFrameSelector: [true],
				},
			},
		},
		{
			displayName: 'Type Delay (Ms) / 输入延迟（毫秒）',
			name: 'delayMs',
			type: 'number',
			typeOptions: { minValue: 0 },
			default: 0,
			description: 'Độ trễ giữa các ký tự khi Type (ms). 0 = không trễ. / Type 时字符间隔（ms）。0 = 无延迟。',
			displayOptions: op(...SELECTOR_TEXT_OPS),
		},
		{
			displayName: 'Full Page / 整页',
			name: 'fullPage',
			type: 'boolean',
			default: false,
			description:
				'true = chụp toàn bộ trang cuộn; false = chỉ viewport (Screenshot). / true = 截取可滚动整页；false = 仅视口（Screenshot）。',
			displayOptions: op(...SCREENSHOT_OPS),
		},
		{
			displayName: 'Script / 脚本',
			name: 'script',
			type: 'string',
			typeOptions: { rows: 4 },
			default: '',
			placeholder: '() => document.title',
			description:
				'Hàm JavaScript chạy trên trang (Evaluate / Run JavaScript). / 在页面运行的 JavaScript 函数（Evaluate / Run JavaScript）。',
			displayOptions: op(...SCRIPT_EVAL_OPS),
		},
		{
			displayName: 'Arg JSON / 参数 JSON',
			name: 'argJson',
			type: 'string',
			default: '',
			placeholder: 'null hoặc {"key":"value"}',
			description:
				'JSON đối số truyền vào script (Evaluate, Run JS File, Run Script). / 传入脚本的参数 JSON（Evaluate、Run JS File、Run Script）。',
			displayOptions: op(...SCRIPT_EVAL_OPS, ...SCRIPT_FILE_OPS, ...SCRIPT_RUN_OPS),
		},
		{
			displayName: 'Code / 代码',
			name: 'scriptCode',
			type: 'string',
			typeOptions: { rows: 6 },
			default: '',
			description:
				'Mã kiểu DevTools Console (Run Script). Biến __arg từ argJson. / 类 DevTools Console 代码（Run Script）。变量 __arg 来自 argJson。',
			displayOptions: op(...SCRIPT_RUN_OPS),
		},
		{
			displayName: 'Page Index / 页索引',
			name: 'pageIndex',
			type: 'number',
			typeOptions: { minValue: 0 },
			default: 0,
			description: 'Chỉ số tab 0-based (Close Page, Switch Page). / 标签页索引（从 0 开始，Close Page、Switch Page）。',
			displayOptions: op(...PAGE_INDEX_OPS),
		},
		{
			displayName: 'Keep Page Index / 保留页索引',
			name: 'keepPageIndex',
			type: 'number',
			typeOptions: { minValue: 0 },
			default: 0,
			description:
				'Chỉ số tab giữ lại khi Close All Pages Except (0-based). Mặc định 0 = tab gốc. / Close All Pages Except 时保留的标签索引（从 0 开始）。默认 0 = 原始标签。',
			displayOptions: op(...KEEP_PAGE_INDEX_OPS),
		},
	];
}
