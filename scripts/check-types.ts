import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { targets } from './gates.ts'

// Compile against the actual npm tarball outside the workspace. Only the
// compiler comes from this checkout, never the consumer's declarations.
const root = mkdtempSync(join(tmpdir(), 'maxmind-consumer-'))
try {
	const archive = join(root, 'package.tgz')
	execFileSync('pnpm', ['pack', '--out', archive], { stdio: 'inherit' })
	const filesInPack = execFileSync('tar', ['-tzf', archive], { encoding: 'utf8' })
	assert.doesNotMatch(filesInPack, /\/(?:\.env|\.dev\.vars)|\.(?:mmdb|pem|key)$/im)
	const pkg = join(root, 'node_modules/maxminddb-wasm')
	mkdirSync(pkg, { recursive: true })
	execFileSync('tar', ['-xzf', archive, '--strip-components=1', '-C', pkg])
	// Consumers get prebuilt WASM and have neither cli.ts nor the Rust build tools.
	const manifest = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'))
	for (const hook of ['preinstall', 'install', 'postinstall', 'prepare']) {
		assert.equal(manifest.scripts?.[hook], undefined, `Unexpected consumer hook: ${hook}`)
	}
	const consumerRequire = createRequire(join(root, 'consumer.cjs'))
	assert.equal(typeof consumerRequire('maxminddb-wasm/node/index.js').Maxmind, 'function')
	execFileSync(process.execPath, ['--input-type=module', '-e', `
		import { Maxmind } from 'maxminddb-wasm/node-module/index.js'
		import assert from 'node:assert/strict'
		assert.equal(typeof Maxmind, 'function')
	`], { cwd: root })
	const source = readFileSync('tests/types/consumer.ts', 'utf8')
	const entries = { root: '', ...Object.fromEntries(Object.keys(targets).map(name => [name, '/' + name + '/index.js'])) }
	const files = Object.entries(entries).map(([name, suffix]) => {
		const file = name + '.ts'
		writeFileSync(join(root, file), source.replace("'maxminddb-wasm'", "'maxminddb-wasm" + suffix + "'"))
		return file
	})
	writeFileSync(join(root, 'tsconfig.json'), JSON.stringify({
		compilerOptions: {
			strict: true, noEmit: true, exactOptionalPropertyTypes: true,
			target: 'ESNext', module: 'ESNext', moduleResolution: 'Bundler', types: [],
		}, files,
	}))
	const trace = execFileSync(process.execPath, [createRequire(import.meta.url).resolve('typescript/bin/tsc'), '--traceResolution'], {
		cwd: root, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
	})
	for (const [name, suffix] of Object.entries(entries)) {
		const expected = join(pkg, name === 'root' ? 'bundler' : name, 'index.d.ts')
		assert(trace.includes(`'maxminddb-wasm${suffix}' was successfully resolved to '${expected}'`), expected)
		console.log(name, 'resolved to', expected)
	}
} finally {
	rmSync(root, {recursive: true, force: true})
}
