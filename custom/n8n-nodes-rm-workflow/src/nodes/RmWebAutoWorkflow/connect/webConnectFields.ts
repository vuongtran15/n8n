import type { INodeProperties } from 'n8n-workflow';

import { getWebCommandShortcutProperties } from '../command/webCommandFields';

/** Dùng cho mọi operation (kết nối HTTP + sessionId truyền qua input JSON). */
const webSessionCommonFields: Array<Omit<INodeProperties, 'displayOptions'>> = [
	{
		displayName: 'Nguồn trường kết nối / 连接字段来源',
		name: 'connectionFieldsSourceInfo',
		type: 'notice',
		default: '',
		typeOptions: {
			theme: 'info',
		},
		description:
			'Bắt buộc từ JSON input item: baseUrl, apiKey. sessionId bắt buộc cho mọi operation trừ Kill All Sessions. Tùy chọn: requestTimeoutSeconds (giây, mặc định 600 = 10 phút), logUrl. / 必填：来自输入项 JSON 的 baseUrl、apiKey。除 Kill All Sessions 外，所有操作都需要 sessionId。可选：requestTimeoutSeconds（秒，默认 600 = 10 分钟）、logUrl。',
	},
];

const connectOnlyFields: Array<Omit<INodeProperties, 'displayOptions'>> = [
	{
		displayName: 'Loại trình duyệt / 浏览器类型',
		name: 'browserType',
		type: 'options',
		options: [
			{ name: 'Chromium (Playwright bundle)', value: 'chromium' },
			{ name: 'Firefox (Playwright bundle)', value: 'firefox' },
			{ name: 'WebKit (Playwright bundle)', value: 'webkit' },
			{ name: 'Google Chrome (installed)', value: 'chrome' },
			{ name: 'Google Chrome Beta', value: 'chrome-beta' },
			{ name: 'Google Chrome Dev', value: 'chrome-dev' },
			{ name: 'Microsoft Edge (installed)', value: 'msedge' },
			{ name: 'Microsoft Edge Beta', value: 'msedge-beta' },
			{ name: 'Microsoft Edge Dev', value: 'msedge-dev' },
		],
		default: 'chromium',
		description:
			'chromium/firefox/webkit = bundle Playwright. chrome/msedge = trình duyệt đã cài trên máy worker (channel). Xem WEB AUTOMATION API §1. / chromium/firefox/webkit = Playwright 捆绑包。chrome/msedge = worker 机器上已安装的浏览器（channel）。详见 WEB AUTOMATION API §1。',
	},
	{
		displayName: 'Headless / 无头模式',
		name: 'headless',
		type: 'boolean',
		default: false,
		description:
			'true = browser chạy ẩn trên máy worker; false = hiện cửa sổ (cần RDP/màn hình máy server). / true = 在 worker 上无界面运行；false = 显示窗口（需要 RDP/服务器屏幕）。',
	},
	{
		displayName: 'URL khởi đầu / 起始 URL',
		name: 'startUrl',
		type: 'string',
		default: '',
		placeholder: 'https://example.com/login',
		description: 'URL mở ngay sau khi launch browser (tùy chọn). / 启动浏览器后立即打开的 URL（可选）。',
	},
	{
		displayName: 'Chiều rộng viewport / 视口宽度',
		name: 'viewportWidth',
		type: 'number',
		typeOptions: { minValue: 0 },
		default: 1920,
		placeholder: '1920',
		description:
			'Chiều rộng viewport (px). Mặc định 1920. Đặt 0 = không gửi (cần cả Width và Height > 0). / 视口宽度（px）。默认 1920。设为 0 = 不发送（需 Width 与 Height 均 > 0）。',
	},
	{
		displayName: 'Chiều cao viewport / 视口高度',
		name: 'viewportHeight',
		type: 'number',
		typeOptions: { minValue: 0 },
		default: 1080,
		placeholder: '1080',
		description: 'Chiều cao viewport (px). Mặc định 1080. Đặt 0 = không gửi. / 视口高度（px）。默认 1080。设为 0 = 不发送。',
	},
	{
		displayName: 'Slow Mo (Ms) / 慢动作（毫秒）',
		name: 'slowMo',
		type: 'number',
		typeOptions: { minValue: 0 },
		default: 0,
		placeholder: '0 = không gửi',
		description: 'Làm chậm mỗi thao tác Playwright (ms) — hữu ích khi debug. / 减慢每个 Playwright 操作（毫秒）— 便于调试。',
	},
	{
		displayName: 'User Agent / User-Agent',
		name: 'userAgent',
		type: 'string',
		default: '',
		description: 'User-Agent tùy chỉnh (tùy chọn). / 自定义 User-Agent（可选）。',
	},
	{
		displayName: 'Timeout mặc định (Ms) / 默认超时（毫秒）',
		name: 'defaultTimeoutMs',
		type: 'number',
		typeOptions: { minValue: 0 },
		default: 0,
		placeholder: '0 = không gửi (Playwright default)',
		description:
			'Timeout mặc định cho selector/navigation (ms) áp dụng cho session này. / 本会话的 selector/导航默认超时（毫秒）。',
	},
	{
		displayName: 'Timeout nhàn rỗi (phút) / 空闲超时（分钟）',
		name: 'idleTimeoutMinutes',
		type: 'string',
		default: '',
		placeholder: 'Để trống = server mặc định 5 phút',
		description:
			'Phút không có request thì tự đóng browser. Để trống = server dùng mặc định (5 phút). / 无请求多少分钟后自动关闭浏览器。留空 = 服务器默认（5 分钟）。',
	},
];

const showConnect = {
	show: {
		operation: ['connect'],
	},
};

const showKillAll = {
	show: {
		operation: ['killAllSessions'],
	},
};

/** Field RM WEB AUTO (Connect + Command shortcuts). */
export function getWebSessionPropertiesForWorkflow(): INodeProperties[] {
	return [
		...(webSessionCommonFields.map((p) => ({ ...p })) as INodeProperties[]),
		...(connectOnlyFields.map((p) => ({
			...p,
			displayOptions: showConnect,
		})) as INodeProperties[]),
		{
			displayName: 'Lý do / 原因',
			name: 'killAllReason',
			type: 'string',
			default: '',
			placeholder: 'cleanup',
			description:
				'Ghi chú tùy chọn gửi trong body (reason) khi đóng hết session web. / 关闭全部 Web 会话时可选写入 body 的备注（reason）。',
			displayOptions: showKillAll,
		},
		...getWebCommandShortcutProperties(),
	];
}
