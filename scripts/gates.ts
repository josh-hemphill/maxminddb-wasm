import assert from 'node:assert/strict'
import { resolve } from 'node:path'

export const targets = {
	node: 'nodejs',
	'node-module': 'experimental-nodejs-module',
	browser: 'web',
	bundler: 'bundler',
}

export type Report = {
	versions: Record<string, string>
	features: string
	sizes: Record<string, { raw: number, gzip: number, js: number }>
}

export function checkBudget(current: Report, base: Report) {
	assert.deepEqual(current.versions, base.versions, 'Toolchain or build flags differ')
	for (const report of [base, current]) assert.equal(report.features, 'default')
	for (const target of Object.keys(targets)) {
		for (const metric of ['raw', 'gzip'] as const) {
			const value = current.sizes[target]?.[metric]
			const previous = base.sizes[target]?.[metric]
			for (const n of [value, previous]) {
				assert(Number.isSafeInteger(n) && n > 0, `Invalid ${target} ${metric} size`)
			}
			const limit = Math.floor(previous * 101 / 100)
			assert(value <= limit, `${target} ${metric}: ${value} bytes exceeds ${limit}`)
		}
	}
}

export const suites = ['node', 'node-module', 'bun', 'browser', 'cloudflare']
export function checkSuites(results: Record<string, {status: string}>) {
	for (const suite of suites) {
		assert.equal(results[resolve('tests', suite)]?.status, 'passed', suite)
	}
}

export function checkRust(output: string) {
	assert.match(output, /test result: ok\. [1-9]\d* passed; 0 failed;/)
}
