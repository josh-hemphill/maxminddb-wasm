import { Maxmind } from 'maxminddb-wasm/node-module/index.js'
import { cityHandler } from '../../city'

export function createHandler(path: string, load = () => Bun.file(path).bytes()) {
	const fetchCity = cityHandler(async () => new Maxmind(await load()))
	return Object.assign((request: Request) => fetchCity(request, undefined), { dispose: fetchCity.dispose })
}

if (import.meta.main) {
	const path = Bun.env.MMDB_PATH ?? '../../tests/.GeoLite2-City-Test.mmdb'
	Bun.serve({ hostname: '127.0.0.1', port: Number(Bun.env.PORT ?? 8788), fetch: createHandler(path) })
}
