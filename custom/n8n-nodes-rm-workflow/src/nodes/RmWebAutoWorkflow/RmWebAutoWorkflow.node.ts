import {
	NodeConnectionTypes,
	type IExecuteFunctions,
	type INodeExecutionData,
	type INodeProperties,
	type INodeType,
	type INodeTypeDescription,
} from 'n8n-workflow';

import {
	WEB_COMMAND_FUNCTION,
	executeCommandShortcutItem,
	executeDisconnectItem,
	executeKillAllSessionsItem,
	executeSessionCheckItem,
} from './command/webCommandLogic';
import { WEB_COMMAND_DEFINITIONS } from './command/webCommandRegistry';
import { getWebSessionPropertiesForWorkflow } from './connect/webConnectFields';
import { executeConnectItem } from './connect/webConnectLogic';
import {
	assertWebSuccessOrThrow,
	buildWebExecuteOutput,
	getWebSuccessBranchProperties,
	WEB_SUCCESS_BRANCH_OUTPUTS,
} from './shared/webSuccessBranch';

const WEB_COMMAND_OPERATION_KEYS = new Set(Object.keys(WEB_COMMAND_FUNCTION));

export class RmWebAutoWorkflow implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'RM WEB AUTO',
		name: 'rmWebAutoWorkflow',
		icon: 'file:rmWebAutoWorkflow.svg',
		group: ['transform'],
		version: 1,
		description: 'Tự động hóa Website / Web 自动化',
		subtitle: '={{$parameter["operation"]}}',
		defaults: {
			name: 'RM WEB AUTO',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: WEB_SUCCESS_BRANCH_OUTPUTS as unknown as INodeTypeDescription['outputs'],
		outputNames: ['Success', 'Failed'],
		codex: {
			categories: ['RM Workflow'],
			subcategories: {
				'RM Workflow': ['RM Workflow'],
			},
			alias: ['RMW', 'WEB', 'RMWEB', 'RM WEB AUTO', 'Playwright'],
		},
		properties: [
			{
				displayName: 'Thao tác / 操作',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Kết nối / 连接',
						value: 'connect',
						description:
							'POST /web-auto/connect — mở browser Playwright với sessionId (GUID). / POST /web-auto/connect — 用 sessionId (GUID) 打开 Playwright 浏览器。',
						action: 'Kết nối trình duyệt / 连接浏览器',
					},
					{
						name: 'Ngắt kết nối / 断开连接',
						value: 'disconnect',
						description:
							'POST /web-auto/disconnect — đóng browser và giải phóng session. / POST /web-auto/disconnect — 关闭浏览器并释放会话。',
						action: 'Ngắt kết nối session / 断开会话',
					},
					{
						name: 'Kiểm tra session / 检查会话',
						value: 'sessionCheck',
						description:
							'POST /web-auto/session/check — kiểm tra session còn active. / POST /web-auto/session/check — 检查会话是否仍活跃。',
						action: 'Kiểm tra session / 检查会话',
					},
					{
						name: 'Kill tất cả session / 终止所有会话',
						value: 'killAllSessions',
						description:
							'POST /web-auto/session/kill-all — đóng hết browser web (headless + có UI). Không cần sessionId. / POST /web-auto/session/kill-all — 关闭全部 Web 浏览器（headless + 有 UI）。无需 sessionId。',
						action: 'Kill tất cả session web / 终止所有 Web 会话',
					},
					...WEB_COMMAND_DEFINITIONS.map((cmd) => ({
						name: cmd.displayName,
						value: cmd.operation,
						description: cmd.description,
						// One clean label — NDV search matches `name` + `action` (e.g. "wait" → all Wait *).
						action: cmd.displayName,
					})),
				],
				default: 'connect',
			},
			...getWebSuccessBranchProperties(),
			...getWebSessionPropertiesForWorkflow(),
		] as INodeProperties[],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const branchOnSuccess = this.getNodeParameter('branchOnSuccess', 0) as boolean;
		const throwOnSuccessFalse = this.getNodeParameter('throwOnSuccessFalse', 0) as boolean;
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			const operation = this.getNodeParameter('operation', i) as string;
			let item: INodeExecutionData;

			if (operation === 'connect') {
				item = await executeConnectItem(this, i);
			} else if (operation === 'disconnect') {
				item = await executeDisconnectItem(this, i);
			} else if (operation === 'sessionCheck') {
				item = await executeSessionCheckItem(this, i);
			} else if (operation === 'killAllSessions') {
				item = await executeKillAllSessionsItem(this, i);
			} else if (WEB_COMMAND_OPERATION_KEYS.has(operation)) {
				item = await executeCommandShortcutItem(this, i, operation);
			} else {
				throw new Error(`Unsupported operation: ${operation}`);
			}

			if (throwOnSuccessFalse) {
				assertWebSuccessOrThrow(item, operation);
			}
			returnData.push(item);
		}

		return buildWebExecuteOutput(returnData, branchOnSuccess);
	}
}
