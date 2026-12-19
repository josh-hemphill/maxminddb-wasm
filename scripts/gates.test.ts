import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { checkBudget, checkRust, checkSuites, suites, targets, type Report } from './gates.ts'
import { checkJsr } from './check-jsr.ts'
import { verifyFixture } from './fixtures.ts'

function report(bytes: number): Report {
	return {
		features: 'default',
		versions: {rustc:'1', bindgen:'1', node:'1', zlib:'1', pnpm:'1', ts:'1'},
		sizes: Object.fromEntries(Object.keys(targets).map(t => [t, {raw:bytes, gzip:bytes, js:0}])),
	}
}

test('both size limits apply independently to every target and metric', () => {
	for (const bases of [[10000,10500], [10500,10000]]) {
		const check = (candidate: Report) => bases.forEach(b => checkBudget(candidate, report(b)))
		check(report(10100))
		for (const target of Object.keys(targets)) {
			const candidate = report(10100)
			delete candidate.sizes[target]
			assert.throws(() => check(candidate))
			for (const key of ['raw','gzip'] as const) {
				for (const bad of [10101, 0, -1, 1.5, NaN]) {
					const broken = report(10100)
					broken.sizes[target][key] = bad
					assert.throws(() => check(broken))
				}
			}
		}
	}
})

test('refuse mixed tools or allocator variants', () => {
	const base = report(100)
	for (const tool of Object.keys(base.versions)) {
		const changed = report(100)
		changed.versions[tool] = '2'
		assert.throws(() => checkBudget(changed, base))
	}
	assert.throws(() => checkBudget({...base, features:'talc'}, base))
})

test('require every suite and a nonempty Rust run', () => {
	const results = Object.fromEntries(suites.map(name => [resolve('tests', name), {status:'passed'}]))
	checkSuites(results)
	results[resolve('tests/browser')].status = 'skipped'
	assert.throws(() => checkSuites(results))
	delete results[resolve('tests/browser')]
	assert.throws(() => checkSuites(results))
	assert.throws(() => checkRust('test result: ok. 0 passed; 0 failed;'))
})

test('detect corruption of a cached fixture', () => {
	const file = 'GeoLite2-City-Test.mmdb'
	const bytes = readFileSync('tests/.' + file)
	verifyFixture(file, bytes)
	bytes[0] ^= 1
	assert.throws(() => verifyFixture(file, bytes))
})

test('JSR staging rejects incomplete packages', t => {
	const dir = mkdtempSync(join(tmpdir(), 'jsr-check-'))
	t.after(() => rmSync(dir, {recursive:true, force:true}))
	for (const file of ['jsr.json', 'package.json', 'bundler', 'README.md']) {
		cpSync(file, join(dir, file), {recursive:true})
	}
	checkJsr(dir)
	for (const file of ['bundler/index.d.ts', 'bundler/index_bg.js', 'bundler/index_bg.wasm']) {
		rmSync(join(dir, file))
		assert.throws(() => checkJsr(dir))
		cpSync(file, join(dir, file))
	}
	for (const [file, content] of [['package.json','{}'], ['jsr.json','{}'], ['bundler/index.js','']]) {
		writeFileSync(join(dir, file), content)
		assert.throws(() => checkJsr(dir))
		cpSync(file, join(dir, file))
	}
})
