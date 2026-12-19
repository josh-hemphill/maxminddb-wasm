import { env } from 'cloudflare:workers'
import { expect, test } from 'vitest'
import init from 'maxminddb-wasm/browser/index.js'
import wasm from 'maxminddb-wasm/browser/index_bg.wasm'
import worker, { createWorker } from './src/index'

const fixture = new Uint8Array((env as Env & { TEST_DB: ArrayBuffer }).TEST_DB)
const request = (ip = '2a02:d100::1', method = 'GET') => new Request('http://localhost/?ip=' + ip, { method })

test('reads the seeded R2 object and recovers from missing data', async () => {
	expect((await worker.fetch(request(), env)).status).toBe(503)
	await env.MAXMIND_DB.put('city.mmdb', fixture)
	expect(await (await worker.fetch(request(), env)).json()).toMatchObject({ location: { time_zone: 'Europe/Warsaw' } })
	expect(await (await worker.fetch(request('81.2.69.142'), env)).json()).toMatchObject({ country: { iso_code: 'GB' } })
	expect((await worker.fetch(request('bad'), env)).status).toBe(400)
	expect((await worker.fetch(request('127.0.0.1'), env)).status).toBe(404)
	await worker.fetch.dispose()
})

test('eight cold requests share initialization and the warm reader', async () => {
	let loads = 0, starts = 0
	const { fetch } = createWorker(async () => { loads++; return fixture }, () => {
		starts++
		return init({ module_or_path: wasm })
	})
	expect((await fetch(request('', 'POST'), env)).status).toBe(405)
	const missing = await fetch(request(), {} as Env)
	expect(missing.status).toBe(503)
	expect(await missing.json()).toEqual({ error: 'Database unavailable' })
	expect([starts, loads]).toEqual([0, 0])
	const responses = await Promise.all(Array.from({ length: 8 }, () => fetch(request(), env)))
	expect(responses.every(r => r.status === 200)).toBe(true)
	expect((await fetch(request(), env)).status).toBe(200)
	expect([starts, loads]).toEqual([1, 1])
	await fetch.dispose()
})

test('retries failed initialization and invalid database separately', async () => {
	let starts = 0, loads = 0
	const { fetch } = createWorker(async () => ++loads === 1 ? new Uint8Array(3) : fixture, async () => {
		if (++starts === 1) throw new Error('private detail')
		return init({ module_or_path: wasm })
	})
	for (const status of [503, 503, 200]) expect((await fetch(request(), env)).status).toBe(status)
	expect([starts, loads]).toEqual([2, 2])
	await fetch.dispose()
})
