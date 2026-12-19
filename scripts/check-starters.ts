import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

const worker = 'examples/cloudflare-workers'
const bun = 'examples/bun'
const fixture = resolve('tests/.GeoLite2-City-Test.mmdb')
const env = { ...process.env, WRANGLER_SEND_METRICS: 'false' }
function run(cwd: string, ...args: string[]) {
	execFileSync('pnpm', args, { cwd, env, stdio: 'inherit', timeout: 90000 })
}

async function freePort() {
	const socket = createServer()
	await new Promise<void>((ok, fail) => socket.once('error', fail).listen(0, '127.0.0.1', ok))
	const address = socket.address()
	assert(address && typeof address !== 'string')
	await new Promise<void>(ok => socket.close(() => ok()))
	return String(address.port)
}

// Use ephemeral ports and a private local R2 directory. Kill the whole
// subprocess group, including Wrangler's workerd child, on failure too.
async function smoke(cwd: string, state?: string, empty = false) {
	const port = await freePort()
	const args = state
		? ['exec', 'wrangler', 'dev', '--local', '--ip', '127.0.0.1', '--persist-to', state, '--port', port]
		: ['dev']
	const child = spawn('pnpm', args, {
		cwd, env: { ...env, PORT: port, MMDB_PATH: fixture }, detached: true, stdio: 'inherit',
	})
	const url = 'http://127.0.0.1:' + port
	try {
		const deadline = Date.now() + 30000
		for (;;) {
			assert(child.exitCode === null && !child.signalCode && Date.now() < deadline, 'Starter failed to start')
			const response = await fetch(url, {method: 'POST', signal: AbortSignal.timeout(1500)}).catch(() => null)
			if (response) {
				assert.equal(response.status, 405)
				break
			}
			await delay(200)
		}
		async function lookup(ip: string, status: number) {
			const response = await fetch(url + '/?ip=' + ip, { signal: AbortSignal.timeout(5000) })
			assert.equal(response.status, status, ip)
			return response.json()
		}
		if (empty) {
			assert.deepEqual(await lookup('81.2.69.142', 503), {error:'Database unavailable'})
			console.log('Empty local R2 returned 503')
			return
		}
		assert.equal((await lookup('2a02:d100::1', 200)).location.time_zone, 'Europe/Warsaw')
		assert.equal((await lookup('81.2.69.142', 200)).country.iso_code, 'GB')
		await lookup('bad', 400)
		await lookup('127.0.0.1', 404)
		console.log(cwd, 'live IPv6, IPv4, malformed IP and miss passed')
	} finally {
		if (child.pid && child.exitCode === null && !child.signalCode) {
			process.kill(-child.pid, 'SIGTERM')
			await new Promise<void>(ok => {
				const timer = setTimeout(() => { process.kill(-child.pid!, 'SIGKILL') }, 5000)
				child.once('exit', () => { clearTimeout(timer); ok() })
			})
		}
	}
}

run(bun, 'check')
run(worker, 'check')
const temp = mkdtempSync(join(tmpdir(), 'geoip-smoke-'))
try {
	const bundle = join(temp, 'bundle')
	run(worker, 'exec', 'wrangler', 'deploy', '--dry-run', '--outdir', bundle)
	const files = readdirSync(bundle, {recursive:true, encoding:'utf8'})
	const wasm = files.find(name => name.endsWith('.wasm'))
	assert(wasm && WebAssembly.validate(readFileSync(join(bundle, wasm))))
	const tracked = execFileSync('git', ['ls-files', 'examples'], {encoding:'utf8'}).split('\n')
	for (const file of [...tracked, ...files]) {
		assert(!/(^|\/)(\.env|\.dev\.vars)|\.(mmdb|pem|key)$/i.test(file), file)
	}
	console.log('Compiled Worker WASM verified, no database or private config files')
	const state = join(temp, 'state')
	await smoke(worker, state, true)
	run(worker, 'exec', 'wrangler', 'r2', 'object', 'put', 'geoip-local/city.mmdb',
		'--file', fixture, '--local', '--persist-to', state)
	await smoke(worker, state)
	await smoke(bun)
} finally {
	rmSync(temp, {recursive:true, force:true})
}
