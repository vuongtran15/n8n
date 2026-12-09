import type { INodeExecutionData, INodeProperties } from 'n8n-workflow';

export const WEB_SUCCESS_BRANCH_OUTPUTS = `={{!!$parameter.branchOnSuccess ? ['main', 'main'] : ['main']}}`;

export function getWebSuccessBranchProperties(): INodeProperties[] {
	return [
		{
			displayName: 'Phân nhánh khi thành công / 成功时分支',
			name: 'branchOnSuccess',
			type: 'boolean',
			default: false,
			description:
				'Khi bật: 2 output — Success / Failed. Success = envelope.Success === true và (nếu có) Result.Success !== false. Khi tắt: một output cho mọi item. / 启用时：2 个输出 — Success / Failed。Success = envelope.Success === true 且（若有）Result.Success !== false。关闭时：所有 item 走单一输出。',
		},
		{
			displayName: 'Phân nhánh thành công / 成功分支说明',
			name: 'branchOnSuccessInfo',
			type: 'notice',
			default: '',
			displayOptions: {
				show: {
					branchOnSuccess: [true],
				},
			},
			typeOptions: {
				theme: 'info',
			},
			description:
				'Success: HTTP Success=true và (nếu Result có Success) Result.Success=true. Failed: Success=false, Result.Success=false (vd. timeout selector), hoặc Continue On Fail. / Success：HTTP Success=true，且（若 Result 含 Success）Result.Success=true。Failed：Success=false、Result.Success=false（如 selector 超时），或 Continue On Fail。',
		},
		{
			displayName: 'Ném lỗi khi Success = false / Success 为 false 时抛错',
			name: 'throwOnSuccessFalse',
			type: 'boolean',
			default: false,
			description:
				'Khi bật: nếu envelope Success !== true hoặc Result.Success === false thì ném exception. Message ưu tiên Result.Message rồi Message. Vẫn tôn trọng Continue On Fail của n8n. / 启用后：若 envelope Success !== true 或 Result.Success === false 则抛异常。错误信息优先 Result.Message，其次 Message。仍遵循 n8n 的 Continue On Fail。',
		},
	];
}

export function isWebResponseSuccess(item: INodeExecutionData): boolean {
	if (item.json?.Success !== true) return false;
	const result = item.json?.Result;
	if (result !== null && typeof result === 'object' && !Array.isArray(result)) {
		const inner = (result as { Success?: unknown }).Success;
		if (inner === false) return false;
	}
	return true;
}

function pickWebFailureMessage(item: INodeExecutionData): string {
	const result = item.json?.Result;
	if (result !== null && typeof result === 'object' && !Array.isArray(result)) {
		const innerMessage = (result as { Message?: unknown }).Message;
		if (typeof innerMessage === 'string' && innerMessage.trim()) {
			return innerMessage.trim();
		}
	}
	const outerMessage = item.json?.Message;
	if (typeof outerMessage === 'string' && outerMessage.trim()) {
		return outerMessage.trim();
	}
	return 'Success = false';
}

export function assertWebSuccessOrThrow(item: INodeExecutionData, operation: string): void {
	if (isWebResponseSuccess(item)) return;
	throw new Error(`Web ${operation} failed: ${pickWebFailureMessage(item)}`);
}

export function buildWebExecuteOutput(
	items: INodeExecutionData[],
	branchOnSuccess: boolean,
): INodeExecutionData[][] {
	if (!branchOnSuccess) {
		return [items];
	}

	const successItems: INodeExecutionData[] = [];
	const failureItems: INodeExecutionData[] = [];

	for (const item of items) {
		if (isWebResponseSuccess(item)) {
			successItems.push(item);
		} else {
			failureItems.push(item);
		}
	}

	return [successItems, failureItems];
}
