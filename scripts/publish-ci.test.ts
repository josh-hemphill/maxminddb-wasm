import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
	isAlreadyPublishedError,
	publishedVersionFromNpmView,
	supportsTrustedPublishing,
} from './npm-publish-status.ts'

test('publishedVersionFromNpmView reads a clean version', () => {
	assert.equal(publishedVersionFromNpmView('2.2.0\n'), '2.2.0')
})

test('publishedVersionFromNpmView ignores npm warning lines', () => {
	assert.equal(
		publishedVersionFromNpmView('npm warn Unknown env config "verify-deps-before-run"\n2.2.0\n'),
		'2.2.0',
	)
})

test('isAlreadyPublishedError matches npm republish 403', () => {
	const error = new Error(
		'npm error code E403\nnpm error 403 Forbidden - You cannot publish over the previously published versions: 2.2.0',
	)
	assert.equal(isAlreadyPublishedError(error), true)
})

test('isAlreadyPublishedError ignores unrelated failures', () => {
	assert.equal(isAlreadyPublishedError(new Error('ENEEDAUTH')), false)
})

test('supportsTrustedPublishing requires npm 11.5.1', () => {
	assert.equal(supportsTrustedPublishing('10.9.7'), false)
	assert.equal(supportsTrustedPublishing('11.5.0'), false)
	assert.equal(supportsTrustedPublishing('11.5.1'), true)
	assert.equal(supportsTrustedPublishing('11.19.1'), true)
})

test('JSR-only publishing preserves OIDC and forwards only configured tokens via env', async (t) => {
	const { mkdtempSync, writeFileSync, readFileSync, rmSync } = await import('node:fs')
	const { tmpdir } = await import('node:os')
	const { join } = await import('node:path')
	const { execFileSync } = await import('node:child_process')
	const bin = mkdtempSync(join(tmpdir(), 'jsr-test-'))
	t.after(() => rmSync(bin, { recursive: true, force: true }))
	// Stand in for pnpm so this test never contacts either registry.
	writeFileSync(join(bin, 'pnpm'), `#!/usr/bin/env node
const assert = require('node:assert/strict')
assert.deepEqual(process.argv.slice(2), ['dlx', 'jsr@0.16.1', 'publish', '--allow-dirty'])
assert.equal(process.env.JSR_TOKEN, process.env.EXPECT_TOKEN || undefined)
assert.equal(process.env.ACTIONS_ID_TOKEN_REQUEST_URL, 'https://example.invalid')
assert.equal(process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN, 'oidc-test')
require('node:fs').appendFileSync(__dirname + '/calls', '1')
`, { mode: 0o755 })
	const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
	for (const token of [undefined, '', '  ', 'test-value']) {
		const env = { ...process.env, PATH: bin + ':' + process.env.PATH,
			ACTIONS_ID_TOKEN_REQUEST_URL: 'https://example.invalid',
			ACTIONS_ID_TOKEN_REQUEST_TOKEN: 'oidc-test', EXPECT_TOKEN: token?.trim() || '',
			JSR_TOKEN: token }
		execFileSync(process.execPath, ['--import', 'tsx', 'scripts/publish-ci.ts', 'v' + version, '--jsr-only'],
			{ env, encoding: 'utf8' })
	}
	assert.equal(readFileSync(join(bin, 'calls'), 'utf8'), '1111')
})
