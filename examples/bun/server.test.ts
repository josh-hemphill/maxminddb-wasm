import { expect, test } from 'bun:test'
import { createHandler } from './src/index'

const fixture = '../../tests/.GeoLite2-City-Test.mmdb'
const request = (ip = '2a02:d100::1', method = 'GET') => new Request('http://localhost/?ip=' + ip, { method })

test('reads a local database and returns lookup status codes', async () => {
	const handle = createHandler(fixture)
	expect(await (await handle(request())).json()).toMatchObject({ location: { time_zone: 'Europe/Warsaw' } })
	expect(await (await handle(request('81.2.69.142'))).json()).toMatchObject({ country: { iso_code: 'GB' } })
	expect((await handle(request('bad'))).status).toBe(400)
	expect((await handle(request('127.0.0.1'))).status).toBe(404)
	await handle.dispose()
	const missing = await createHandler('missing/private.mmdb')(request())
	expect(missing.status).toBe(503)
	expect(await missing.json()).toEqual({ error: 'Database unavailable' })
})

test('shares one cold load across eight requests and reuses the reader', async () => {
	let loads = 0
	const handle = createHandler(fixture, () => { loads++; return Bun.file(fixture).bytes() })
	expect((await handle(request('', 'POST'))).status).toBe(405)
	expect(loads).toBe(0)
	const responses = await Promise.all(Array.from({ length: 8 }, () => handle(request())))
	expect(responses.every(r => r.status === 200)).toBe(true)
	expect((await handle(request())).status).toBe(200)
	expect(loads).toBe(1)
	await handle.dispose()
	expect((await handle(request())).status).toBe(200)
	expect(loads).toBe(2)
	await handle.dispose()
})

test('retries invalid database bytes', async () => {
	let loads = 0
	const handle = createHandler(fixture, async () => ++loads === 1 ? new Uint8Array(3) : Bun.file(fixture).bytes())
	expect((await handle(request())).status).toBe(503)
	expect((await handle(request())).status).toBe(200)
	expect(loads).toBe(2)
	await handle.dispose()
})
