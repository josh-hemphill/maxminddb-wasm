// Share one in-flight load across requests. A transient failure must not
// leave the isolate stuck with a rejected promise.
export function once<Env, T>(load: (env: Env) => Promise<T>) {
	let pending: Promise<T> | undefined
	const get = (env: Env) => pending ??= load(env).catch(error => {
		pending = undefined
		throw error
	})
	return Object.assign(get, {
		reset() {
			const previous = pending
			pending = undefined
			return previous
		},
	})
}

type Reader = { lookup_city(ip: string): unknown; free(): void }

export function cityHandler<Env>(open: (env: Env) => Promise<Reader>) {
	const reader = once(open)
	async function fetch(request: Request, env: Env): Promise<Response> {
		if (request.method !== 'GET') {
			return new Response(null, { status: 405, headers: { Allow: 'GET' } })
		}
		const ip = new URL(request.url).searchParams.get('ip')
		if (!ip) return Response.json({ error: 'Invalid IP' }, { status: 400 })

		try {
			const db = await reader(env)
			return Response.json(db.lookup_city(ip))
		} catch (error) {
			const message = error instanceof Error ? error.message : ''
			if (message === 'Invalid IP') return Response.json({ error: message }, { status: 400 })
			if (message === 'Result Not Found') return Response.json({ error: message }, { status: 404 })
			return Response.json({ error: 'Database unavailable' }, { status: 503 })
		}
	}
	// Only dispose once requests have drained, for example in test teardown.
	return Object.assign(fetch, { async dispose() { (await reader.reset())?.free() } })
}
