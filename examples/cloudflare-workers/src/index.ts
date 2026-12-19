import init, { Maxmind } from 'maxminddb-wasm/browser/index.js'
import wasm from 'maxminddb-wasm/browser/index_bg.wasm'
import { cityHandler, once } from '../../city'

async function load(env: Env) {
	const object = await env.MAXMIND_DB.get('city.mmdb')
	if (!object) throw new Error('Missing database')
	return new Uint8Array(await object.arrayBuffer())
}

export function createWorker(read = load, initialize = () => init({ module_or_path: wasm })) {
	const ready = once(initialize)
	const fetch = cityHandler(async (env: Env) => {
		if (!env.MAXMIND_DB) throw new Error('Missing binding')
		await ready(undefined)
		return new Maxmind(await read(env))
	})
	return { fetch }
}

export default createWorker() satisfies ExportedHandler<Env>
