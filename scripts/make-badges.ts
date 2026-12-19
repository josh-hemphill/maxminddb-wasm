import 'zx/globals';
import { makeBadge } from 'badge-maker'
import { suites } from './gates.ts'
const testSummary = fs.readJsonSync('./pnpm-exec-summary.json') as typeof import('../pnpm-exec-summary.json');
const logos = fs.readJsonSync('./.github/badges/logos.json') as typeof import('../.github/badges/logos.json');
const degraded: string[] = [];
let comment = '### Test Results\n\n';
comment += '| Test Suite | Status |\n';
comment += '|------------|---------|\n';
// pnpm also reports skipped workspaces, including examples/bun.
suites.map(label => {
	const status = testSummary.executionStatus[path.resolve('tests', label)]
	if (!status) throw new Error(`Missing test result for ${label}`)
	const simpleStatus = status.status === 'passed' ? 'pass' :
		status.status === 'skipped' ? 'skip' :
			status.status === 'failure' ? 'fail' :
				status.status;
	return {
		label,
		message: simpleStatus,
		color: status.status === 'passed' ? 'green' : 'red',
		style: 'flat-square' as const,
		logoBase64: logos[label as keyof typeof logos]
	}
}).forEach((spec) => {
	const svg = makeBadge(spec);
	const statPath = `.github/badges/test-stats-${spec.label}.json`;
	const oldStat = fs.readJsonSync(statPath, { throws: false }) as Partial<typeof spec>;
	/* if (oldStat?.message === spec.message) {
		return;
	} */
	if (oldStat?.message === 'pass' && spec.message !== 'pass' && spec.label) {
		degraded.push(spec.label);
	}
	fs.ensureDirSync(path.dirname(statPath));
	fs.writeFileSync(statPath, JSON.stringify(spec, null, 2));
	fs.writeFileSync(`.github/badges/test-${spec.label}.svg`, svg);
	const statusEmoji = spec.message === 'pass' ? '✅' :
		spec.message === 'skip' ? '⏭️' :
			'❌';
	comment += `| ${spec.label} | ${statusEmoji} ${spec.message} |\n`;
});
if (degraded.length > 0) {
	throw new Error(`The following tests have degraded: ${degraded.join(', ')}`);
}
fs.writeFileSync('test-results.txt', comment);
