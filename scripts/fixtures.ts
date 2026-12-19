import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import { TEST_DATABASE_FILES } from '../tests/fixtures.ts'

const revision = 'a8e055abd49b91043f32f2494c39ebfbf0b54d08'
const hashes = {
	'GeoLite2-City-Test.mmdb': '8b6b4983c0d6c61d293f6da4a01f037c22b7c4457621e64289220dc86cd2506f',
	'GeoLite2-Country-Test.mmdb': '187c0dc21096076823cef76eb135d85b53c1aa06cc32a83ca07864d7b9c98ead',
	'GeoLite2-ASN-Test.mmdb': 'a0f9e8614ad582ba1af3eeb18ead666f73ad6e4cbd5280f80d5d4d95bbe6c3f1',
}

export function verifyFixture(file: keyof typeof hashes, bytes: Uint8Array) {
	const hash = createHash('sha256').update(bytes).digest('hex')
	if (hash !== hashes[file]) throw new Error(`Unexpected SHA-256 for ${file}: ${hash}. Remove the stale test file and retry.`)
}

export async function fetchFixtures() {
	for (const file of TEST_DATABASE_FILES) {
		const path = `tests/.${file}`
		if (existsSync(path)) {
			verifyFixture(file, await readFile(path))
			continue
		}
		const response = await fetch(`https://raw.githubusercontent.com/maxmind/MaxMind-DB/${revision}/test-data/${file}`)
		if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`)
		const bytes = new Uint8Array(await response.arrayBuffer())
		verifyFixture(file, bytes)
		await writeFile(path, bytes)
	}
}
