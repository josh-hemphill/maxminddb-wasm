import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { checkBudget, targets, type Report } from './gates.ts'

// Temporary directories do not inherit rust-toolchain.toml.
process.env.RUSTUP_TOOLCHAIN ??= execFileSync('rustup', ['show', 'active-toolchain'], {encoding:'utf8'}).split(' ')[0]

const original = '56f68a3dd28c519c03b381bd0cb108812e1c9ff1'
const run = (cmd: string, args: string[], cwd = '.') =>
	execFileSync(cmd, args, { cwd, encoding: 'utf8' }).trim()

function measure(dir: string, ref: string): Report {
	const versions = {
		rustc: run('rustc', ['-Vv'], dir),
		bindgen: run('wasm-bindgen', ['--version'], dir),
		node: process.version, zlib: process.versions.zlib,
		pnpm: run('pnpm', ['--version']),
		ts: run('pnpm', ['--dir', 'tests/cloudflare', 'exec', 'tsc', '-v']),
		flags: process.env.RUSTFLAGS ?? '',
	}
	const sizes: Report['sizes'] = {}
	for (const target of Object.keys(targets)) {
		const folder = join(dir, target)
		const wasm = readFileSync(join(folder, 'index_bg.wasm'))
		const js = readdirSync(folder).filter(f => f.endsWith('.js'))
			.reduce((sum, f) => sum + statSync(join(folder, f)).size, 0)
		sizes[target] = { raw: wasm.length, gzip: gzipSync(wasm, {level: 9}).length, js }
	}
	const features = dir !== '.' ? 'default' : readFileSync(join(dir, 'target/wasm-features'), 'utf8')
	console.log(JSON.stringify({ ref, versions, features, sizes }))
	return { versions, features, sizes }
}

// Rebuild each historical Rust library with the current pinned tools. Never
// install or execute historical JS tooling merely to compare WASM bytes.
function baseline(ref: string) {
	const dir = mkdtempSync(join(tmpdir(), 'maxmind-base-'))
	try {
		const archive = execFileSync('git', ['archive', ref, 'Cargo.toml', 'Cargo.lock', 'src'])
		execFileSync('tar', ['-xf', '-'], {cwd: dir, input: archive})
		run('cargo', ['build', '--locked', '--release', '--lib', '--target', 'wasm32-unknown-unknown'], dir)
		for (const [folder, target] of Object.entries(targets)) {
			run('wasm-bindgen', ['--target', target, 'target/wasm32-unknown-unknown/release/index.wasm', '--out-dir', folder], dir)
		}
		return measure(dir, ref)
	} finally {
		rmSync(dir, {recursive: true, force: true})
	}
}

const head = run('git', ['rev-parse', 'HEAD'])
const base = process.env.SIZE_BASE || run('git', ['merge-base', 'origin/dev', head])
if (!/^[0-9a-f]{40}$/.test(base)) throw new Error('Expected base commit SHA')
const current = measure('.', head)
const useParent = /^0+$/.test(base) || (base === head && head !== original)
const immediate = useParent ? run('git', ['rev-parse', 'HEAD^']) : base
for (const ref of new Set([original, immediate])) {
	checkBudget(current, baseline(ref))
}
