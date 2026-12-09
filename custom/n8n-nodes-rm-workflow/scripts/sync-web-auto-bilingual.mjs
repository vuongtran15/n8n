/**
 * Sync RM WEB AUTO translations/vi + translations/zh to the same bilingual (VI / ZH)
 * strings from compiled node source. Run after `tsc` (or `pnpm build` without generate).
 *
 * Usage: node scripts/sync-web-auto-bilingual.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

const { RmWebAutoWorkflow } = require(
	join(root, 'dist', 'nodes', 'RmWebAutoWorkflow', 'RmWebAutoWorkflow.node.js'),
);

/** Escape `{` / `}` / `@` so vue-i18n message compiler treats them as literals. */
function escapeForVueI18n(text) {
	if (!text || typeof text !== 'string') return text;
	if (!/[{}@]/.test(text)) return text;
	const OPEN = '\u0000LB\u0000';
	const CLOSE = '\u0000RB\u0000';
	const AT = '\u0000AT\u0000';
	return text
		.replace(/\}/g, CLOSE)
		.replace(/\{/g, OPEN)
		.replace(/@/g, AT)
		.replaceAll(CLOSE, "{'}'}")
		.replaceAll(OPEN, "{'{'}")
		.replaceAll(AT, "{'@'}");
}

function escapeDeep(value) {
	if (typeof value === 'string') return escapeForVueI18n(value);
	if (Array.isArray(value)) return value.map(escapeDeep);
	if (value && typeof value === 'object') {
		return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, escapeDeep(v)]));
	}
	return value;
}

function propertyToNodeView(prop) {
	const entry = {};
	if (prop.displayName) entry.displayName = prop.displayName;
	if (prop.description) entry.description = prop.description;
	if (prop.placeholder) entry.placeholder = prop.placeholder;
	if (prop.hint) entry.hint = prop.hint;
	if (prop.type === 'options' && Array.isArray(prop.options)) {
		entry.options = {};
		for (const opt of prop.options) {
			const optEntry = {};
			if (opt.name) optEntry.displayName = opt.name;
			if (opt.description) optEntry.description = opt.description;
			if (opt.action) optEntry.action = opt.action;
			entry.options[opt.value] = optEntry;
		}
	}
	return entry;
}

const node = new RmWebAutoWorkflow();
const desc = node.description;

const nodeView = {};
for (const prop of desc.properties ?? []) {
	if (!prop.name) continue;
	nodeView[prop.name] = propertyToNodeView(prop);
}

const translation = escapeDeep({
	header: {
		displayName: desc.displayName ?? 'RM WEB AUTO',
		description: desc.description ?? '',
	},
	nodeView,
});

const json = `${JSON.stringify(translation, null, '\t')}\n`;

for (const locale of ['vi', 'zh']) {
	const outDir = join(root, 'src', 'nodes', 'RmWebAutoWorkflow', 'translations', locale);
	mkdirSync(outDir, { recursive: true });
	const outPath = join(outDir, 'rmWebAutoWorkflow.json');
	writeFileSync(outPath, json, 'utf8');
	console.log(`Wrote ${outPath}`);
}

console.log('WEB AUTO bilingual translation sync complete.');
